// Midas Mesh desktop: process manager and local stack helpers.
// Pure Node (no Electron imports) so it can be unit tested and reused.
"use strict";
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const net = require("node:net");
const os = require("node:os");
const crypto = require("node:crypto");
const { spawn, spawnSync, execFile } = require("node:child_process");
const { EventEmitter } = require("node:events");

const IS_WIN = process.platform === "win32";
const MODEL_EXTS = new Set([".gguf", ".safetensors", ".onnx", ".bin", ".pt", ".pth", ".ckpt", ".mlmodel", ".tflite", ".h5", ".keras", ".msgpack", ".ot"]);
const DEFAULT_TAILNET_HOST = "cyberdash.tailc1349b.ts.net";
const DEFAULT_MIDAS_PORT = 8790; // 8787 belongs to Agorasgard Office on cyberdash
const RESERVED_PORTS = new Set([6881, 6882, 11434]);

function defaultDataDir() {
  if (process.env.MIDAS_DATA_DIR) return process.env.MIDAS_DATA_DIR;
  if (IS_WIN) return path.join(process.env.ProgramData || "C:\\ProgramData", "MidasMesh");
  return path.join(os.homedir(), ".midas-mesh");
}

function readEnvFile(file) {
  const out = {};
  let text = "";
  try { text = fs.readFileSync(file, "utf8"); } catch { return out; }
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^'(.*)'$/, "$1").replace(/^"(.*)"$/, "$1");
  }
  return out;
}

function writeEnvFile(file, obj) {
  const lines = Object.keys(obj).map(k => k + "=" + obj[k]);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, lines.join("\n") + "\n", { mode: 0o600 });
}

function hex(n) { return crypto.randomBytes(n).toString("hex"); }

// Same format as selfhost/hash-admin.mjs (v1.2): pbkdf2_sha256$210000$<salt hex>$<hash hex>
function hashAdminPassword(pw) {
  if (!pw) throw new Error("Admin password is empty");
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(pw, salt, 210000, 32, "sha256");
  return ["pbkdf2_sha256", 210000, salt.toString("hex"), hash.toString("hex")].join("$");
}

function portOpen(port, host = "127.0.0.1", timeout = 800) {
  return new Promise(resolve => {
    const s = net.connect({ port, host });
    const done = v => { s.destroy(); resolve(v); };
    s.setTimeout(timeout, () => done(false));
    s.once("connect", () => done(true));
    s.once("error", () => done(false));
  });
}

async function fetchJson(url, timeout = 3000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    const text = await r.text();
    let body = null;
    try { body = JSON.parse(text); } catch { body = text; }
    return { ok: r.ok, status: r.status, body };
  } catch (e) {
    return { ok: false, status: 0, error: e.message };
  } finally { clearTimeout(t); }
}

function lanAddresses() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family !== "IPv4" || a.internal) continue;
      if (/tailscale/i.test(name) || a.address.startsWith("100.")) continue;
      out.push({ name, address: a.address, cidr: a.cidr });
    }
  }
  return out;
}

function tailnetAddresses() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === "IPv4" && /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(a.address)) out.push(a.address);
    }
  }
  return out;
}

function killTree(pid) {
  if (!pid) return;
  if (IS_WIN) {
    spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" });
  } else {
    try { process.kill(-pid, "SIGTERM"); } catch { try { process.kill(pid, "SIGTERM"); } catch {} }
  }
}

class LogRing {
  constructor(max = 2000) { this.max = max; this.lines = []; this.partial = {}; }
  push(source, chunk) {
    const text = (this.partial[source] || "") + chunk.toString("utf8");
    const parts = text.split(/\r?\n/);
    this.partial[source] = parts.pop();
    const added = [];
    for (const p of parts) {
      if (!p) continue;
      const line = { t: Date.now(), source, text: p.slice(0, 2000) };
      this.lines.push(line); added.push(line);
    }
    if (this.lines.length > this.max) this.lines.splice(0, this.lines.length - this.max);
    return added;
  }
}

// paths: { node, wrangler, repo, selfhost, dataDir }
class StackManager extends EventEmitter {
  constructor(paths) {
    super();
    this.paths = paths;
    this.procs = {};      // name -> child
    this.state = { worker: "stopped", seeder: "stopped" };
    this.logs = new LogRing();
    this.logDir = path.join(paths.dataDir, "logs");
  }

  get configPath() { return path.join(this.paths.dataDir, "config.env"); }
  config() { return readEnvFile(this.configPath); }
  ports() {
    const c = this.config();
    return {
      port: Number(c.MIDAS_PORT || DEFAULT_MIDAS_PORT),
      bt: Number(c.MIDAS_TORRENT_PORT || 6881),
      webseed: Number(c.MIDAS_WEBSEED_PORT || 6882),
    };
  }
  modelsDir() { return this.config().MIDAS_MODELS_DIR || path.join(this.paths.dataDir, "models"); }

  log(source, text) {
    for (const line of this.logs.push(source, text + "\n")) this.emit("log", line);
    this.writeLog(source, text + "\n");
  }
  writeLog(source, text) {
    try { fs.mkdirSync(this.logDir, { recursive: true }); fs.appendFileSync(path.join(this.logDir, "desktop-" + source + ".log"), text); } catch {}
  }

  spawnProc(name, args, opts) {
    const child = spawn(this.paths.node, args, {
      ...opts,
      windowsHide: true,
      detached: !IS_WIN,
      stdio: ["ignore", "pipe", "pipe"],
    });
    this.procs[name] = child;
    this.state[name] = "starting";
    const onData = d => {
      for (const line of this.logs.push(name, d)) this.emit("log", line);
      this.writeLog(name, d.toString("utf8"));
    };
    child.stdout.on("data", onData);
    child.stderr.on("data", onData);
    child.on("error", e => this.log(name, "failed to start: " + e.message));
    child.on("exit", (code, sig) => {
      if (this.procs[name] === child) delete this.procs[name];
      const wasStopping = this.state[name] === "stopping";
      this.state[name] = wasStopping || code === 0 ? "stopped" : "crashed";
      this.log(name, "exited (code " + code + (sig ? ", " + sig : "") + ")");
      this.emit("change");
    });
    this.emit("change");
    return child;
  }

  savePorts(patch) {
    const c = this.config();
    Object.assign(c, patch);
    if (patch.MIDAS_PORT) c.MIDAS_URL = "http://127.0.0.1:" + patch.MIDAS_PORT;
    writeEnvFile(this.configPath, c);
  }

  // Picks a port: keep it if free or already served by Midas Mesh, otherwise the next free port. Never stops other programs.
  async choosePorts() {
    const c = this.config();
    let { port, bt, webseed } = this.ports();
    const patch = {};
    if (String(c.MIDAS_PORT || "") === "8787" && process.env.MIDAS_PORT !== "8787") {
      this.log("app", "saved port 8787 is now used by another service; moving Midas Mesh to " + DEFAULT_MIDAS_PORT);
      port = DEFAULT_MIDAS_PORT;
    }
    const free = async p => !(await portOpen(p));
    let p = port;
    for (let n = 0; n < 200; n++, p++) {
      if (RESERVED_PORTS.has(p)) continue;
      if (await free(p)) break;
      const h = await fetchJson("http://127.0.0.1:" + p + "/api/health");
      if (h.ok && h.body && h.body.name === "Midas Mesh") break;
    }
    if (p !== port) this.log("app", "port " + port + " is used by another program; using MIDAS_PORT=" + p + " instead (not stopping the other program)");
    if (String(c.MIDAS_PORT || "") !== String(p)) patch.MIDAS_PORT = String(p);
    const seederOk = async q => { const h = await fetchJson("http://127.0.0.1:" + q + "/health", 1500); return !!(h.ok && h.body && h.body.published !== undefined); };
    let w = webseed;
    for (let n = 0; n < 200; n++, w++) { if (w === p) continue; if ((await free(w)) || (await seederOk(w))) break; }
    if (w !== webseed) this.log("app", "web seed port " + webseed + " is used by another program; using MIDAS_WEBSEED_PORT=" + w + " instead");
    if (String(c.MIDAS_WEBSEED_PORT || "") !== String(w) && w !== webseed) patch.MIDAS_WEBSEED_PORT = String(w);
    let b = bt;
    for (let n = 0; n < 200; n++, b++) { if (b === p || b === w) continue; if (await free(b)) break; if (b === bt && (await seederOk(w)) && w === webseed) break; }
    if (b !== bt) { this.log("app", "BitTorrent port " + bt + " is used by another program; using MIDAS_TORRENT_PORT=" + b + " instead"); patch.MIDAS_TORRENT_PORT = String(b); }
    if (Object.keys(patch).length) this.savePorts(patch);
    this.log("app", "Midas Mesh port: " + p + " (BitTorrent " + b + ", web seed " + w + ")");
  }

  async startWorker() {
    if (this.procs.worker) return;
    await this.choosePorts();
    const { port } = this.ports();
    if (await portOpen(port)) {
      const h = await fetchJson("http://127.0.0.1:" + port + "/api/health");
      if (h.ok) { this.state.worker = "external"; this.log("worker", "port " + port + " already served by another Midas Mesh process; reusing it"); this.emit("change"); return; }
      throw new Error("Port " + port + " is in use by another program");
    }
    const stateDir = path.join(this.paths.dataDir, "state");
    fs.mkdirSync(stateDir, { recursive: true });
    this.spawnProc("worker", [this.paths.wrangler, "dev", "--ip", "0.0.0.0", "--port", String(port), "--local", "--persist-to", stateDir], {
      cwd: path.join(this.paths.repo, "worker"),
      env: { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1", NO_COLOR: "1" },
    });
  }

  async waitForWorker(seconds = 90) {
    const { port } = this.ports();
    for (let i = 0; i < seconds; i++) {
      const h = await fetchJson("http://127.0.0.1:" + port + "/api/health", 2000);
      if (h.ok) { if (this.state.worker === "starting") this.state.worker = "running"; this.emit("change"); return true; }
      if (!this.procs.worker && this.state.worker !== "external") return false;
      await new Promise(r => setTimeout(r, 1000));
    }
    return false;
  }

  async waitForSeeder(seconds = 20) {
    const { webseed } = this.ports();
    for (let i = 0; i < seconds * 2; i++) {
      if ((await fetchJson("http://127.0.0.1:" + webseed + "/health", 1500)).ok) return true;
      if (!this.procs.seeder) return false;
      await new Promise(r => setTimeout(r, 500));
    }
    return false;
  }

  startSeeder() {
    if (this.procs.seeder) return;
    const c = this.config();
    const lan = lanAddresses()[0];
    const env = {
      ...process.env,
      ...c,
      MIDAS_URL: "http://127.0.0.1:" + this.ports().port,
      MIDAS_MODELS_DIR: this.modelsDir(),
      MIDAS_SEEDER_STATE: c.MIDAS_SEEDER_STATE || path.join(this.paths.dataDir, "seeder-state.json"),
      MIDAS_ADVERTISE_HOST: lan ? lan.address : (c.MIDAS_ADVERTISE_HOST || "127.0.0.1"),
      MIDAS_SEEDER_SCAN_SECONDS: c.MIDAS_SEEDER_SCAN_SECONDS || "15",
    };
    fs.mkdirSync(env.MIDAS_MODELS_DIR, { recursive: true });
    this.spawnProc("seeder", [path.join(this.paths.selfhost, "seeder.mjs")], { cwd: this.paths.dataDir, env });
    this.state.seeder = "running";
  }

  async start() {
    if (this.starting) return this.starting;
    this.starting = (async () => {
      this.log("app", "starting Midas Mesh server");
      await this.startWorker();
      const up = await this.waitForWorker();
      if (!up) { this.log("app", "worker did not become healthy"); return false; }
      this.startSeeder();
      await this.waitForSeeder(20);
      this.log("app", "server started");
      return true;
    })().finally(() => { this.starting = null; });
    return this.starting;
  }

  stopProc(name) {
    const child = this.procs[name];
    if (!child) { if (this.state[name] !== "external") this.state[name] = "stopped"; return Promise.resolve(); }
    this.state[name] = "stopping";
    return new Promise(resolve => {
      const timer = setTimeout(() => { killTree(child.pid); }, 5000);
      child.once("exit", () => { clearTimeout(timer); resolve(); });
      killTree(child.pid);
      if (!IS_WIN) setTimeout(() => { try { process.kill(-child.pid, "SIGKILL"); } catch {} }, 4000);
    });
  }

  async stop() {
    this.log("app", "stopping Midas Mesh server");
    await this.stopProc("seeder");
    await this.stopProc("worker");
    if (this.state.worker === "external") this.state.worker = "stopped";
    this.emit("change");
  }

  async restart() { await this.stop(); return this.start(); }

  async rescanSeeder() {
    if (!this.procs.seeder) return false;
    await this.stopProc("seeder");
    this.startSeeder();
    this.log("seeder", "rescanning models folder");
    return true;
  }

  async status() {
    const { port, bt, webseed } = this.ports();
    const [health, seed, ollama, btUp] = await Promise.all([
      fetchJson("http://127.0.0.1:" + port + "/api/health"),
      fetchJson("http://127.0.0.1:" + webseed + "/health"),
      fetchJson("http://127.0.0.1:11434/api/version"),
      portOpen(bt),
    ]);
    // Tracker: an announce without a passkey must be refused by the tracker itself; any HTTP answer means it is serving.
    const tr = await fetchJson("http://127.0.0.1:" + port + "/announce", 3000);
    let peers = null, models = null;
    try {
      const sf = this.config().MIDAS_SEEDER_STATE || path.join(this.paths.dataDir, "seeder-state.json");
      const st = JSON.parse(fs.readFileSync(sf, "utf8"));
      models = Object.keys(st.files || {}).length;
    } catch {}
    const db = findD1(path.join(this.paths.dataDir, "state"));
    if (db) {
      try {
        const { DatabaseSync } = require("node:sqlite");
        const d = new DatabaseSync(db, { readOnly: true });
        const row = d.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(seeders),0) AS s, COALESCE(SUM(leechers),0) AS l FROM models WHERE status = 'active'").get();
        peers = Number(row.s) + Number(row.l);
        d.close();
      } catch {}
    }
    const lan = lanAddresses();
    const ts = tailnetAddresses();
    const host = os.hostname().toLowerCase();
    const urls = [];
    urls.push({ label: "This PC", url: "http://127.0.0.1:" + port });
    for (const a of lan) urls.push({ label: "LAN (" + a.name + ")", url: "http://" + a.address + ":" + port });
    for (const a of ts) urls.push({ label: "Tailnet", url: "http://" + a.address + ":" + port });
    urls.push({ label: "Tailnet name", url: "http://" + host + ".tailc1349b.ts.net:" + port });
    if (host !== "cyberdash") urls.push({ label: "cyberdash", url: "http://" + DEFAULT_TAILNET_HOST + ":" + port });
    const procState = (name, alive) => alive ? (this.procs[name] ? "running" : "running (external)") : (this.state[name] === "starting" ? "starting" : (this.state[name] === "crashed" ? "crashed" : "stopped"));
    return {
      worker: procState("worker", health.ok),
      tracker: health.ok && tr.status > 0 ? "running" : "stopped",
      seeder: procState("seeder", seed.ok),
      seederFiles: seed.ok && seed.body ? seed.body.published : models,
      bittorrent: btUp,
      ollama: ollama.ok ? "running" : "not running",
      ollamaVersion: ollama.ok && ollama.body ? ollama.body.version : null,
      peers,
      version: health.ok && health.body ? health.body.version : null,
      modelsDir: this.modelsDir(),
      dataDir: this.paths.dataDir,
      urls,
      port,
    };
  }
}

function findD1(stateDir) {
  const dir = path.join(stateDir, "v3", "d1", "miniflare-D1DatabaseObject");
  let best = null;
  try {
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".sqlite") || f === "metadata.sqlite") continue;
      const p = path.join(dir, f);
      if (!best || fs.statSync(p).size > fs.statSync(best).size) best = p;
    }
  } catch {}
  return best;
}

module.exports = { StackManager, LogRing, hashAdminPassword, readEnvFile, writeEnvFile, defaultDataDir, lanAddresses, tailnetAddresses, portOpen, fetchJson, killTree, hex, findD1, MODEL_EXTS, IS_WIN, DEFAULT_MIDAS_PORT };
