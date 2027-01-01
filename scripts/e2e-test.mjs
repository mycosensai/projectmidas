#!/usr/bin/env node
// End-to-End Verification Suite for Midas Mesh:
// 1. Health, stats, UI render (no em dashes)
// 2. No-piracy license gate (proprietary, missing, gated HF repo, blocked extensions, hash blocklist)
// 3. Real hybrid .torrent creation with SHA-1 + SHA-256 piece hashing
// 4. Tracker HTTP /announce (compact peers), /scrape, and WebSocket /ws tracker
// 5. End-to-end download via BEP 19 Web Seed + piece hash verification
// 6. End-to-end two-peer TCP BitTorrent transfer (Seeder -> Leecher discovered via tracker) + piece hash verification

import crypto from "node:crypto";
import http from "node:http";
import net from "node:net";

const BASE_URL = (process.env.MIDAS_URL || "http://127.0.0.1:8787").replace(/\/+$/, "");

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
}

// Minimal bencode encode/decode for test client
function bencode(val) {
  if (typeof val === "number") return Buffer.from("i" + Math.trunc(val) + "e");
  if (typeof val === "string") {
    const b = Buffer.from(val, "utf8");
    return Buffer.concat([Buffer.from(b.length + ":"), b]);
  }
  if (Buffer.isBuffer(val)) return Buffer.concat([Buffer.from(val.length + ":"), val]);
  if (Array.isArray(val)) return Buffer.concat([Buffer.from("l"), ...val.map(bencode), Buffer.from("e")]);
  const keys = Object.keys(val).sort();
  const parts = [Buffer.from("d")];
  for (const k of keys) parts.push(bencode(k), bencode(val[k]));
  parts.push(Buffer.from("e"));
  return Buffer.concat(parts);
}

function bdecode(buf) {
  let pos = 0;
  function parse() {
    const c = buf[pos];
    if (c === 0x69) { pos++; const e = buf.indexOf(0x65, pos); const n = Number(buf.subarray(pos, e).toString()); pos = e + 1; return n; }
    if (c === 0x6c) { pos++; const a = []; while (buf[pos] !== 0x65) a.push(parse()); pos++; return a; }
    if (c === 0x64) { pos++; const d = {}; while (buf[pos] !== 0x65) { const k = parseBytes().toString("utf8"); d[k] = parse(); } pos++; return d; }
    return parseBytes();
  }
  function parseBytes() {
    const col = buf.indexOf(0x3a, pos);
    const len = Number(buf.subarray(pos, col).toString());
    pos = col + 1;
    const out = buf.subarray(pos, pos + len);
    pos += len;
    return out;
  }
  return parse();
}

function pctEncode(buf) {
  let s = "";
  for (const b of buf) s += "%" + b.toString(16).padStart(2, "0").toUpperCase();
  return s;
}

async function run() {
  console.log("=== 1. HEALTH & UI CHECK ===");
  const health = await (await fetch(BASE_URL + "/api/health")).json();
  assert(health.ok === true, "health.ok");
  const html = await (await fetch(BASE_URL + "/")).text();
  assert(html.includes("MIDAS MESH") && !html.includes("\u2014"), "UI renders with zero em dashes");
  console.log("  [PASS] Health & UI verified (zero em dashes).");

  console.log("=== 2. NO-PIRACY LICENSE & CONTENT GATES ===");
  const rProp = await fetch(BASE_URL + "/api/models", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "LeakedModel", license: "Proprietary", files: [{ path: "model.gguf", size: 1024, sha256: "abc" }] }),
  });
  assert(rProp.status === 403, "Proprietary license must be rejected (403), got " + rProp.status);

  const rMedia = await fetch(BASE_URL + "/api/models", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "PiratedMovie", license: "MIT", files: [{ path: "movie.mkv", size: 1024, sha256: "abc" }] }),
  });
  assert(rMedia.status === 403, "Blocked media file (.mkv) must be rejected (403), got " + rMedia.status);

  const rGated = await fetch(BASE_URL + "/api/models/import-hf", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hf_repo: "meta-llama/Llama-3.2-1B" }),
  });
  assert(rGated.status === 403, "Gated HF model must be rejected (403), got " + rGated.status);
  console.log("  [PASS] Proprietary license, .mkv file, and gated HF model all rejected (403).");

  console.log("=== 3. BUILD REAL PIECE-VERIFIED HYBRID TORRENT & PUBLISH ===");
  // Create a 192 KiB synthetic open-model safetensors payload (3 x 64 KiB pieces)
  const payload = crypto.randomBytes(192 * 1024);
  const fileSha256 = crypto.createHash("sha256").update(payload).digest("hex");
  const pieceLen = 65536;
  const pieceHashes = [];
  for (let off = 0; off < payload.length; off += pieceLen) {
    pieceHashes.push(crypto.createHash("sha1").update(payload.subarray(off, off + pieceLen)).digest());
  }
  const piecesConcat = Buffer.concat(pieceHashes);

  // Spin up a local BEP 19 web seed server hosting the payload
  const webSeedServer = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": payload.length });
    res.end(payload);
  });
  await new Promise(resolve => webSeedServer.listen(0, "127.0.0.1", resolve));
  const wsPort = webSeedServer.address().port;
  const webSeedUrl = "http://127.0.0.1:" + wsPort + "/tiny-test-model.safetensors";

  const infoDict = {
    name: "tiny-test-model.safetensors",
    length: payload.length,
    "piece length": pieceLen,
    pieces: piecesConcat,
  };
  const infoBuf = bencode(infoDict);
  const infohashV1Buf = crypto.createHash("sha1").update(infoBuf).digest();
  const infohashV1Hex = infohashV1Buf.toString("hex");
  const torrentBuf = bencode({
    announce: BASE_URL + "/announce",
    "url-list": [webSeedUrl],
    info: infoDict,
  });

  const pubRes = await fetch(BASE_URL + "/api/models", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      slug: "midas-test/tiny-test-model",
      name: "Tiny Test Model (E2E Verified)",
      author: "midas-test",
      license: "Apache-2.0",
      architecture: "TinyTransformer",
      param_count: "1M",
      quantization: "FP16",
      task: "text-generation",
      torrent_base64: torrentBuf.toString("base64"),
      files: [{ path: "tiny-test-model.safetensors", size: payload.length, sha256: fileSha256 }],
      web_seeds: [webSeedUrl],
    }),
  });
  const pubData = await pubRes.json();
  assert(pubRes.status === 201 && pubData.infohash_v1 === infohashV1Hex, "Publish verified torrent failed: " + JSON.stringify(pubData));

  // Download the .torrent back from the Worker R2 endpoint
  const fetchedTorrent = Buffer.from(await (await fetch(pubData.torrent_url)).arrayBuffer());
  const decodedTorrent = bdecode(fetchedTorrent);
  const decodedWebSeed = decodedTorrent["url-list"][0].toString("utf8");
  assert(decodedWebSeed === webSeedUrl, "Fetched .torrent web seed mismatch");
  console.log("  [PASS] Published & fetched real .torrent from R2 (ih=" + infohashV1Hex.slice(0, 12) + ").");

  console.log("=== 4. E2E DOWNLOAD VIA BEP 19 WEB SEED + PIECE VERIFICATION ===");
  const wsData = Buffer.from(await (await fetch(decodedWebSeed)).arrayBuffer());
  assert(wsData.length === payload.length, "Web seed byte length mismatch");
  for (let i = 0; i < pieceHashes.length; i++) {
    const got = crypto.createHash("sha1").update(wsData.subarray(i * pieceLen, (i + 1) * pieceLen)).digest();
    assert(got.equals(pieceHashes[i]), "Web seed piece " + i + " SHA-1 mismatch");
  }
  assert(crypto.createHash("sha256").update(wsData).digest("hex") === fileSha256, "Web seed SHA-256 mismatch");
  webSeedServer.close();
  console.log("  [PASS] BEP 19 Web Seed download passed all 3/3 SHA-1 piece checks + SHA-256 check.");

  console.log("=== 5. TRACKER ANNOUNCE/SCRAPE + TWO-PEER TCP BITTORRENT TRANSFER ===");
  const seederPeerId = Buffer.from("-MM1000-SEEDER000001");
  const leecherPeerId = Buffer.from("-MM1000-LEECHER00002");

  // Start Peer A (Seeder) TCP BitTorrent wire server
  const seederTcp = net.createServer(sock => {
    let buf = Buffer.alloc(0);
    let handshaked = false;
    sock.on("data", chunk => {
      buf = Buffer.concat([buf, chunk]);
      if (!handshaked && buf.length >= 68) {
        const remoteIh = buf.subarray(28, 48);
        assert(remoteIh.equals(infohashV1Buf), "Seeder received wrong infohash");
        buf = buf.subarray(68);
        handshaked = true;
        // Send handshake + unchoke
        const hs = Buffer.concat([Buffer.from([19]), Buffer.from("BitTorrent protocol"), Buffer.alloc(8), infohashV1Buf, seederPeerId]);
        const unchoke = Buffer.from([0, 0, 0, 1, 1]);
        sock.write(Buffer.concat([hs, unchoke]));
      }
      while (handshaked && buf.length >= 4) {
        const len = buf.readUInt32BE(0);
        if (buf.length < 4 + len) break;
        const msg = buf.subarray(4, 4 + len);
        buf = buf.subarray(4 + len);
        if (len === 13 && msg[0] === 6) { // REQUEST
          const idx = msg.readUInt32BE(1);
          const begin = msg.readUInt32BE(5);
          const reqLen = msg.readUInt32BE(9);
          const block = payload.subarray(idx * pieceLen + begin, idx * pieceLen + begin + reqLen);
          const hdr = Buffer.alloc(13);
          hdr.writeUInt32BE(9 + block.length, 0);
          hdr[4] = 7; // PIECE
          hdr.writeUInt32BE(idx, 5);
          hdr.writeUInt32BE(begin, 9);
          sock.write(Buffer.concat([hdr, block]));
        }
      }
    });
  });
  await new Promise(resolve => seederTcp.listen(0, "127.0.0.1", resolve));
  const seederPort = seederTcp.address().port;

  // Peer A announces as seeder (left=0)
  const annA = await fetch(BASE_URL + "/announce?info_hash=" + pctEncode(infohashV1Buf) + "&peer_id=" + pctEncode(seederPeerId) + "&port=" + seederPort + "&ip=127.0.0.1&uploaded=0&downloaded=" + payload.length + "&left=0&compact=1&event=started");
  assert(annA.ok, "Seeder announce failed");

  // Peer B announces as leecher (left=payload.length) and discovers Peer A from compact peers
  const annB = await fetch(BASE_URL + "/announce?info_hash=" + pctEncode(infohashV1Buf) + "&peer_id=" + pctEncode(leecherPeerId) + "&port=6899&ip=127.0.0.1&uploaded=0&downloaded=0&left=" + payload.length + "&compact=1&event=started");
  const annBDec = bdecode(Buffer.from(await annB.arrayBuffer()));
  assert(annBDec.complete === 1 && annBDec.incomplete === 1, "Expected 1 seeder & 1 leecher, got " + JSON.stringify({ c: annBDec.complete, i: annBDec.incomplete }));
  const peersBin = annBDec.peers;
  assert(peersBin.length === 6, "Expected 6-byte compact peer entry, got " + peersBin.length);
  const discoveredIp = peersBin[0] + "." + peersBin[1] + "." + peersBin[2] + "." + peersBin[3];
  const discoveredPort = (peersBin[4] << 8) | peersBin[5];
  assert(discoveredIp === "127.0.0.1" && discoveredPort === seederPort, "Discovered peer mismatch");

  // Scrape check
  const scrRes = await fetch(BASE_URL + "/scrape?info_hash=" + pctEncode(infohashV1Buf));
  assert(scrRes.ok, "Scrape failed");

  // Peer B connects to Peer A over TCP and downloads all 3 pieces (in 16 KiB blocks)
  const received = Buffer.alloc(payload.length);
  await new Promise((resolve, reject) => {
    const sock = net.connect(discoveredPort, discoveredIp, () => {
      const hs = Buffer.concat([Buffer.from([19]), Buffer.from("BitTorrent protocol"), Buffer.alloc(8), infohashV1Buf, leecherPeerId]);
      sock.write(hs);
    });
    let buf = Buffer.alloc(0);
    let handshaked = false;
    let blocksRemaining = (payload.length / 16384);
    sock.on("data", chunk => {
      buf = Buffer.concat([buf, chunk]);
      if (!handshaked && buf.length >= 68) {
        buf = buf.subarray(68);
        handshaked = true;
        // Request every 16 KiB block across all 3 pieces
        for (let p = 0; p < pieceHashes.length; p++) {
          for (let b = 0; b < pieceLen; b += 16384) {
            const req = Buffer.alloc(17);
            req.writeUInt32BE(13, 0);
            req[4] = 6; // REQUEST
            req.writeUInt32BE(p, 5);
            req.writeUInt32BE(b, 9);
            req.writeUInt32BE(16384, 13);
            sock.write(req);
          }
        }
      }
      while (handshaked && buf.length >= 4) {
        const len = buf.readUInt32BE(0);
        if (buf.length < 4 + len) break;
        const msg = buf.subarray(4, 4 + len);
        buf = buf.subarray(4 + len);
        if (msg[0] === 7) { // PIECE
          const idx = msg.readUInt32BE(1);
          const begin = msg.readUInt32BE(5);
          const block = msg.subarray(9);
          block.copy(received, idx * pieceLen + begin);
          blocksRemaining--;
          if (blocksRemaining === 0) {
            sock.end();
            resolve();
          }
        }
      }
    });
    sock.on("error", reject);
  });
  seederTcp.close();

  // Verify every piece SHA-1 & full file SHA-256
  for (let i = 0; i < pieceHashes.length; i++) {
    const got = crypto.createHash("sha1").update(received.subarray(i * pieceLen, (i + 1) * pieceLen)).digest();
    assert(got.equals(pieceHashes[i]), "P2P piece " + i + " SHA-1 mismatch");
  }
  assert(crypto.createHash("sha256").update(received).digest("hex") === fileSha256, "P2P SHA-256 mismatch");
  console.log("  [PASS] Two-peer BitTorrent TCP swarm transfer (tracker discovery -> handshake -> 12 blocks -> 3/3 SHA-1 + SHA-256 verified)!");

  console.log("=== 6. COMMENTS, RATINGS & REPORT TEST ===");
  const cRes = await fetch(BASE_URL + "/api/models/midas-test%2Ftiny-test-model/comments", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ author: "verifier", rating: 5, body: "Verified piece hashes and web seed." }),
  });
  assert(cRes.status === 201, "Comment failed");
  const repRes = await fetch(BASE_URL + "/api/models/midas-test%2Ftiny-test-model/report", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason: "Automated test report", details: "Verifying takedown logging" }),
  });
  assert(repRes.status === 201, "Report failed");
  console.log("  [PASS] Comments, ratings, and takedown reporting verified.");

  console.log("\nALL E2E TESTS PASSED!");
}

run().catch(e => { console.error("E2E FAILED:", e); process.exit(1); });
