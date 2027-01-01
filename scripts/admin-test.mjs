#!/usr/bin/env node
// Local-only admin tests. Reads the admin password from a protected file and never prints it.
import fs from "node:fs";
import crypto from "node:crypto";

const BASE = (process.env.MIDAS_URL || "http://127.0.0.1:8787").replace(/\/+$/, "");
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(BASE)) throw new Error("Admin tests must run against a local server");
const password = fs.readFileSync(process.env.MIDAS_ADMIN_PASSWORD_FILE || "/home/box/secrets/midas-mesh-admin.txt", "utf8").replace(/\r?\n$/, "");
const suffix = crypto.randomBytes(3).toString("hex");
let admin = "";
let checks = 0;

function assert(c, m) { if (!c) throw new Error("ASSERTION FAILED: " + m); }
async function call(path, { method, body, token, adminToken, headers = {} } = {}) {
  const h = { ...headers };
  if (body !== undefined) h["Content-Type"] = "application/json";
  if (token) h.Authorization = "Bearer " + token;
  if (adminToken) h["X-Midas-Admin-Token"] = adminToken;
  const r = await fetch(BASE + path, { method: method || (body !== undefined ? "POST" : "GET"), headers: h, body: body !== undefined ? JSON.stringify(body) : undefined });
  const buf = Buffer.from(await r.arrayBuffer());
  let data = null;
  try { data = JSON.parse(buf.toString()); } catch {}
  return { status: r.status, data, buf, headers: r.headers };
}
async function expect(promise, status, label) {
  const r = await promise;
  const ok = Array.isArray(status) ? status.includes(r.status) : r.status === status;
  checks++;
  if (!ok) throw new Error(label + ": expected " + status + ", got " + r.status + " " + JSON.stringify(r.data && r.data.error ? r.data.error : ""));
  return r;
}
const A = (path, body, status = 200) => expect(call("/api/admin" + path, { body, adminToken: admin }), status, "admin " + path + (body ? " " + (body.action || "") : ""));
async function signup(n) {
  const username = n + "_" + suffix;
  const pw = crypto.randomBytes(12).toString("hex");
  const r = await expect(call("/api/auth/signup", { body: { username, email: username + "@example.test", password: pw } }), 201, "signup");
  return { ...r.data.user, token: r.data.token, pw };
}
function safe() {
  const h = Buffer.from(JSON.stringify({ w: { dtype: "F32", shape: [4], data_offsets: [0, 16] } }));
  const l = Buffer.alloc(8); l.writeBigUInt64LE(BigInt(h.length));
  return Buffer.concat([l, h, crypto.randomBytes(16)]);
}
function upload(u, name, bytes = safe(), file = null) {
  file = file || name + ".safetensors";
  return call("/api/models", { token: u.token, body: {
    source_url: "https://example.test/models/" + name,
    name: name + "-" + suffix,
    owner_attestation: true,
    files: [{ path: file, size: bytes.length, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), sample_base64: bytes.toString("base64") }],
  } });
}
const pct = b => [...b].map(x => "%" + x.toString(16).padStart(2, "0")).join("");
function ann(u, ih) {
  const peer = crypto.createHash("sha1").update(u.username).digest();
  return call("/announce?passkey=" + u.passkey + "&info_hash=" + pct(Buffer.from(ih, "hex")) + "&peer_id=" + pct(peer) + "&port=6881&uploaded=0&downloaded=0&left=0&compact=1&event=started");
}

async function main() {
  const u = await signup("user");
  const v = await signup("second");
  const w = await signup("third");
  const m1 = (await expect(upload(u, "alpha"), 201, "upload alpha")).data;
  const bytes2 = safe();
  const m2 = (await expect(upload(u, "beta", bytes2), 201, "upload beta")).data;
  const m3 = (await expect(upload(u, "gamma"), 201, "upload gamma")).data;

  const gets = ["/me","/dashboard","/users","/models","/reports","/blocklist","/tracker","/settings","/audit-log"];
  const posts = ["/users","/models","/reports","/blocklist","/tracker","/settings","/logout"];
  for (const p of gets) {
    await expect(call("/api/admin" + p, { token: u.token }), 403, "non-admin GET " + p);
    await expect(call("/api/admin" + p), 403, "anonymous GET " + p);
  }
  for (const p of posts) await expect(call("/api/admin" + p, { token: u.token, body: {} }), 403, "non-admin POST " + p);
  console.log("[PASS] Non-admin and anonymous requests to admin APIs return 403");

  await expect(call("/api/admin/login", { body: { password: crypto.randomBytes(16).toString("hex") } }), 401, "wrong admin password");
  const login = await expect(call("/api/admin/login", { body: { password } }), 200, "correct admin password");
  admin = login.data.token;
  const sc = login.headers.get("set-cookie") || "";
  assert(/HttpOnly/i.test(sc) && /Secure/i.test(sc) && /SameSite=Strict/i.test(sc), "admin cookie flags");
  assert(login.data.expires_at - Date.now() <= 30 * 60 * 1000, "short admin session");
  await expect(call("/api/admin/me", { headers: { Cookie: sc.split(";")[0] } }), 200, "admin cookie");
  await expect(call("/api/admin/settings", { body: { settings: {} }, headers: { Cookie: sc.split(";")[0], Origin: "https://evil.example" } }), 403, "CSRF");
  console.log("[PASS] Wrong admin password rejected; correct password grants a secure short-lived session");

  const dash = (await A("/dashboard")).data;
  assert(dash.users >= 3 && dash.models >= 3, "dashboard stats");

  const found = (await A("/users?q=" + encodeURIComponent(v.username))).data.users;
  assert(found.length === 1 && found[0].id === v.id, "user search");
  assert(!("password_hash" in found[0]) && !("passkey" in found[0]), "user list leaks credentials");
  await A("/users", { id: v.id, action: "disable" });
  await expect(call("/api/models", { token: v.token }), 401, "disabled user session");
  await expect(call("/api/auth/login", { body: { username: v.username, password: v.pw } }), 403, "disabled login");
  await A("/users", { id: v.id, action: "enable" });
  v.token = (await expect(call("/api/auth/login", { body: { username: v.username, password: v.pw } }), 200, "enabled login")).data.token;

  const reset = (await A("/users", { id: v.id, action: "reset" })).data;
  await expect(call("/api/models", { token: v.token }), 401, "reset revokes session");
  await expect(call("/api/auth/login", { body: { username: v.username, password: v.pw } }), 401, "old password");
  v.pw = reset.temporary_password;
  v.token = (await expect(call("/api/auth/login", { body: { username: v.username, password: v.pw } }), 200, "temporary password")).data.token;

  await A("/users", { id: v.id, action: "promote" });
  await expect(call("/api/admin/dashboard", { token: v.token }), 200, "promoted admin");
  await expect(call("/api/admin/users", { token: v.token, body: { id: w.id, action: "promote" } }), 403, "promoted admin cannot promote");
  const elf = Buffer.concat([Buffer.from([0x7f,0x45,0x4c,0x46]), Buffer.alloc(32)]);
  await expect(upload(v, "bad-promoted", elf), 403, "promoted admin malware scan");
  await expect(call("/api/models", { adminToken: admin, token: u.token, body: {
    source_url: "https://example.test/x", owner_attestation: true,
    files: [{ path: "bad.safetensors", size: elf.length, sha256: "a".repeat(64), sample_base64: elf.toString("base64") }],
  } }), 403, "malware scan with admin");
  await A("/users", { id: v.id, action: "demote" });
  await expect(call("/api/admin/dashboard", { token: v.token }), 403, "demoted user");

  await A("/users", { id: w.id, action: "delete" });
  await expect(call("/api/models", { token: w.token }), 401, "deleted user");
  assert((await A("/users?q=" + w.username)).data.users.length === 0, "deleted user remains");
  console.log("[PASS] Dashboard and user search, disable, enable, reset, promote, demote, delete; malware scan still enforced");

  const model = async slug => (await A("/models?q=" + encodeURIComponent(slug))).data.models.find(m => m.slug === slug);
  let a1 = await model(m1.slug);
  await A("/models", { id: a1.id, action: "edit", fields: { name: "Edited " + suffix, description: "Edited by admin" } });
  assert((await expect(call("/api/models/" + encodeURIComponent(m1.slug), { token: u.token }), 200, "get edited")).data.name === "Edited " + suffix, "edit saved");
  await A("/models", { id: a1.id, action: "unpublish" });
  await expect(call("/api/models/" + encodeURIComponent(m1.slug), { token: u.token }), 404, "unpublished hidden");
  await expect(ann(u, m1.infohash_v1), 403, "unpublished announce");
  await expect(upload(u, "alpha"), 403, "cannot overwrite unpublished model");
  const audited = (await A("/models", { id: a1.id, action: "audit" })).data;
  assert(audited.ok === true, "audit rerun");
  await A("/models", { id: a1.id, action: "publish" });

  const h2 = crypto.createHash("sha256").update(bytes2).digest("hex");
  await A("/blocklist", { action: "add", type: "sha256", hash: h2, reason: "test block" });
  assert((await model(m2.slug)).status === "blocked", "file hash block");
  await expect(upload(v, "beta-copy", bytes2), 403, "blocked upload");
  const failedAudit = (await A("/models", { id: (await model(m2.slug)).id, action: "audit" })).data;
  assert(failedAudit.ok === false, "audit detects blocked hash");
  await A("/blocklist", { action: "remove", hash: h2 });
  await A("/models", { id: (await model(m2.slug)).id, action: "block", reason: "model block" });
  assert((await model(m2.slug)).status === "blocked", "model block");

  const a3 = await model(m3.slug);
  await A("/models", { id: a3.id, action: "remove" });
  assert(!(await model(m3.slug)), "model removed");
  await expect(call("/api/models/" + encodeURIComponent(m3.slug) + "/torrent", { token: u.token }), 404, "removed torrent");
  console.log("[PASS] Model edit, unpublish, republish, audit, blocklist, remove");

  async function report() {
    await expect(call("/api/models/" + encodeURIComponent(m1.slug) + "/report", { token: u.token, body: { reason: "Test report" } }), 201, "report");
    return (await A("/reports")).data.reports.find(r => r.status === "open" && r.slug === m1.slug);
  }
  let r = await report(); await A("/reports", { id: r.id, action: "dismiss" });
  r = await report(); await A("/reports", { id: r.id, action: "resolve" });
  console.log("[PASS] Report queue resolve and dismiss");

  await expect(ann(u, m1.infohash_v1), 200, "announce");
  let tr = (await A("/tracker")).data.torrents.find(t => t.infohash === m1.infohash_v1);
  assert(tr && tr.peers.some(p => p.userId === u.id && p.username === u.username), "tracker peer view");
  await A("/tracker", { userId: u.id, action: "ban" });
  await expect(ann(u, m1.infohash_v1), 401, "banned passkey");
  tr = (await A("/tracker")).data.torrents.find(t => t.infohash === m1.infohash_v1);
  assert(!tr, "banned peer removed");
  await A("/tracker", { userId: u.id, action: "unban" });
  await expect(ann(u, m1.infohash_v1), 200, "unbanned");
  await A("/tracker", { userId: u.id, action: "reset_passkey" });
  await expect(ann(u, m1.infohash_v1), 401, "old passkey");
  u.passkey = (await expect(call("/api/auth/me", { token: u.token }), 200, "me")).data.user.passkey;
  await expect(ann(u, m1.infohash_v1), 200, "new passkey");

  await expect(ann(v, m1.infohash_v1), 200, "second announce");
  const kick = (await A("/tracker", { userId: v.id, action: "kick" })).data;
  assert(kick.kicked >= 1, "kick removes peer");
  await expect(ann(v, m1.infohash_v1), 403, "kicked cooldown");
  console.log("[PASS] Tracker view, kick, passkey ban, unban, reset");

  r = await report();
  await A("/reports", { id: r.id, action: "takedown" });
  assert((await model(m1.slug)).status === "removed", "takedown");
  assert((await A("/reports")).data.reports.find(x => x.id === r.id).status === "resolved", "takedown resolves report");
  console.log("[PASS] Report takedown blocks and removes model");

  const original = (await A("/settings")).data.settings;
  try {
    await A("/settings", { settings: { registration_open: false, max_upload_files: 1, max_upload_bytes: 10, announce_interval: 77 } });
    await expect(call("/api/auth/signup", { body: { username: "closed_" + suffix, email: "closed@example.test", password: "password123" } }), 403, "registration closed");
    await expect(upload(u, "too-large"), 413, "upload byte limit");
    await A("/settings", { settings: { max_upload_bytes: original.max_upload_bytes } });
    const f = { path: "a.gguf", size: 4, sha256: "b".repeat(64) };
    await expect(call("/api/models", { token: u.token, body: { source_url: "https://example.test/x", owner_attestation: true, files: [f, { ...f, path: "b.gguf" }] } }), 413, "upload file limit");
    const interval = await expect(ann(u, crypto.randomBytes(20).toString("hex")), 200, "announce interval");
    assert(interval.buf.toString().includes("8:intervali77e"), "announce interval applied");
    await A("/settings", { settings: { maintenance_mode: true } });
    await expect(call("/api/models", { token: u.token }), 503, "maintenance");
    await A("/dashboard");
    await A("/settings", { settings: { announce_interval: -1 } }, 400);
  } finally {
    await A("/settings", { settings: original });
  }
  await expect(call("/api/models", { token: u.token }), 200, "maintenance off");
  console.log("[PASS] Registration, upload limits, announce interval, maintenance settings");

  const logs = (await A("/audit-log")).data.entries;
  for (const action of ["admin.login","admin.login.failed","user.disable","user.enable","user.reset","user.promote","user.demote","user.delete","model.edit","model.unpublish","model.publish","model.audit","model.block","model.remove","blocklist.add","blocklist.remove","report.dismiss","report.resolve","report.takedown","tracker.kick","tracker.ban","tracker.reset_passkey","settings.update"]) {
    assert(logs.some(l => l.action === action), "audit log missing " + action);
  }
  assert(!JSON.stringify(logs).includes(password), "password in audit log");
  assert(!JSON.stringify(logs).includes(reset.temporary_password), "temporary password in audit log");
  console.log("[PASS] Audit log records admin actions without passwords");

  await A("/logout", {});
  await expect(call("/api/admin/me", { adminToken: admin }), 403, "admin logout");
  console.log("[PASS] Admin logout revokes session");

  if (process.env.MIDAS_SKIP_LOCKOUT !== "1") {
    let last;
    for (let i = 0; i < 5; i++) {
      last = await call("/api/admin/login", { body: { password: "incorrect-" + i } });
      assert([401, 429].includes(last.status), "wrong password status");
      if (last.status === 429) break;
    }
    assert(last.status === 429, "lockout after repeated failures");
    await expect(call("/api/admin/login", { body: { password } }), 429, "correct password during lockout");
    console.log("[PASS] Repeated failed admin logins trigger lockout, including correct password");
  }
  console.log("ALL ADMIN TESTS PASSED (" + checks + " HTTP checks)");
}
main().catch(e => { console.error(e.message); process.exit(1); });
