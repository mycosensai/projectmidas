"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");
const M = require("../src/manager.cjs");
const S = require("../src/setup.cjs");

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "midas-desk-test-"));

test("admin hash uses the v1.2 PBKDF2 format and verifies", () => {
  const h = M.hashAdminPassword("correct horse battery");
  const parts = h.split("$");
  assert.equal(parts.length, 4);
  assert.equal(parts[0], "pbkdf2_sha256");
  assert.equal(parts[1], "210000");
  assert.equal(parts[2].length, 32);
  const check = crypto.pbkdf2Sync("correct horse battery", Buffer.from(parts[2], "hex"), 210000, 32, "sha256").toString("hex");
  assert.equal(check, parts[3]);
  assert.notEqual(M.hashAdminPassword("correct horse battery"), h, "salt must be random");
  assert.throws(() => M.hashAdminPassword(""));
});

test("admin hash matches selfhost/hash-admin.mjs format", () => {
  const script = path.join(__dirname, "..", "..", "selfhost", "hash-admin.mjs");
  const out = spawnSync(process.execPath, [script], { input: "abc12345\n", encoding: "utf8" }).stdout.trim();
  const mine = M.hashAdminPassword("abc12345");
  assert.deepEqual(out.split("$").slice(0, 2), mine.split("$").slice(0, 2));
});

test("setAdminPassword stores only the hash in .dev.vars", () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, "worker"));
  S.setAdminPassword(dir, "Sup3rSecret!pw", "sess");
  const text = fs.readFileSync(path.join(dir, "worker", ".dev.vars"), "utf8");
  assert.ok(!text.includes("Sup3rSecret!pw"));
  assert.match(text, /^ADMIN_PASSWORD_HASH='pbkdf2_sha256\$210000\$[0-9a-f]{32}\$[0-9a-f]{64}'$/m);
  assert.ok(S.hasAdminHash(dir));
  S.setAdminPassword(dir, "AnotherPassword1", null);
  const text2 = fs.readFileSync(path.join(dir, "worker", ".dev.vars"), "utf8");
  assert.equal(text2.match(/^ADMIN_PASSWORD_HASH=/gm).length, 1);
  assert.match(text2, /^SESSION_SECRET='sess'$/m);
  assert.throws(() => S.setAdminPassword(dir, "short", null));
});

test("config.env round trip and generated local secrets", () => {
  const dir = tmp();
  const repo = S.installRepo(path.join(__dirname, "..", ".."), dir);
  assert.ok(fs.existsSync(path.join(repo, "worker", "wrangler.toml")));
  assert.ok(fs.existsSync(path.join(repo, "selfhost", "seeder.mjs")));
  const cfg = S.ensureConfig(dir, repo);
  assert.equal(cfg.MIDAS_SEED_PASS.length, 48);
  assert.equal(cfg.SESSION_SECRET.length, 64);
  const again = S.ensureConfig(dir, repo);
  assert.equal(again.MIDAS_SEED_PASS, cfg.MIDAS_SEED_PASS, "secrets are stable across runs");
  assert.equal(M.readEnvFile(path.join(dir, "config.env")).MIDAS_DATA_DIR, dir);
});

test("LogRing splits chunks into lines per source", () => {
  const r = new M.LogRing(3);
  assert.equal(r.push("worker", "a\nb").length, 1);
  assert.equal(r.push("worker", "c\n").length, 1);
  r.push("seeder", "x\ny\nz\n");
  assert.equal(r.lines.length, 3);
  assert.equal(r.lines[2].source, "seeder");
});

test("firewall script limits sources to tailnet and LAN", () => {
  const s = S.firewallScript(["8790", "11434", "6881", "6882"]);
  assert.match(s, /100\.64\.0\.0\/10/);
  assert.match(s, /-RemoteAddress \$sources/);
  assert.doesNotMatch(s, /0\.0\.0\.0\/0/);
});

test("process manager starts, reports and stops child processes", async () => {
  const dir = tmp();
  const fake = path.join(dir, "fake-wrangler.js");
  fs.writeFileSync(fake, [
    'const http = require("http");',
    'const port = Number(process.argv[process.argv.indexOf("--port") + 1]);',
    'http.createServer((q, r) => { r.setHeader("content-type", "application/json"); if (q.url !== "/api/health") r.statusCode = 401; r.end(JSON.stringify(q.url === "/api/health" ? { ok: true, version: "test" } : { ok: false })); }).listen(port, "127.0.0.1");',
    'console.log("fake worker up " + port);',
  ].join("\n"));
  const selfhost = path.join(dir, "selfhost");
  fs.mkdirSync(selfhost);
  fs.writeFileSync(path.join(selfhost, "seeder.mjs"), [
    'import http from "node:http";',
    'http.createServer((q, r) => r.end(JSON.stringify({ ok: true, published: 2 }))).listen(Number(process.env.MIDAS_WEBSEED_PORT), "127.0.0.1");',
    'console.log("fake seeder up, models=" + process.env.MIDAS_MODELS_DIR);',
  ].join("\n"));
  fs.mkdirSync(path.join(dir, "repo", "worker"), { recursive: true });
  const port = 20000 + Math.floor(Math.random() * 10000);
  const webseed = port + 1;
  M.writeEnvFile(path.join(dir, "config.env"), { MIDAS_PORT: String(port), MIDAS_WEBSEED_PORT: String(webseed), MIDAS_TORRENT_PORT: String(port + 2) });
  const mgr = new M.StackManager({ node: process.execPath, wrangler: fake, repo: path.join(dir, "repo"), selfhost, dataDir: dir });
  assert.equal(await mgr.start(), true);
  let st = await mgr.status();
  assert.equal(st.worker, "running");
  assert.equal(st.tracker, "running");
  assert.equal(st.seeder, "running");
  assert.equal(st.seederFiles, 2);
  assert.ok(st.urls.some(u => u.url === "http://cyberdash.tailc1349b.ts.net:" + port));
  assert.ok(mgr.logs.lines.some(l => l.text.includes("fake worker up")));
  await mgr.restart();
  st = await mgr.status();
  assert.equal(st.worker, "running");
  assert.equal(st.seeder, "running");
  await mgr.stop();
  await new Promise(r => setTimeout(r, 500));
  st = await mgr.status();
  assert.equal(st.worker, "stopped");
  assert.equal(st.seeder, "stopped");
  assert.equal(await M.portOpen(port), false);
  assert.equal(await M.portOpen(webseed), false);
});

test("models folder picker config is read by the manager", () => {
  const dir = tmp();
  M.writeEnvFile(path.join(dir, "config.env"), { MIDAS_MODELS_DIR: "/data/my models" });
  const mgr = new M.StackManager({ node: process.execPath, wrangler: "x", repo: dir, selfhost: dir, dataDir: dir });
  assert.equal(mgr.modelsDir(), "/data/my models");
});

test("busy non-Midas port moves to next free port and is saved; nothing is killed", async () => {
  const net = require("node:net");
  const dir = tmp();
  const fs = require("node:fs");
  const blocker = net.createServer(c => { c.on("error", () => {}); c.destroy(); }); blocker.on("error", () => {});
  await new Promise(r => blocker.listen(0, "127.0.0.1", r));
  const busy = blocker.address().port;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + "/config.env", "MIDAS_PORT=" + busy + "\nMIDAS_TORRENT_PORT=6881\nMIDAS_WEBSEED_PORT=6882\n");
  const m = new M.StackManager({ node: process.execPath, wrangler: "", repo: dir, selfhost: dir, dataDir: dir });
  await m.choosePorts();
  const chosen = m.ports().port;
  assert.notEqual(chosen, busy);
  assert.ok(chosen > busy);
  assert.equal(M.readEnvFile(dir + "/config.env").MIDAS_PORT, String(chosen));
  assert.equal(blocker.listening, true);
  await new Promise(r => blocker.close(r));
});

test("saved old default 8787 migrates to 8790", async () => {
  const fs = require("node:fs");
  const dir = tmp();
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + "/config.env", "MIDAS_PORT=8787\n");
  const m = new M.StackManager({ node: process.execPath, wrangler: "", repo: dir, selfhost: dir, dataDir: dir });
  await m.choosePorts();
  assert.notEqual(m.ports().port, 8787);
  assert.ok(m.ports().port >= 8790);
});
