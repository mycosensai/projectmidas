#!/usr/bin/env node
// Midas Mesh self-host seeder daemon.
// - Scans MIDAS_MODELS_DIR for model files (.gguf, .safetensors, ...)
// - Builds real single-file torrents (SHA-1 piece hashes) and publishes them to the local Midas Mesh catalog
//   through the normal upload API, so the swarm security audit and blocklist still apply.
// - Serves the files as BEP 19 web seeds (HTTP + Range) and as a BitTorrent TCP seed.
// - Announces to the local private tracker as a seeder.
// - Imports .gguf files into Ollama (ollama create) so they can be served for inference.
// Config comes from the environment (selfhost config.env). No secrets are logged.
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import net from "node:net";
import http from "node:http";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const env = process.env;
const BASE = (env.MIDAS_URL || "http://127.0.0.1:8787").replace(/\/+$/, "");
const MODELS_DIR = env.MIDAS_MODELS_DIR || path.resolve("models");
const STATE_FILE = env.MIDAS_SEEDER_STATE || path.join(MODELS_DIR, ".seeder-state.json");
const ADVERTISE = (env.MIDAS_ADVERTISE_HOST || "127.0.0.1").replace(/^https?:\/\//, "").replace(/\/+$/, "");
const WEBSEED_PORT = Number(env.MIDAS_WEBSEED_PORT || 6882);
const BT_PORT = Number(env.MIDAS_TORRENT_PORT || 6881);
const SCAN_SECONDS = Math.max(15, Number(env.MIDAS_SEEDER_SCAN_SECONDS || 60));
const OLLAMA_URL = (env.OLLAMA_URL || "http://127.0.0.1:11434").replace(/\/+$/, "");
const OLLAMA_IMPORT = env.MIDAS_OLLAMA_IMPORT !== "0";
const SEED_USER = env.MIDAS_SEED_USER || "cyberdash_seeder";
const SEED_EMAIL = env.MIDAS_SEED_EMAIL || "seeder@midasmesh.local";
const SEED_PASS = env.MIDAS_SEED_PASS || "";
const ONCE = process.argv.includes("--once");

const EXTS = new Set([".gguf", ".safetensors", ".onnx", ".bin", ".pt", ".pth", ".ckpt", ".mlmodel", ".tflite", ".h5", ".keras", ".msgpack", ".ot"]);
const PEER_ID = Buffer.from("-MM1200-" + crypto.randomBytes(6).toString("hex"));

const log = (...a) => console.log(new Date().toISOString(), ...a);

function pieceLengthFor(n) {
  if (n <= 4 * 1024 * 1024) return 65536;
  if (n <= 64 * 1024 * 1024) return 262144;
  if (n <= 512 * 1024 * 1024) return 1048576;
  if (n <= 4 * 1024 * 1024 * 1024) return 4194304;
  return 8388608;
}

// ---------- bencode ----------
function bencode(v) {
  if (typeof v === "number" || typeof v === "bigint") return Buffer.from("i" + v.toString() + "e");
  if (Buffer.isBuffer(v)) return Buffer.concat([Buffer.from(v.length + ":"), v]);
  if (typeof v === "string") return bencode(Buffer.from(v, "utf8"));
  if (Array.isArray(v)) return Buffer.concat([Buffer.from("l"), ...v.map(bencode), Buffer.from("e")]);
  const keys = Object.keys(v).sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
  return Buffer.concat([Buffer.from("d"), ...keys.flatMap(k => [bencode(k), bencode(v[k])]), Buffer.from("e")]);
}

async function hashFile(file, pieceLength) {
  const pieces = [];
  const sha256 = crypto.createHash("sha256");
  let cur = crypto.createHash("sha1");
  let curLen = 0;
  const head = [];
  let headLen = 0;
  const stream = fs.createReadStream(file, { highWaterMark: 4 * 1024 * 1024 });
  for await (const chunk of stream) {
    sha256.update(chunk);
    if (headLen < 1024 * 1024) { head.push(chunk.subarray(0, 1024 * 1024 - headLen)); headLen += Math.min(chunk.length, 1024 * 1024 - headLen); }
    let off = 0;
    while (off < chunk.length) {
      const take = Math.min(pieceLength - curLen, chunk.length - off);
      cur.update(chunk.subarray(off, off + take));
      curLen += take;
      off += take;
      if (curLen === pieceLength) { pieces.push(cur.digest()); cur = crypto.createHash("sha1"); curLen = 0; }
    }
  }
  if (curLen > 0) pieces.push(cur.digest());
  return { pieces: Buffer.concat(pieces), sha256: sha256.digest("hex"), sample: Buffer.concat(head) };
}

// ---------- state ----------
let state = { files: {} };
function loadState() {
  try { state = JSON.parse(fs.readFileSync(STATE_FILE, "utf8")); } catch { state = { files: {} }; }
  state.files ||= {};
}
function saveState() {
  const tmp = STATE_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, STATE_FILE);
}

// ---------- catalog auth ----------
let token = "";
let passkey = "";
async function auth() {
  if (!SEED_PASS) throw new Error("MIDAS_SEED_PASS is not set");
  let r = await fetch(BASE + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: SEED_USER, password: SEED_PASS }) });
  if (!r.ok) {
    r = await fetch(BASE + "/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: SEED_USER, email: SEED_EMAIL, password: SEED_PASS }) });
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("seeder account login failed: HTTP " + r.status + " " + (d.error || ""));
  token = d.token;
  passkey = d.user && d.user.passkey;
}

async function api(p, opts = {}) {
  const call = () => fetch(BASE + p, { ...opts, headers: { "Content-Type": "application/json", Authorization: "Bearer " + token, ...(opts.headers || {}) } });
  let r = await call();
  if (r.status === 401) { await auth(); r = await call(); }
  return r;
}

// ---------- scan ----------
async function listModels(dir, base = dir, out = []) {
  let entries = [];
  try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name.startsWith(".")) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await listModels(full, base, out);
    else if (e.isFile() && EXTS.has(path.extname(e.name).toLowerCase())) out.push(path.relative(base, full));
  }
  return out;
}

function slugFor(rel) {
  const noExt = rel.replace(/\\/g, "/").replace(/\.[^./]+$/, "");
  return ("cyberdash/" + noExt).toLowerCase().replace(/[^a-z0-9_./-]+/g, "-").replace(/\/+/g, "/");
}

function webSeedUrl(id, name) {
  return "http://" + ADVERTISE + ":" + WEBSEED_PORT + "/seed/" + id + "/" + encodeURIComponent(name);
}

async function ensurePublished(rel) {
  const full = path.join(MODELS_DIR, rel);
  const st = await fsp.stat(full);
  const key = rel.replace(/\\/g, "/");
  let rec = state.files[key];
  if (rec && rec.size === st.size && rec.mtimeMs === st.mtimeMs && rec.advertise === ADVERTISE) {
    // confirm still in catalog
    const r = await api("/api/models/" + encodeURIComponent(rec.slug));
    if (r.ok) return rec;
    if (r.status === 404) { rec.published = false; }
  }
  const name = path.basename(rel);
  const pieceLength = pieceLengthFor(st.size);
  log("hashing", key, st.size, "bytes");
  const h = await hashFile(full, pieceLength);
  const id = crypto.createHash("sha1").update(key).digest("hex").slice(0, 16);
  const slug = slugFor(rel);
  const ws = webSeedUrl(id, name);
  const announce = BASE + "/announce";
  const info = { length: st.size, name, "piece length": pieceLength, pieces: h.pieces };
  const torrent = bencode({ announce, "announce-list": [[announce]], "created by": "Midas Mesh selfhost seeder", info, "url-list": ws });
  const infohash = crypto.createHash("sha1").update(bencode(info)).digest("hex");
  const body = {
    owner_attestation: true,
    source_url: ws,
    name: name.replace(/\.[^.]+$/, ""),
    slug,
    description: "Self-hosted model file " + key + " seeded from " + ADVERTISE,
    torrent_base64: torrent.toString("base64"),
    files: [{ path: name, size: st.size, sha256: h.sha256, sample_base64: h.sample.toString("base64") }],
    web_seeds: [ws],
  };
  const r = await api("/api/models", { method: "POST", body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  rec = { slug, id, name, size: st.size, mtimeMs: st.mtimeMs, advertise: ADVERTISE, infohash, pieceLength, pieces: h.pieces.length / 20, published: r.ok, status: r.status, error: r.ok ? "" : (d.error || ""), ollama: rec && rec.ollama };
  state.files[key] = rec;
  saveState();
  if (r.ok) log("published", slug, "infohash", infohash);
  else log("not published", slug, "HTTP", r.status, d.error || "");
  if (r.ok && OLLAMA_IMPORT && name.toLowerCase().endsWith(".gguf") && !rec.ollama) await importOllama(full, rec);
  return rec;
}

function ollamaName(rec) {
  return ("midas-" + rec.slug.replace(/^cyberdash\//, "")).toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(0, 80);
}

async function importOllama(full, rec) {
  const name = ollamaName(rec);
  const mf = path.join(path.dirname(STATE_FILE), ".modelfile-" + rec.id);
  fs.writeFileSync(mf, "FROM " + JSON.stringify(full) + "\n");
  const res = spawnSync(env.OLLAMA_BIN || "ollama", ["create", name, "-f", mf], { encoding: "utf8", timeout: 30 * 60 * 1000 });
  try { fs.unlinkSync(mf); } catch {}
  if (res.status === 0) { rec.ollama = name; log("ollama model created", name); }
  else log("ollama create failed for", name, (res.stderr || res.error?.message || "").toString().trim().slice(0, 200));
  saveState();
}

async function scan() {
  if (!token) await auth();
  const files = await listModels(MODELS_DIR);
  for (const rel of files) {
    try { await ensurePublished(rel); } catch (e) { log("scan error", rel, e.message); }
  }
  for (const key of Object.keys(state.files)) {
    if (!files.map(f => f.replace(/\\/g, "/")).includes(key)) { delete state.files[key]; saveState(); }
  }
}

// ---------- tracker announce ----------
function pct(buf) { return [...buf].map(b => "%" + b.toString(16).padStart(2, "0")).join(""); }
async function announceAll(event) {
  if (!passkey) return;
  for (const rec of Object.values(state.files)) {
    if (!rec.published) continue;
    const ih = Buffer.from(rec.infohash, "hex");
    const url = BASE + "/announce?passkey=" + passkey + "&info_hash=" + pct(ih) + "&peer_id=" + pct(PEER_ID) + "&port=" + BT_PORT +
      "&uploaded=0&downloaded=0&left=0&compact=1" + (event ? "&event=" + event : "");
    try { const r = await fetch(url); if (!r.ok) log("announce failed", rec.slug, r.status); } catch (e) { log("announce error", e.message); }
  }
}

// ---------- web seed HTTP ----------
function startWebSeed() {
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    if (u.pathname === "/health") {
      const files = Object.values(state.files);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, files: files.length, published: files.filter(f => f.published).length, ollama: files.filter(f => f.ollama).map(f => f.ollama) }));
      return;
    }
    const m = u.pathname.match(/^\/seed\/([0-9a-f]{16})\/(.+)$/);
    if (!m || (req.method !== "GET" && req.method !== "HEAD")) { res.writeHead(404); res.end("not found"); return; }
    const entry = Object.entries(state.files).find(([, r]) => r.id === m[1]);
    if (!entry || decodeURIComponent(m[2]) !== entry[1].name) { res.writeHead(404); res.end("not found"); return; }
    const full = path.join(MODELS_DIR, entry[0]);
    let size;
    try { size = fs.statSync(full).size; } catch { res.writeHead(404); res.end("not found"); return; }
    const headers = { "Content-Type": "application/octet-stream", "Accept-Ranges": "bytes", "Access-Control-Allow-Origin": "*" };
    let start = 0, end = size - 1, status = 200;
    const range = req.headers.range && req.headers.range.match(/^bytes=(\d*)-(\d*)$/);
    if (range) {
      if (range[1] === "" && range[2] !== "") start = Math.max(0, size - Number(range[2]));
      else { start = Number(range[1] || 0); if (range[2] !== "") end = Math.min(end, Number(range[2])); }
      if (start > end || start >= size) { res.writeHead(416, { "Content-Range": "bytes */" + size }); res.end(); return; }
      status = 206;
      headers["Content-Range"] = "bytes " + start + "-" + end + "/" + size;
    }
    headers["Content-Length"] = String(Math.max(0, end - start + 1));
    res.writeHead(status, headers);
    if (req.method === "HEAD" || size === 0) { res.end(); return; }
    const s = fs.createReadStream(full, { start, end });
    s.pipe(res);
    res.on("close", () => s.destroy());
  });
  srv.listen(WEBSEED_PORT, "0.0.0.0", () => log("web seed listening on 0.0.0.0:" + WEBSEED_PORT));
}

// ---------- BitTorrent TCP seed ----------
function bitfield(n) {
  const bf = Buffer.alloc(Math.ceil(n / 8), 0xff);
  const extra = n % 8;
  if (extra) bf[bf.length - 1] = (0xff << (8 - extra)) & 0xff;
  return bf;
}
function msg(id, payload = Buffer.alloc(0)) {
  const b = Buffer.alloc(5 + payload.length);
  b.writeUInt32BE(1 + payload.length, 0);
  b[4] = id;
  payload.copy(b, 5);
  return b;
}
function startBt() {
  const srv = net.createServer(sock => {
    sock.setTimeout(180000, () => sock.destroy());
    let buf = Buffer.alloc(0);
    let rec = null;
    let handshook = false;
    sock.on("error", () => {});
    sock.on("data", data => {
      buf = Buffer.concat([buf, data]);
      if (!handshook) {
        if (buf.length < 68) return;
        if (buf[0] !== 19 || buf.subarray(1, 20).toString() !== "BitTorrent protocol") { sock.destroy(); return; }
        const ih = buf.subarray(28, 48).toString("hex");
        rec = Object.values(state.files).find(r => r.infohash === ih && r.published);
        if (!rec) { sock.destroy(); return; }
        const hs = Buffer.concat([Buffer.from([19]), Buffer.from("BitTorrent protocol"), Buffer.alloc(8), Buffer.from(ih, "hex"), PEER_ID]);
        const bf = bitfield(rec.pieces);
        const bfm = Buffer.alloc(5 + bf.length);
        bfm.writeUInt32BE(1 + bf.length, 0); bfm[4] = 5; bf.copy(bfm, 5);
        sock.write(Buffer.concat([hs, bfm, msg(1)]));
        buf = buf.subarray(68);
        handshook = true;
      }
      while (buf.length >= 4) {
        const len = buf.readUInt32BE(0);
        if (len > 1 << 17) { sock.destroy(); return; }
        if (buf.length < 4 + len) return;
        const id = len ? buf[4] : -1;
        const payload = buf.subarray(5, 4 + len);
        buf = buf.subarray(4 + len);
        if (id === 6 && payload.length === 12) {
          const index = payload.readUInt32BE(0), begin = payload.readUInt32BE(4), length = payload.readUInt32BE(8);
          if (length > 1 << 17 || index >= rec.pieces) { sock.destroy(); return; }
          const full = Object.entries(state.files).find(([, r]) => r === rec);
          if (!full) { sock.destroy(); return; }
          const pos = index * rec.pieceLength + begin;
          const out = Buffer.alloc(length);
          fs.open(path.join(MODELS_DIR, full[0]), "r", (err, fd) => {
            if (err) { sock.destroy(); return; }
            fs.read(fd, out, 0, length, pos, (e2, n) => {
              fs.close(fd, () => {});
              if (e2 || n !== length) { sock.destroy(); return; }
              const head = Buffer.alloc(13);
              head.writeUInt32BE(9 + length, 0); head[4] = 7; head.writeUInt32BE(index, 5); head.writeUInt32BE(begin, 9);
              sock.write(Buffer.concat([head, out]));
            });
          });
        }
      }
    });
  });
  srv.listen(BT_PORT, "0.0.0.0", () => log("bittorrent seed listening on 0.0.0.0:" + BT_PORT));
}

async function main() {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
  loadState();
  for (let i = 0; ; i++) {
    try { await scan(); break; } catch (e) { if (ONCE || i > 60) throw e; log("waiting for catalog:", e.message); await new Promise(r => setTimeout(r, 5000)); }
  }
  if (ONCE) { await announceAll("started"); console.log(JSON.stringify({ files: Object.keys(state.files).length, published: Object.values(state.files).filter(f => f.published).length })); return; }
  startWebSeed();
  startBt();
  await announceAll("started");
  setInterval(() => { scan().catch(e => log("scan error", e.message)); }, SCAN_SECONDS * 1000);
  setInterval(() => { announceAll("").catch(() => {}); }, 120 * 1000);
}
main().catch(e => { console.error("seeder failed:", e.message); process.exit(1); });
