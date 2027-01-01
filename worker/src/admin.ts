import { getAuthUser, hashPassword, randomHex } from "./auth";
import { deriveAdmin, hex, unhex } from "./kdf";
import { runSwarmSecurityAudit } from "./audit";
import { parseTorrentInfo } from "./torrent";
import { normalizeOptionalLicense } from "./license";

const SESSION_MS = 30 * 60 * 1000;
const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;

export const DEFAULT_SETTINGS = {
  registration_open: true,
  max_upload_bytes: 100 * 1024 * 1024 * 1024,
  max_upload_files: 200,
  announce_interval: 120,
  maintenance_mode: false,
};
export type SiteSettings = typeof DEFAULT_SETTINGS;

export async function getSettings(db: D1Database): Promise<SiteSettings> {
  const { results } = await db.prepare("SELECT key, value FROM site_settings").all<any>();
  const s: any = { ...DEFAULT_SETTINGS };
  for (const r of results || []) {
    if (Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, r.key)) {
      try { s[r.key] = JSON.parse(r.value); } catch {}
    }
  }
  return s;
}

function clientIp(req: Request): string {
  return req.headers.get("CF-Connecting-IP") || "local";
}

export async function sha256hex(s: string): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
}

export async function logAdmin(db: D1Database, req: Request, actor: string, action: string, target = "", details: unknown = ""): Promise<void> {
  const d = typeof details === "string" ? details : JSON.stringify(details);
  await db.prepare("INSERT INTO admin_audit_log (actor, action, target, details, ip) VALUES (?, ?, ?, ?, ?)")
    .bind(actor, action, target.slice(0, 300), d.slice(0, 2000), clientIp(req)).run();
}

export function adminCors(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin");
  const h: Record<string, string> = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Vary": "Origin" };
  if (origin && origin === new URL(req.url).origin) {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Credentials"] = "true";
    h["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type, Authorization, X-Midas-Admin-Token";
  }
  return h;
}

function out(req: Request, data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status, headers: { "Content-Type": "application/json; charset=utf-8", ...adminCors(req), ...extra },
  });
}

function cookie(token: string): string {
  return "midas_admin=" + token + "; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=" + (token ? SESSION_MS / 1000 : 0);
}

function adminTokens(req: Request): { token: string; cookie: boolean }[] {
  const list: { token: string; cookie: boolean }[] = [];
  const custom = req.headers.get("X-Midas-Admin-Token");
  if (custom) list.push({ token: custom.trim(), cookie: false });
  const auth = req.headers.get("Authorization") || "";
  if (auth.startsWith("Bearer ")) list.push({ token: auth.slice(7).trim(), cookie: false });
  for (const part of (req.headers.get("Cookie") || "").split(";")) {
    const p = part.trim();
    if (p.startsWith("midas_admin=")) list.push({ token: p.slice("midas_admin=".length), cookie: true });
  }
  return list.filter(x => /^[0-9a-f]{64}$/.test(x.token));
}

export async function getAdmin(req: Request, env: any): Promise<{ actor: string; master: boolean; cookie: boolean; tokenHash?: string } | null> {
  for (const t of adminTokens(req)) {
    const th = await sha256hex(t.token);
    const row = await env.DB.prepare("SELECT expires_at FROM admin_sessions WHERE token_hash = ?").bind(th).first() as any;
    if (row && Number(row.expires_at) > Date.now()) return { actor: "master", master: true, cookie: t.cookie, tokenHash: th };
  }
  const user = await getAuthUser(env.DB, req);
  if (user) {
    const row = await env.DB.prepare("SELECT role, disabled FROM users WHERE id = ?").bind(user.id).first() as any;
    if (row && row.role === "admin" && !row.disabled) {
      return { actor: "user:" + user.username, master: false, cookie: !req.headers.get("Authorization") };
    }
  }
  return null;
}

async function reserveAttempt(db: D1Database, key: string, max: number): Promise<boolean> {
  const now = Date.now();
  await db.prepare("INSERT OR IGNORE INTO admin_login_limits (key, attempts, window_start, locked_until) VALUES (?, 0, ?, 0)").bind(key, now).run();
  await db.prepare("UPDATE admin_login_limits SET attempts = 0, window_start = ?, locked_until = 0 WHERE key = ? AND ((locked_until > 0 AND locked_until <= ?) OR (locked_until = 0 AND window_start < ?))")
    .bind(now, key, now, now - WINDOW_MS).run();
  const row = await db.prepare("UPDATE admin_login_limits SET attempts = attempts + 1 WHERE key = ? AND locked_until = 0 AND attempts < ? RETURNING attempts")
    .bind(key, max).first() as any;
  return !!row;
}

async function lockIfNeeded(db: D1Database, key: string, max: number): Promise<boolean> {
  const row = await db.prepare("UPDATE admin_login_limits SET locked_until = ? WHERE key = ? AND attempts >= ? AND locked_until = 0 RETURNING locked_until")
    .bind(Date.now() + LOCK_MS, key, max).first() as any;
  if (row) return true;
  const cur = await db.prepare("SELECT locked_until FROM admin_login_limits WHERE key = ?").bind(key).first() as any;
  return !!cur && Number(cur.locked_until) > Date.now();
}

export function tracker(env: any): DurableObjectStub {
  return env.TRACKER.get(env.TRACKER.idFromName("global-swarm-v1"));
}

export async function trackerCall(env: any, path: string, body?: unknown): Promise<any> {
  const r = await tracker(env).fetch("https://tracker.internal" + path, body === undefined ? undefined : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error("Tracker operation failed");
  return r.json();
}

function decode64(s: string): Uint8Array {
  const bin = atob(s);
  const b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return b;
}

export async function findBlocked(db: D1Database, model: any): Promise<string | null> {
  let files: any[] = [];
  try { files = JSON.parse(model.manifest_json || "[]"); } catch {}
  const hashes = [model.infohash_v1, model.infohash_v2, ...files.map(f => f.sha256)]
    .filter(Boolean).map((h: string) => String(h).toLowerCase());
  for (let i = 0; i < hashes.length; i += 80) {
    const part = hashes.slice(i, i + 80);
    const row = await db.prepare("SELECT reason FROM hash_blocklist WHERE hash_value IN (" + part.map(() => "?").join(",") + ")").bind(...part).first() as any;
    if (row) return String(row.reason);
  }
  return null;
}

async function auditModel(env: any, model: any): Promise<{ ok: boolean; reason?: string; checkedFiles: number }> {
  let files: any[] = JSON.parse(model.manifest_json || "[]");
  let samples: (string | null)[] = [];
  const saved = await env.TORRENTS.get("audit-samples/" + model.slug + ".json");
  if (saved) samples = JSON.parse(await saved.text());
  const result = runSwarmSecurityAudit(files.map((f, i) => ({
    path: String(f.path || ""), size: Number(f.size || 0), sha256: String(f.sha256 || ""),
    sampleBytes: samples[i] ? decode64(samples[i]!) : undefined,
  })));
  let reason = result.ok ? undefined : result.reason;
  const blocked = await findBlocked(env.DB, model);
  if (!reason && blocked) reason = "not allowed for security reasons: hash blocklist (" + blocked + ")";
  const torrent = await env.TORRENTS.get(model.slug + ".torrent");
  if (!reason) {
    if (!torrent) reason = "not allowed for security reasons: torrent file missing";
    else {
      try {
        const p = await parseTorrentInfo(new Uint8Array(await torrent.arrayBuffer()));
        const tr = runSwarmSecurityAudit(p.files);
        if (!tr.ok) reason = tr.reason;
        else if (p.infohashV1 !== model.infohash_v1) reason = "not allowed for security reasons: torrent infohash mismatch";
      } catch { reason = "not allowed for security reasons: invalid torrent"; }
    }
  }
  return { ok: !reason, reason, checkedFiles: result.checkedFiles };
}

export async function handleAdmin(req: Request, env: any): Promise<Response> {
  try {
    return await routeAdmin(req, env);
  } catch (e) {
    console.error("Admin request failed", e instanceof Error ? e.name : "unknown");
    return out(req, { error: "Admin request failed" }, 500);
  }
}

async function routeAdmin(req: Request, env: any): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname;
  const db: D1Database = env.DB;

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: adminCors(req) });

  if (path === "/api/admin/login" && req.method === "POST") {
    const origin = req.headers.get("Origin");
    if (origin && origin !== "null" && origin !== url.origin) return out(req, { error: "Cross-origin request denied" }, 403);
    if (!env.ADMIN_PASSWORD_HASH) return out(req, { error: "Admin access is not configured" }, 503);
    const ipKey = "ip:" + clientIp(req);
    const limits: [string, number][] = [[ipKey, 5], ["global", 30]];
    for (const [k, max] of limits) {
      if (!(await reserveAttempt(db, k, max))) {
        await logAdmin(db, req, "anonymous", "admin.login.locked");
        return out(req, { error: "Too many admin login attempts. Try again later." }, 429, { "Retry-After": String(LOCK_MS / 1000) });
      }
    }
    const body = await req.json().catch(() => null) as any;
    const password = body && typeof body.password === "string" ? body.password : "";
    const parts = String(env.ADMIN_PASSWORD_HASH).trim().split("$");
    const iterations = Number(parts[1]);
    if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256" || !Number.isInteger(iterations) || iterations < 210000 || iterations > 2000000 ||
        !/^[0-9a-f]{32,}$/.test(parts[2]) || !/^[0-9a-f]{64}$/.test(parts[3])) {
      return out(req, { error: "Admin access is not configured correctly" }, 503);
    }
    let valid = false;
    if (password.length > 0 && password.length <= 1024) {
      const derived = await deriveAdmin(password, unhex(parts[2]), iterations);
      const expected = unhex(parts[3]);
      let diff = derived.length ^ expected.length;
      for (let i = 0; i < expected.length; i++) diff |= (derived[i] || 0) ^ expected[i];
      valid = diff === 0;
    }
    if (!valid) {
      let locked = false;
      for (const [k, max] of limits) locked = (await lockIfNeeded(db, k, max)) || locked;
      await logAdmin(db, req, "anonymous", locked ? "admin.login.failed_lockout" : "admin.login.failed");
      if (locked) return out(req, { error: "Too many admin login attempts. Try again later." }, 429, { "Retry-After": String(LOCK_MS / 1000) });
      return out(req, { error: "Invalid admin password" }, 401);
    }
    await db.prepare("DELETE FROM admin_login_limits WHERE key IN (?, 'global')").bind(ipKey).run();
    await db.prepare("DELETE FROM admin_sessions WHERE expires_at <= ?").bind(Date.now()).run();
    const token = randomHex(32);
    const expiresAt = Date.now() + SESSION_MS;
    await db.prepare("INSERT INTO admin_sessions (token_hash, expires_at) VALUES (?, ?)").bind(await sha256hex(token), expiresAt).run();
    await logAdmin(db, req, "master", "admin.login");
    return out(req, { ok: true, token, expires_at: expiresAt }, 200, { "Set-Cookie": cookie(token) });
  }

  const admin = await getAdmin(req, env);
  if (!admin) return out(req, { error: "Admin access required" }, 403);

  if (req.method !== "GET") {
    const origin = req.headers.get("Origin");
    if (origin && origin !== url.origin && (admin.cookie || origin !== "null")) {
      return out(req, { error: "Cross-origin request denied" }, 403);
    }
  }

  const log = (action: string, target = "", details: unknown = "") => logAdmin(db, req, admin.actor, action, target, details);

  if (req.method === "GET") {
    if (path === "/api/admin/me") return out(req, { ok: true, actor: admin.actor, master: admin.master });
    if (path === "/api/admin/dashboard") {
      const count = async (sql: string) => Number(((await db.prepare(sql).first()) as any)?.n || 0);
      const tr = await trackerCall(env, "/admin/peers");
      let peers = 0;
      for (const s of tr.torrents || []) peers += s.peers.length;
      return out(req, {
        users: await count("SELECT COUNT(*) n FROM users"),
        disabled_users: await count("SELECT COUNT(*) n FROM users WHERE disabled = 1"),
        models: await count("SELECT COUNT(*) n FROM models WHERE status = 'active'"),
        hidden_models: await count("SELECT COUNT(*) n FROM models WHERE status != 'active'"),
        downloads: await count("SELECT COALESCE(SUM(downloads),0) n FROM models"),
        bytes: await count("SELECT COALESCE(SUM(total_size_bytes),0) n FROM models WHERE status = 'active'"),
        open_reports: await count("SELECT COUNT(*) n FROM reports WHERE status = 'open'"),
        blocked_hashes: await count("SELECT COUNT(*) n FROM hash_blocklist"),
        active_peers: peers,
        active_swarms: (tr.torrents || []).filter((s: any) => s.peers.length > 0).length,
      });
    }
    if (path === "/api/admin/users") {
      const q = "%" + (url.searchParams.get("q") || "").trim() + "%";
      const { results } = await db.prepare("SELECT id, username, email, role, disabled, passkey_banned, created_at FROM users WHERE username LIKE ? OR email LIKE ? ORDER BY id DESC LIMIT 500").bind(q, q).all();
      return out(req, { users: results });
    }
    if (path === "/api/admin/models") {
      const q = "%" + (url.searchParams.get("q") || "").trim() + "%";
      const { results } = await db.prepare("SELECT id, slug, name, author, description, architecture, param_count, quantization, task, license, license_spdx, source_url, infohash_v1, infohash_v2, total_size_bytes, status, audit_status, audit_summary, created_at FROM models WHERE name LIKE ? OR slug LIKE ? OR author LIKE ? ORDER BY id DESC LIMIT 500").bind(q, q, q).all();
      return out(req, { models: results });
    }
    if (path === "/api/admin/reports") {
      const { results } = await db.prepare("SELECT r.*, m.slug, m.name, m.status AS model_status FROM reports r LEFT JOIN models m ON m.id = r.model_id ORDER BY CASE WHEN r.status = 'open' THEN 0 ELSE 1 END, r.id DESC LIMIT 500").all();
      return out(req, { reports: results });
    }
    if (path === "/api/admin/blocklist") {
      const { results } = await db.prepare("SELECT * FROM hash_blocklist ORDER BY id DESC LIMIT 500").all();
      return out(req, { blocklist: results });
    }
    if (path === "/api/admin/tracker") {
      const tr = await trackerCall(env, "/admin/peers");
      const { results: users } = await db.prepare("SELECT id, username, disabled, passkey_banned FROM users ORDER BY id DESC LIMIT 500").all<any>();
      const { results: models } = await db.prepare("SELECT id, name, slug, infohash_v1 FROM models").all<any>();
      const un = new Map((users || []).map((u: any) => [Number(u.id), u.username]));
      const mn = new Map((models || []).map((m: any) => [String(m.infohash_v1), m.name]));
      return out(req, {
        torrents: (tr.torrents || []).map((t: any) => ({
          ...t, name: mn.get(t.infohash) || "",
          peers: t.peers.map((p: any) => ({ ...p, username: un.get(Number(p.userId)) || "" })),
        })),
        users,
      });
    }
    if (path === "/api/admin/settings") return out(req, { settings: await getSettings(db) });
    if (path === "/api/admin/audit-log") {
      const { results } = await db.prepare("SELECT * FROM admin_audit_log ORDER BY id DESC LIMIT 500").all();
      return out(req, { entries: results });
    }
    return out(req, { error: "Not found" }, 404);
  }

  if (req.method !== "POST") return out(req, { error: "Method not allowed" }, 405);
  const body = await req.json().catch(() => ({})) as any || {};

  if (path === "/api/admin/logout") {
    if (admin.tokenHash) await db.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(admin.tokenHash).run();
    await log("admin.logout");
    return out(req, { ok: true }, 200, { "Set-Cookie": cookie("") });
  }

  if (path === "/api/admin/users") {
    const id = Number(body.id);
    const action = String(body.action || "");
    const u = await db.prepare("SELECT id, username, email, role FROM users WHERE id = ?").bind(id).first() as any;
    if (!u) return out(req, { error: "User not found" }, 404);
    if (!admin.master && (u.role === "admin" || action === "promote" || action === "demote")) {
      return out(req, { error: "Only the master admin can change administrator accounts" }, 403);
    }
    const target = "user:" + u.id + ":" + u.username;
    const revoke = async (cooldown = 0) => {
      await trackerCall(env, "/admin/kick", { userId: u.id, cooldownMs: cooldown });
    };
    let extra: Record<string, unknown> = {};
    switch (action) {
      case "disable":
        await db.batch([
          db.prepare("UPDATE users SET disabled = 1 WHERE id = ?").bind(id),
          db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id),
        ]);
        await revoke();
        break;
      case "enable":
        await db.prepare("UPDATE users SET disabled = 0 WHERE id = ?").bind(id).run();
        break;
      case "promote":
        await db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").bind(id).run();
        break;
      case "demote":
        await db.prepare("UPDATE users SET role = 'user' WHERE id = ?").bind(id).run();
        break;
      case "reset": {
        const temp = randomHex(12);
        const hp = await hashPassword(temp);
        await db.batch([
          db.prepare("UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?").bind(hp.hash, hp.salt, id),
          db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id),
        ]);
        const uname = String(u.username).toLowerCase(), email = String(u.email).toLowerCase();
        const { results: attempts } = await db.prepare("SELECT key FROM login_attempts").all<any>();
        for (const a of attempts || []) {
          const k = String(a.key);
          if (k.endsWith(":" + uname) || k.endsWith(":" + email)) await db.prepare("DELETE FROM login_attempts WHERE key = ?").bind(k).run();
        }
        extra = { temporary_password: temp };
        break;
      }
      case "delete":
        await revoke();
        await db.batch([
          db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id),
          db.prepare("UPDATE models SET uploaded_by_user_id = NULL WHERE uploaded_by_user_id = ?").bind(id),
          db.prepare("DELETE FROM users WHERE id = ?").bind(id),
        ]);
        break;
      default:
        return out(req, { error: "Unknown user action" }, 400);
    }
    await log("user." + action, target);
    return out(req, { ok: true, ...extra });
  }

  async function blockHash(type: string, hash: string, reason: string): Promise<number[] | null> {
    hash = hash.trim().toLowerCase();
    const validLen = type === "infohash_v1" ? /^[0-9a-f]{40}$/.test(hash) :
      (type === "infohash_v2" || type === "sha256") && /^[0-9a-f]{64}$/.test(hash);
    if (!validLen) return null;
    await db.prepare("INSERT INTO hash_blocklist (hash_type, hash_value, reason) VALUES (?, ?, ?) ON CONFLICT(hash_value) DO UPDATE SET reason = excluded.reason")
      .bind(type, hash, reason).run();
    const { results } = await db.prepare("SELECT id, infohash_v1, infohash_v2, manifest_json FROM models").all<any>();
    const affected: number[] = [];
    for (const m of results || []) {
      let files: any[] = [];
      try { files = JSON.parse(m.manifest_json || "[]"); } catch {}
      const hs = [m.infohash_v1, m.infohash_v2, ...files.map(f => f.sha256)].filter(Boolean).map(x => String(x).toLowerCase());
      if (hs.includes(hash)) {
        affected.push(Number(m.id));
        await db.prepare("UPDATE models SET status = 'blocked', updated_at = datetime('now') WHERE id = ?").bind(m.id).run();
        await trackerCall(env, "/admin/remove-torrent", { infohash: m.infohash_v1 });
      }
    }
    return affected;
  }

  async function takedown(model: any, reason: string): Promise<void> {
    await blockHash("infohash_v1", model.infohash_v1, reason);
    if (/^[0-9a-f]{64}$/.test(model.infohash_v2 || "")) await blockHash("infohash_v2", model.infohash_v2, reason);
    let files: any[] = [];
    try { files = JSON.parse(model.manifest_json || "[]"); } catch {}
    for (const f of files) {
      const h = String(f.sha256 || "").toLowerCase();
      if (/^[0-9a-f]{64}$/.test(h)) await db.prepare("INSERT OR IGNORE INTO hash_blocklist (hash_type, hash_value, reason) VALUES ('sha256', ?, ?)").bind(h, reason).run();
    }
    await db.prepare("UPDATE models SET status = 'removed', updated_at = datetime('now') WHERE id = ?").bind(model.id).run();
    await trackerCall(env, "/admin/remove-torrent", { infohash: model.infohash_v1 });
  }

  if (path === "/api/admin/blocklist") {
    const action = String(body.action || "add");
    const hash = String(body.hash || "").trim().toLowerCase();
    if (action === "remove") {
      await db.prepare("DELETE FROM hash_blocklist WHERE hash_value = ?").bind(hash).run();
      await log("blocklist.remove", hash);
      // Models that are now clear return to unpublished; admin can republish after an audit.
      const { results } = await db.prepare("SELECT * FROM models WHERE status = 'blocked'").all<any>();
      for (const m of results || []) {
        if (!(await findBlocked(db, m))) await db.prepare("UPDATE models SET status = 'unpublished' WHERE id = ?").bind(m.id).run();
      }
      return out(req, { ok: true });
    }
    const affected = await blockHash(String(body.type || "sha256"), hash, String(body.reason || "Blocked by admin").slice(0, 300));
    if (!affected) return out(req, { error: "Invalid hash or hash type" }, 400);
    await log("blocklist.add", hash, { type: body.type || "sha256", affected });
    return out(req, { ok: true, affected });
  }

  if (path === "/api/admin/models") {
    const id = Number(body.id);
    const action = String(body.action || "");
    const m = await db.prepare("SELECT * FROM models WHERE id = ?").bind(id).first() as any;
    if (!m) return out(req, { error: "Model not found" }, 404);
    const target = "model:" + m.id + ":" + m.slug;
    if (action === "edit") {
      const fields = body.fields || {};
      const allowed = ["name", "author", "description", "architecture", "param_count", "quantization", "task", "source_url", "model_card", "license"];
      const sets: string[] = [];
      const vals: unknown[] = [];
      for (const k of allowed) {
        if (!Object.prototype.hasOwnProperty.call(fields, k)) continue;
        const v = String(fields[k] ?? "").trim().slice(0, k === "model_card" ? 20000 : 2000);
        if (k === "name" && !v) return out(req, { error: "Name is required" }, 400);
        if (k === "source_url" && v && !/^https?:\/\//i.test(v)) return out(req, { error: "Source URL must use http or https" }, 400);
        if (k === "license") {
          const l = normalizeOptionalLicense(v);
          sets.push("license = ?", "license_spdx = ?"); vals.push(l.label, l.spdx);
        } else {
          sets.push(k + " = ?"); vals.push(v);
        }
      }
      if (!sets.length) return out(req, { error: "No editable fields supplied" }, 400);
      await db.prepare("UPDATE models SET " + sets.join(", ") + ", updated_at = datetime('now') WHERE id = ?").bind(...vals, id).run();
      await log("model.edit", target, { fields: Object.keys(fields).filter(k => allowed.includes(k)) });
      return out(req, { ok: true });
    }
    if (action === "unpublish") {
      await db.prepare("UPDATE models SET status = 'unpublished', updated_at = datetime('now') WHERE id = ?").bind(id).run();
      await trackerCall(env, "/admin/remove-torrent", { infohash: m.infohash_v1 });
      await log("model.unpublish", target);
      return out(req, { ok: true });
    }
    if (action === "audit" || action === "publish") {
      const a = await auditModel(env, m);
      if (!a.ok) {
        await db.prepare("UPDATE models SET audit_status = 'failed', audit_summary = ?, status = CASE WHEN status = 'active' THEN 'unpublished' ELSE status END, updated_at = datetime('now') WHERE id = ?")
          .bind(a.reason || "Audit failed", id).run();
        await trackerCall(env, "/admin/remove-torrent", { infohash: m.infohash_v1 });
        await log("model." + action, target, { ok: false, reason: a.reason });
        return out(req, { ok: false, error: a.reason }, action === "publish" ? 403 : 200);
      }
      const summary = "Swarm audit passed (" + a.checkedFiles + " file(s) rechecked)";
      await db.prepare("UPDATE models SET audit_status = 'passed', audit_summary = ?, status = ?, updated_at = datetime('now') WHERE id = ?")
        .bind(summary, action === "publish" ? "active" : m.status, id).run();
      await log("model." + action, target, { ok: true });
      return out(req, { ok: true, audit_summary: summary });
    }
    if (action === "block") {
      const affected = await blockHash("infohash_v1", m.infohash_v1, String(body.reason || "Blocked by admin").slice(0, 300));
      await log("model.block", target, { hash: m.infohash_v1 });
      return out(req, { ok: true, affected });
    }
    if (action === "remove") {
      await trackerCall(env, "/admin/remove-torrent", { infohash: m.infohash_v1 });
      await env.TORRENTS.delete([m.slug + ".torrent", "audit-samples/" + m.slug + ".json"]);
      await db.batch([
        db.prepare("DELETE FROM comments WHERE model_id = ?").bind(id),
        db.prepare("UPDATE reports SET status = CASE WHEN status = 'open' THEN 'resolved' ELSE status END WHERE model_id = ?").bind(id),
        db.prepare("DELETE FROM models WHERE id = ?").bind(id),
      ]);
      await log("model.remove", target);
      return out(req, { ok: true });
    }
    return out(req, { error: "Unknown model action" }, 400);
  }

  if (path === "/api/admin/reports") {
    const id = Number(body.id);
    const r = await db.prepare("SELECT * FROM reports WHERE id = ?").bind(id).first() as any;
    if (!r) return out(req, { error: "Report not found" }, 404);
    const action = String(body.action || "");
    const note = String(body.note || "").slice(0, 1000);
    if (action === "dismiss" || action === "resolve") {
      await db.prepare("UPDATE reports SET status = ?, resolution = ? WHERE id = ?").bind(action === "dismiss" ? "dismissed" : "resolved", note, id).run();
    } else if (action === "takedown") {
      const m = await db.prepare("SELECT * FROM models WHERE id = ?").bind(r.model_id).first() as any;
      if (m) await takedown(m, note || ("Takedown: " + String(r.reason)));
      await db.prepare("UPDATE reports SET status = 'resolved', resolution = ? WHERE model_id = ? AND status = 'open'")
        .bind(note || "Model taken down and hashes blocked", r.model_id).run();
    } else return out(req, { error: "Unknown report action" }, 400);
    await log("report." + action, "report:" + id, { note });
    return out(req, { ok: true });
  }

  if (path === "/api/admin/tracker") {
    const id = Number(body.userId);
    const action = String(body.action || "");
    const u = await db.prepare("SELECT id, username FROM users WHERE id = ?").bind(id).first() as any;
    if (!u) return out(req, { error: "User not found" }, 404);
    let extra: Record<string, unknown> = {};
    if (action === "kick") {
      const r = await trackerCall(env, "/admin/kick", { userId: id, cooldownMs: 10 * 60 * 1000 });
      extra = { kicked: r.kicked };
    } else if (action === "ban") {
      await db.prepare("UPDATE users SET passkey_banned = 1 WHERE id = ?").bind(id).run();
      await trackerCall(env, "/admin/kick", { userId: id, cooldownMs: 0 });
    } else if (action === "unban") {
      await db.prepare("UPDATE users SET passkey_banned = 0 WHERE id = ?").bind(id).run();
    } else if (action === "reset_passkey") {
      await db.prepare("UPDATE users SET passkey = ?, passkey_banned = 0 WHERE id = ?").bind(randomHex(16), id).run();
      await trackerCall(env, "/admin/kick", { userId: id, cooldownMs: 0 });
    } else return out(req, { error: "Unknown tracker action" }, 400);
    await log("tracker." + action, "user:" + id + ":" + u.username);
    return out(req, { ok: true, ...extra });
  }

  if (path === "/api/admin/settings") {
    const input = body.settings || {};
    const current = await getSettings(db);
    const next: any = { ...current };
    for (const k of Object.keys(input)) {
      if (!Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, k)) return out(req, { error: "Unknown setting: " + k }, 400);
      next[k] = input[k];
    }
    for (const k of ["registration_open", "maintenance_mode"] as const) {
      if (typeof next[k] !== "boolean") return out(req, { error: k + " must be true or false" }, 400);
    }
    const ranges: [keyof SiteSettings, number, number][] = [
      ["max_upload_bytes", 1, 10 * 1024 * 1024 * 1024 * 1024],
      ["max_upload_files", 1, 10000],
      ["announce_interval", 10, 86400],
    ];
    for (const [k, min, max] of ranges) {
      if (!Number.isSafeInteger(next[k]) || next[k] < min || next[k] > max) return out(req, { error: "Invalid value for " + k }, 400);
    }
    await db.batch(Object.keys(next).map(k =>
      db.prepare("INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(k, JSON.stringify(next[k]))
    ));
    await log("settings.update", "site", next);
    return out(req, { ok: true, settings: next });
  }

  return out(req, { error: "Not found" }, 404);
}
