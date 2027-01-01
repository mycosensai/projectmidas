// Midas Mesh v1.1.0 Cloudflare Worker:
// - Mandatory local D1 user accounts + PBKDF2 passwords + HttpOnly session cookies + rate-limited login
// - Private-tracker per-user passkeys required on /announce, /scrape, /ws
// - Simplified upload (source URL + device file + ownership checkbox, license optional)
// - Swarm Security Audit (pickle, safetensors, GGUF, ONNX, Keras, ELF/PE/Mach-O, prompt injection)
import { TrackerSwarm } from "./tracker";
import { KNOWN_LICENSES, normalizeOptionalLicense, fetchHuggingFaceMetadata } from "./license";
import { buildHybridTorrent, parseTorrentInfo } from "./torrent";
import { bencode, bdecode } from "./bencode";
import { runSwarmSecurityAudit, type AuditFileInput } from "./audit";
import {
  hashPassword, verifyPassword, randomHex, createSession, getAuthUser, verifyPasskey,
  buildSessionCookie, parseCookieToken, checkLoginRateLimit, recordFailedLogin, clearFailedLogin,
  type AuthUser,
} from "./auth";
import { renderAppHtml } from "./ui";
import { handleAdmin, getSettings, getAdmin, findBlocked } from "./admin";

export { TrackerSwarm };

export interface Env {
  DB: D1Database;
  TORRENTS: R2Bucket;
  TRACKER: DurableObjectNamespace;
  APP_NAME: string;
  APP_VERSION: string;
  ADMIN_PASSWORD_HASH?: string;
}

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("Origin") || "*";
  return {
    "Access-Control-Allow-Origin": origin === "null" ? "*" : origin,
    "Access-Control-Allow-Credentials": origin !== "null" && origin !== "*" ? "true" : "false",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

function json(request: Request, data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(request), ...(extraHeaders || {}) },
  });
}

function getTrackerStub(env: Env): DurableObjectStub {
  return env.TRACKER.get(env.TRACKER.idFromName("global-swarm-v1"));
}

function userTrackers(origin: string, passkey: string): string[] {
  const wsOrigin = origin.replace(/^https:/, "wss:").replace(/^http:/, "ws:");
  return [
    origin + "/announce?passkey=" + passkey,
    wsOrigin + "/ws?passkey=" + passkey,
  ];
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9/._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
}

function bytesFromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function extractTrackerHashes(search: string): string[] {
  const result: string[] = [];
  for (const part of search.replace(/^\?/, "").split("&")) {
    if (!part.startsWith("info_hash=")) continue;
    const val = part.slice(10);
    if (/^[0-9a-fA-F]{40}$/.test(val)) { result.push(val.toLowerCase()); continue; }
    let hex = "";
    for (let i = 0; i < val.length; i++) {
      let c = val.charCodeAt(i) & 0xff;
      if (val[i] === "%" && i + 2 < val.length) { c = parseInt(val.slice(i + 1, i + 3), 16); i += 2; }
      else if (val[i] === "+") c = 32;
      hex += (Number.isFinite(c) ? c : 0).toString(16).padStart(2, "0");
    }
    result.push(hex);
  }
  return result;
}

async function publicationGuard(request: Request, env: Env, slug: string, files: { path: string; size: number; sha256?: string }[], user: AuthUser): Promise<Response | null> {
  const settings = await getSettings(env.DB);
  if (files.length > settings.max_upload_files) return json(request, { error: "Upload limit exceeded: maximum " + settings.max_upload_files + " files." }, 413);
  const size = files.reduce((n, f) => n + Number(f.size || 0), 0);
  if (!Number.isFinite(size) || files.some(f => !Number.isFinite(Number(f.size || 0)) || Number(f.size || 0) < 0) || size > settings.max_upload_bytes) {
    return json(request, { error: "Upload limit exceeded: maximum " + settings.max_upload_bytes + " bytes." }, 413);
  }
  const existing = await env.DB.prepare("SELECT uploaded_by_user_id, status FROM models WHERE slug = ?").bind(slug).first<any>();
  if (existing) {
    if (existing.status !== "active") return json(request, { error: "This model was removed or unpublished by an administrator." }, 403);
    if (Number(existing.uploaded_by_user_id) !== user.id && !(await getAdmin(request, env))) {
      return json(request, { error: "A model with this name already exists." }, 409);
    }
  }
  return null;
}

async function saveAuditSamples(env: Env, slug: string, inputs: AuditFileInput[]): Promise<void> {
  const samples = inputs.map(f => {
    if (!f.sampleBytes) return null;
    let out = "";
    for (let i = 0; i < f.sampleBytes.length; i += 8192) {
      out += String.fromCharCode(...f.sampleBytes.subarray(i, i + 8192));
    }
    return btoa(out);
  });
  await env.TORRENTS.put("audit-samples/" + slug + ".json", JSON.stringify(samples));
}

function inferParamCount(s: string): string {
  const m = s.match(/(\d+(?:\.\d+)?[bBmM])/);
  return m ? m[1].toUpperCase() : "Compact";
}

function injectPasskeyMagnet(magnet: string, origin: string, passkey: string): string {
  const tr = encodeURIComponent(origin + "/announce?passkey=" + passkey);
  if (magnet.includes("passkey=")) return magnet.replace(/passkey=[0-9a-f]{32}/gi, "passkey=" + passkey);
  return magnet + "&tr=" + tr;
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    // Public health check (no model data exposed)
    if (path === "/api/health") {
      return json(request, {
        ok: true,
        name: env.APP_NAME || "Midas Mesh",
        version: "1.2.0",
        authRequired: true,
        privateTracker: true,
        swarmAudit: true,
      });
    }

    // Auth endpoints (public)
    if (path.startsWith("/api/admin/")) return handleAdmin(request, env);

    const settings = await getSettings(env.DB);
    if (settings.maintenance_mode && (path.startsWith("/api/") || /^\/(announce|scrape|ws)(\/|$)/.test(path)) && path !== "/api/health") {
      if (!(await getAdmin(request, env))) {
        return json(request, { error: "Midas Mesh is under maintenance. Please try again later." }, 503);
      }
    }

    if (path === "/api/auth/signup" && request.method === "POST") {
      if (!settings.registration_open) return json(request, { error: "Registration is currently closed." }, 403);
      const body = await request.json().catch(() => null) as any;
      if (!body) return json(request, { error: "Invalid JSON" }, 400);
      const username = String(body.username || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
        return json(request, { error: "Username must be 3-32 characters (letters, numbers, _, ., -)." }, 400);
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json(request, { error: "Valid email address is required." }, 400);
      }
      if (password.length < 8) {
        return json(request, { error: "Password must be at least 8 characters." }, 400);
      }
      const existing = await env.DB.prepare("SELECT id FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(email) = LOWER(?)").bind(username, email).first();
      if (existing) return json(request, { error: "Username or email already exists." }, 409);

      const { hash, salt } = await hashPassword(password);
      const passkey = randomHex(16); // 32 hex chars
      const ins = await env.DB.prepare("INSERT INTO users (username, email, password_hash, password_salt, passkey) VALUES (?, ?, ?, ?, ?)")
        .bind(username, email, hash, salt, passkey).run();
      const userId = Number(ins.meta.last_row_id);
      const token = await createSession(env.DB, userId);
      return json(request, { ok: true, user: { id: userId, username, email, passkey }, token }, 201, {
        "Set-Cookie": buildSessionCookie(token, request.url),
      });
    }

    if (path === "/api/auth/login" && request.method === "POST") {
      const body = await request.json().catch(() => null) as any;
      if (!body) return json(request, { error: "Invalid JSON" }, 400);
      const identifier = String(body.username || body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "local";
      const rlKey = ip + ":" + identifier;
      const rl = await checkLoginRateLimit(env.DB, rlKey);
      if (!rl.allowed) {
        return json(request, { error: "Too many failed login attempts. Try again in " + rl.retryAfterSec + "s." }, 429);
      }
      const row = await env.DB.prepare("SELECT id, username, email, password_hash, password_salt, passkey, disabled FROM users WHERE LOWER(username) = ? OR LOWER(email) = ?")
        .bind(identifier, identifier).first<any>();
      if (!row || !(await verifyPassword(password, row.password_hash, row.password_salt))) {
        await recordFailedLogin(env.DB, rlKey);
        return json(request, { error: "Invalid username/email or password." }, 401);
      }
      if (row.disabled) return json(request, { error: "This account is disabled." }, 403);
      await clearFailedLogin(env.DB, rlKey);
      const token = await createSession(env.DB, Number(row.id));
      return json(request, {
        ok: true,
        user: { id: Number(row.id), username: row.username, email: row.email, passkey: row.passkey },
        token,
      }, 200, { "Set-Cookie": buildSessionCookie(token, request.url) });
    }

    if (path === "/api/auth/logout" && request.method === "POST") {
      const token = parseCookieToken(request);
      if (token) await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
      return json(request, { ok: true }, 200, { "Set-Cookie": buildSessionCookie("", request.url, true) });
    }

    if (path === "/api/auth/me" && request.method === "GET") {
      const user = await getAuthUser(env.DB, request);
      if (!user) return json(request, { error: "Authentication required" }, 401);
      return json(request, { ok: true, user });
    }

    // Private Tracker routes: REQUIRE valid per-user passkey
    const trackerMatch = path.match(/^\/(announce|scrape|ws)(?:\/([0-9a-fA-F]{32}))?$/);
    if (trackerMatch) {
      const route = "/" + trackerMatch[1];
      const passkey = trackerMatch[2] || url.searchParams.get("passkey") || "";
      const user = await verifyPasskey(env.DB, passkey);
      if (!user) {
        if (route === "/ws") return new Response("Unauthorized: valid passkey required", { status: 401 });
        return new Response(bencode({ "failure reason": "Unauthorized: valid account passkey required for tracker access" }), {
          status: 401, headers: { "Content-Type": "text/plain" },
        });
      }
      const fwdUrl = new URL(request.url);
      fwdUrl.pathname = route;
      if (route !== "/ws") {
        for (const h of extractTrackerHashes(fwdUrl.search)) {
          const blocked = await env.DB.prepare("SELECT reason FROM hash_blocklist WHERE hash_value = ?").bind(h).first();
          const m = await env.DB.prepare("SELECT status FROM models WHERE infohash_v1 = ? OR infohash_v2 = ?").bind(h, h).all<any>();
          const rows = m.results || [];
          if (blocked || (rows.length > 0 && !rows.some((r: any) => r.status === "active"))) {
            return new Response(bencode({ "failure reason": "Torrent unavailable or blocked" }), { status: 403, headers: { "Content-Type": "text/plain" } });
          }
        }
      }
      const headers = new Headers(request.headers);
      headers.set("X-Midas-User", String(user.id));
      headers.set("X-Midas-Interval", String(settings.announce_interval));
      return getTrackerStub(env).fetch(new Request(fwdUrl.toString(), { method: request.method, headers }));
    }

    // Serve Web App UI shell (login gate is rendered client-side until authenticated)
    if (request.method === "GET" && (path === "/" || path === "/index.html" || path.startsWith("/model/") || path === "/upload" || path === "/policy" || path === "/swarms")) {
      return new Response(renderAppHtml(url.origin), { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    // ALL /api/* model & stats endpoints REQUIRE an authenticated account
    if (path.startsWith("/api/")) {
      const user = await getAuthUser(env.DB, request);
      if (!user) {
        return json(request, { error: "Authentication required. Please sign in or create an account to access Midas Mesh." }, 401);
      }
      return handleAuthenticatedApi(request, env, url, path, user);
    }

    return json(request, { error: "Not found" }, 404);
  },
};

async function handleAuthenticatedApi(request: Request, env: Env, url: URL, path: string, user: AuthUser): Promise<Response> {
  if (path === "/api/licenses") {
    return json(request, { licenses: KNOWN_LICENSES });
  }

  if (path === "/api/stats") {
    const row = await env.DB.prepare(
      "SELECT COUNT(*) as totalModels, COALESCE(SUM(total_size_bytes),0) as totalBytes, COALESCE(SUM(seeders),0) as dbSeeders, COALESCE(SUM(leechers),0) as dbLeechers, COALESCE(SUM(downloads),0) as totalDownloads FROM models WHERE status = 'active'"
    ).first<any>();
    let liveSwarms: Record<string, { complete: number; incomplete: number; downloaded: number }> = {};
    try {
      const trRes = await getTrackerStub(env).fetch("https://tracker.internal/stats");
      if (trRes.ok) liveSwarms = ((await trRes.json()) as any).swarms || {};
    } catch {}
    let liveSeeders = 0, liveLeechers = 0;
    for (const s of Object.values(liveSwarms)) { liveSeeders += s.complete; liveLeechers += s.incomplete; }
    return json(request, {
      totalModels: Number(row?.totalModels || 0),
      totalBytes: Number(row?.totalBytes || 0),
      seeders: Math.max(Number(row?.dbSeeders || 0), liveSeeders),
      leechers: Math.max(Number(row?.dbLeechers || 0), liveLeechers),
      liveTrackerPeers: liveSeeders + liveLeechers,
      activeSwarms: Object.keys(liveSwarms).length,
      totalDownloads: Number(row?.totalDownloads || 0),
      trackerHttp: url.origin + "/announce?passkey=" + user.passkey,
      trackerWs: url.origin.replace(/^https:/, "wss:").replace(/^http:/, "ws:") + "/ws?passkey=" + user.passkey,
    });
  }

  if (path === "/api/models" && request.method === "GET") {
    const q = (url.searchParams.get("q") || "").trim();
    const arch = (url.searchParams.get("architecture") || "").trim();
    const task = (url.searchParams.get("task") || "").trim();
    const quant = (url.searchParams.get("quantization") || "").trim();
    const license = (url.searchParams.get("license") || "").trim();
    const sort = (url.searchParams.get("sort") || "seeders").toLowerCase();
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 100);
    const offset = Math.max(Number(url.searchParams.get("offset") || 0), 0);

    const where: string[] = ["status = 'active'"];
    const binds: unknown[] = [];
    if (q) {
      where.push("(name LIKE ? OR slug LIKE ? OR author LIKE ? OR description LIKE ? OR architecture LIKE ? OR task LIKE ? OR manifest_json LIKE ?)");
      const like = "%" + q + "%";
      binds.push(like, like, like, like, like, like, like);
    }
    if (arch) { where.push("LOWER(architecture) LIKE LOWER(?)"); binds.push("%" + arch + "%"); }
    if (task) { where.push("LOWER(task) = LOWER(?)"); binds.push(task); }
    if (quant) { where.push("LOWER(quantization) LIKE LOWER(?)"); binds.push("%" + quant + "%"); }
    if (license) { where.push("LOWER(license_spdx) LIKE LOWER(?)"); binds.push("%" + license + "%"); }

    const orderMap: Record<string, string> = {
      seeders: "seeders DESC, downloads DESC",
      leechers: "leechers DESC, seeders DESC",
      downloads: "downloads DESC, seeders DESC",
      newest: "created_at DESC, id DESC",
      size: "total_size_bytes ASC",
      size_desc: "total_size_bytes DESC",
      rating: "(CASE WHEN rating_count > 0 THEN CAST(rating_sum AS REAL)/rating_count ELSE 0 END) DESC, seeders DESC",
    };
    const sql = "SELECT id, slug, name, author, description, architecture, param_count, quantization, task, license, license_spdx, source_url, hf_repo, infohash_v1, infohash_v2, magnet_uri, total_size_bytes, piece_length, file_count, web_seeds_json, seeders, leechers, downloads, rating_sum, rating_count, audit_status, audit_summary, created_at FROM models WHERE " + where.join(" AND ") + " ORDER BY " + (orderMap[sort] || orderMap.seeders) + " LIMIT ? OFFSET ?";
    const { results } = await env.DB.prepare(sql).bind(...binds, limit, offset).all();

    let liveSwarms: Record<string, { complete: number; incomplete: number }> = {};
    try {
      const trRes = await getTrackerStub(env).fetch("https://tracker.internal/stats");
      if (trRes.ok) liveSwarms = ((await trRes.json()) as any).swarms || {};
    } catch {}

    const models = (results || []).map((m: any) => {
      const live = liveSwarms[String(m.infohash_v1 || "").toLowerCase()];
      return {
        ...m,
        magnet_uri: injectPasskeyMagnet(String(m.magnet_uri || ""), url.origin, user.passkey),
        web_seeds: JSON.parse(m.web_seeds_json || "[]"),
        seeders: Math.max(Number(m.seeders || 0), live ? live.complete : 0),
        leechers: Math.max(Number(m.leechers || 0), live ? live.incomplete : 0),
        avg_rating: m.rating_count > 0 ? Number((m.rating_sum / m.rating_count).toFixed(2)) : 0,
      };
    });
    return json(request, { models, count: models.length, limit, offset });
  }

  // Import public HF repo (license optional; distilled/abliterated allowed; runs Swarm Security Audit)
  if (path === "/api/models/import-hf" && request.method === "POST") {
    const body = await request.json().catch(() => null) as any;
    if (!body || !body.hf_repo) return json(request, { error: "hf_repo is required" }, 400);
    const hf = await fetchHuggingFaceMetadata(String(body.hf_repo));
    if (!hf.ok) return json(request, { error: hf.error }, 400);

    const auditFiles: AuditFileInput[] = hf.files.map(f => ({ path: f.path, size: f.size, sha256: f.sha256 }));
    const audit = runSwarmSecurityAudit(auditFiles);
    if (!audit.ok) return json(request, { error: audit.reason, rejectedBy: "swarm-security-audit" }, 403);

    for (const f of hf.files) {
      if (!f.sha256) continue;
      const blocked = await env.DB.prepare("SELECT reason FROM hash_blocklist WHERE hash_value = ?").bind(f.sha256.toLowerCase()).first<any>();
      if (blocked) return json(request, { error: "not allowed for security reasons: hash blocklist (" + blocked.reason + ")", rejectedBy: "hash-blocklist" }, 403);
    }

    const [author, repoName] = hf.repoId.split("/");
    const slug = slugify(body.slug || hf.repoId);
    const name = String(body.name || repoName);
    const webSeeds = ["https://huggingface.co/" + hf.repoId + "/resolve/main/"];
    const trackers = userTrackers(url.origin, user.passkey);
    const built = await buildHybridTorrent({
      name, files: hf.files, trackers, webSeeds, license: hf.licenseSpdx, sourceUrl: "https://huggingface.co/" + hf.repoId,
    });

    const hfGuard = await publicationGuard(request, env, slug, hf.files, user);
    if (hfGuard) return hfGuard;
    const hfBlocked = await findBlocked(env.DB, { infohash_v1: built.infohashV1, infohash_v2: built.infohashV2, manifest_json: JSON.stringify(hf.files) });
    if (hfBlocked) return json(request, { error: "not allowed for security reasons: hash blocklist (" + hfBlocked + ")", rejectedBy: "hash-blocklist" }, 403);
    await env.TORRENTS.put(slug + ".torrent", built.torrentBytes, { httpMetadata: { contentType: "application/x-bittorrent" } });
    await saveAuditSamples(env, slug, auditFiles);
    const quant = String(body.quantization || (hf.tags.includes("gguf") ? "GGUF" : hf.tags.includes("onnx") ? "ONNX" : "FP16"));
    const paramCount = String(body.param_count || inferParamCount(hf.repoId));
    const description = String(body.description || ("Public " + hf.architecture + " model mirrored from Hugging Face with BEP 19 web seeds."));

    await env.DB.prepare(
      "INSERT INTO models (slug, name, author, description, architecture, param_count, quantization, task, license, license_spdx, source_url, hf_repo, infohash_v1, infohash_v2, magnet_uri, total_size_bytes, piece_length, file_count, manifest_json, model_card, web_seeds_json, seeders, leechers, downloads, verified_license, piece_verified, status, audit_status, audit_summary, owner_attestation, uploaded_by_user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 1, 0, 'active', 'passed', ?, 1, ?) ON CONFLICT(slug) DO UPDATE SET infohash_v1=excluded.infohash_v1, infohash_v2=excluded.infohash_v2, magnet_uri=excluded.magnet_uri, total_size_bytes=excluded.total_size_bytes, file_count=excluded.file_count, manifest_json=excluded.manifest_json, web_seeds_json=excluded.web_seeds_json, updated_at=datetime('now')"
    ).bind(
      slug, name, author, description, hf.architecture, paramCount, quant, hf.task,
      hf.licenseLabel, hf.licenseSpdx, "https://huggingface.co/" + hf.repoId, hf.repoId,
      built.infohashV1, built.infohashV2, built.magnetUri,
      built.totalSize, built.pieceLength, hf.files.length,
      JSON.stringify(hf.files), "# " + name, JSON.stringify(webSeeds),
      "Swarm audit passed (" + audit.checkedFiles + " files scanned)", user.id
    ).run();

    return json(request, {
      ok: true, slug, name, license_spdx: hf.licenseSpdx, infohash_v1: built.infohashV1, infohash_v2: built.infohashV2,
      magnet_uri: built.magnetUri, torrent_url: url.origin + "/api/models/" + encodeURIComponent(slug) + "/torrent",
      file_count: hf.files.length, total_size_bytes: built.totalSize,
    }, 201);
  }

  // Simplified Upload: Source URL + device model file(s) + ownership checkbox (license optional!)
  if (path === "/api/models" && request.method === "POST") {
    const body = await request.json().catch(() => null) as any;
    if (!body) return json(request, { error: "Invalid JSON body" }, 400);

    // Require ownership/sharing attestation checkbox
    if (body.owner_attestation !== true) {
      return json(request, { error: "You must confirm that you own this model or have the right to share it." }, 400);
    }

    const sourceUrl = String(body.source_url || "").trim();
    if (!sourceUrl || !/^https?:\/\//i.test(sourceUrl)) {
      return json(request, { error: "A valid public source URL (Hugging Face or AI file server) is required." }, 400);
    }

    // Optional license (auto-filled from HF source URL if available, else Community)
    let rawLicense = String(body.license || "").trim();
    let hfRepo = String(body.hf_repo || "").trim();
    if (!hfRepo && /huggingface\.co\//i.test(sourceUrl)) {
      const m = sourceUrl.match(/huggingface\.co\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/i);
      if (m) hfRepo = m[1];
    }
    if (!rawLicense && hfRepo && !body.skip_hf_fetch) {
      const hfMeta = await fetchHuggingFaceMetadata(hfRepo).catch(() => null);
      if (hfMeta && hfMeta.ok) rawLicense = hfMeta.licenseSpdx;
    }
    const lic = normalizeOptionalLicense(rawLicense);

    // Build audit file inputs (including sampleBytes for deep inspection)
    const rawFiles: any[] = Array.isArray(body.files) ? body.files : [];
    let torrentBytes: Uint8Array | null = null;
    let infohashV1 = String(body.infohash_v1 || "").toLowerCase();
    let infohashV2 = String(body.infohash_v2 || "").toLowerCase();
    let pieceLength = Number(body.piece_length || 262144);
    let totalSize = Number(body.total_size_bytes || 0);
    let webSeeds: string[] = Array.isArray(body.web_seeds) && body.web_seeds.length ? body.web_seeds : [sourceUrl];
    let pieceVerified = body.piece_verified ? 1 : 0;

    const files: { path: string; size: number; sha256: string }[] = [];
    const auditInputs: AuditFileInput[] = [];
    for (const rf of rawFiles) {
      const sampleBytes = rf.sample_base64 ? bytesFromBase64(String(rf.sample_base64)) : undefined;
      const entry = { path: String(rf.path || ""), size: Number(rf.size || (sampleBytes?.length || 0)), sha256: String(rf.sha256 || "") };
      files.push(entry);
      auditInputs.push({ ...entry, sampleBytes });
    }

    if (body.torrent_base64) {
      torrentBytes = bytesFromBase64(String(body.torrent_base64));
      const parsed = await parseTorrentInfo(torrentBytes);
      infohashV1 = parsed.infohashV1;
      infohashV2 = parsed.infohashV2;
      pieceLength = parsed.pieceLength;
      totalSize = parsed.totalSize;
      if (!files.length) {
        for (const pf of parsed.files) {
          files.push({ path: pf.path, size: pf.size, sha256: "" });
          auditInputs.push({ path: pf.path, size: pf.size });
        }
      }
      if (parsed.webSeeds.length) webSeeds = parsed.webSeeds;
      pieceVerified = 1;
    }

    // Run Swarm Security Audit (server re-check)
    const audit = runSwarmSecurityAudit(auditInputs);
    if (!audit.ok) {
      return json(request, { error: audit.reason, rejectedBy: "swarm-security-audit", findings: audit.findings }, 403);
    }

    const derivedName = String(body.name || (files[0]?.path?.replace(/\.[^.]+$/, "") || "model")).trim();
    const author = String(body.author || user.username).trim();
    const slug = slugify(body.slug || (author + "/" + derivedName));
    const trackers = userTrackers(url.origin, user.passkey);

    if (!torrentBytes) {
      const built = await buildHybridTorrent({
        name: derivedName, files, trackers, webSeeds, license: lic.spdx, sourceUrl,
      });
      torrentBytes = built.torrentBytes;
      infohashV1 = built.infohashV1;
      infohashV2 = built.infohashV2;
      pieceLength = built.pieceLength;
      totalSize = built.totalSize;
    }

    const guard = await publicationGuard(request, env, slug, files, user);
    if (guard) return guard;
    if (body.torrent_base64 && torrentBytes) {
      const actual = await parseTorrentInfo(torrentBytes);
      const actualAudit = runSwarmSecurityAudit(actual.files);
      if (!actualAudit.ok) return json(request, { error: actualAudit.reason, rejectedBy: "swarm-security-audit", findings: actualAudit.findings }, 403);
      if (actual.files.length !== files.length || actual.files.some((f, i) => f.path !== files[i].path || f.size !== files[i].size)) {
        return json(request, { error: "not allowed for security reasons: torrent files do not match the submitted manifest", rejectedBy: "swarm-security-audit" }, 403);
      }
    }

    // Hash blocklist check
    const hashesToCheck = [infohashV1, infohashV2, ...files.map(f => (f.sha256 || "").toLowerCase())].filter(Boolean);
    for (const h of hashesToCheck) {
      const blocked = await env.DB.prepare("SELECT reason FROM hash_blocklist WHERE hash_value = ?").bind(h).first<any>();
      if (blocked) return json(request, { error: "not allowed for security reasons: hash blocklist (" + blocked.reason + ")", rejectedBy: "hash-blocklist" }, 403);
    }

    const magnetUri = String(body.magnet_uri || ("magnet:?xt=urn:btih:" + infohashV1 + (infohashV2 ? "&xt=urn:btmh:1220" + infohashV2 : "") + "&dn=" + encodeURIComponent(derivedName) + trackers.map(t => "&tr=" + encodeURIComponent(t)).join("") + webSeeds.map(w => "&ws=" + encodeURIComponent(w)).join("")));
    await env.TORRENTS.put(slug + ".torrent", torrentBytes, { httpMetadata: { contentType: "application/x-bittorrent" } });
    await saveAuditSamples(env, slug, auditInputs);

    const quant = String(body.quantization || (files.some(f => f.path.endsWith(".gguf")) ? "GGUF" : files.some(f => f.path.endsWith(".onnx")) ? "ONNX" : "FP16"));
    const auditSummary = "Swarm audit passed (" + audit.checkedFiles + " file(s) verified)";

    await env.DB.prepare(
      "INSERT INTO models (slug, name, author, description, architecture, param_count, quantization, task, license, license_spdx, source_url, hf_repo, infohash_v1, infohash_v2, magnet_uri, total_size_bytes, piece_length, file_count, manifest_json, model_card, web_seeds_json, seeders, leechers, downloads, verified_license, piece_verified, status, audit_status, audit_summary, owner_attestation, uploaded_by_user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, 1, ?, 'active', 'passed', ?, 1, ?) ON CONFLICT(slug) DO UPDATE SET name=excluded.name, description=excluded.description, infohash_v1=excluded.infohash_v1, infohash_v2=excluded.infohash_v2, magnet_uri=excluded.magnet_uri, total_size_bytes=excluded.total_size_bytes, piece_length=excluded.piece_length, file_count=excluded.file_count, manifest_json=excluded.manifest_json, web_seeds_json=excluded.web_seeds_json, audit_status='passed', audit_summary=excluded.audit_summary, updated_at=datetime('now')"
    ).bind(
      slug, derivedName, author, String(body.description || ("Community-seeded model from " + sourceUrl)),
      String(body.architecture || "Transformer"), String(body.param_count || inferParamCount(derivedName)),
      quant, String(body.task || "text-generation"), lic.label, lic.spdx, sourceUrl, hfRepo,
      infohashV1, infohashV2, magnetUri, totalSize, pieceLength, files.length,
      JSON.stringify(files), String(body.model_card || ""), JSON.stringify(webSeeds),
      pieceVerified, auditSummary, user.id
    ).run();

    return json(request, {
      ok: true, slug, name: derivedName, license_spdx: lic.spdx, audit_status: "passed", audit_summary: auditSummary,
      infohash_v1: infohashV1, infohash_v2: infohashV2, magnet_uri: magnetUri,
      torrent_url: url.origin + "/api/models/" + encodeURIComponent(slug) + "/torrent",
    }, 201);
  }

  const modelMatch = path.match(/^\/api\/models\/(.+?)(?:\/(torrent|comments|report|download))?$/);
  if (modelMatch) {
    const slug = decodeURIComponent(modelMatch[1]);
    const sub = modelMatch[2] || "";
    const model = await env.DB.prepare("SELECT * FROM models WHERE slug = ? AND status = 'active'").bind(slug).first<any>();
    if (!model || await findBlocked(env.DB, model)) return json(request, { error: "Model not found" }, 404);

    if (sub === "torrent" && request.method === "GET") {
      const obj = await env.TORRENTS.get(slug + ".torrent");
      if (!obj) return json(request, { error: "Torrent file not found" }, 404);
      const rawBytes = new Uint8Array(await obj.arrayBuffer());
      // Personalize announce URL with the authenticated user passkey
      let outBytes = rawBytes;
      try {
        const root = bdecode(rawBytes) as Record<string, any>;
        const tr = userTrackers(url.origin, user.passkey);
        root.announce = tr[0];
        root["announce-list"] = tr.map(t => [t]);
        outBytes = bencode(root);
      } catch {}
      const filename = slug.replace(/[^a-zA-Z0-9._-]+/g, "_") + ".torrent";
      return new Response(outBytes, {
        headers: { "Content-Type": "application/x-bittorrent", "Content-Disposition": "attachment; filename=\"" + filename + "\"", ...corsHeaders(request) },
      });
    }

    if (sub === "download" && request.method === "POST") {
      await env.DB.prepare("UPDATE models SET downloads = downloads + 1 WHERE id = ?").bind(model.id).run();
      return json(request, { ok: true, downloads: Number(model.downloads || 0) + 1 });
    }

    if (sub === "comments" && request.method === "POST") {
      const body = await request.json().catch(() => null) as any;
      if (!body || !String(body.body || "").trim()) return json(request, { error: "Comment body is required" }, 400);
      const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));
      const author = String(body.author || user.username).trim().slice(0, 64) || user.username;
      const text = String(body.body).trim().slice(0, 2000);
      await env.DB.prepare("INSERT INTO comments (model_id, author, body, rating) VALUES (?, ?, ?, ?)").bind(model.id, author, text, rating).run();
      await env.DB.prepare("UPDATE models SET rating_sum = rating_sum + ?, rating_count = rating_count + 1 WHERE id = ?").bind(rating, model.id).run();
      return json(request, { ok: true, author, body: text, rating }, 201);
    }

    if (sub === "report" && request.method === "POST") {
      const body = await request.json().catch(() => null) as any;
      if (!body || !String(body.reason || "").trim()) return json(request, { error: "Report reason is required" }, 400);
      await env.DB.prepare("INSERT INTO reports (model_id, reason, details, reporter) VALUES (?, ?, ?, ?)")
        .bind(model.id, String(body.reason).trim().slice(0, 120), String(body.details || "").trim().slice(0, 2000), user.username).run();
      return json(request, { ok: true, message: "Takedown/security report logged for review." }, 201);
    }

    if (!sub && request.method === "GET") {
      const { results: comments } = await env.DB.prepare("SELECT id, author, body, rating, created_at FROM comments WHERE model_id = ? ORDER BY created_at DESC LIMIT 50").bind(model.id).all();
      let live = { complete: 0, incomplete: 0, downloaded: 0 };
      try {
        const trRes = await getTrackerStub(env).fetch("https://tracker.internal/stats");
        if (trRes.ok) {
          const data = await trRes.json() as any;
          if (data.swarms && data.swarms[model.infohash_v1]) live = data.swarms[model.infohash_v1];
        }
      } catch {}
      return json(request, {
        ...model,
        magnet_uri: injectPasskeyMagnet(String(model.magnet_uri || ""), url.origin, user.passkey),
        files: JSON.parse(model.manifest_json || "[]"),
        web_seeds: JSON.parse(model.web_seeds_json || "[]"),
        seeders: Math.max(Number(model.seeders || 0), live.complete),
        leechers: Math.max(Number(model.leechers || 0), live.incomplete),
        avg_rating: model.rating_count > 0 ? Number((model.rating_sum / model.rating_count).toFixed(2)) : 0,
        torrent_url: url.origin + "/api/models/" + encodeURIComponent(model.slug) + "/torrent",
        comments: comments || [],
      });
    }
  }

  return json(request, { error: "Not found" }, 404);
}