// Midas Mesh v1.1.0 Authentication, PBKDF2 Password Hashing, Session Cookies & Private-Tracker Passkeys
export interface AuthUser {
  id: number;
  username: string;
  email: string;
  passkey: string;
}

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_LOGIN_ATTEMPTS = 10;

function toHex(buf: Uint8Array): string {
  let s = "";
  for (let i = 0; i < buf.length; i++) s += buf[i].toString(16).padStart(2, "0");
  return s;
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function randomHex(bytes: number): string {
  const b = new Uint8Array(bytes);
  crypto.getRandomValues(b);
  return toHex(b);
}

export async function hashPassword(password: string, saltHex?: string): Promise<{ hash: string; salt: string }> {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const keyMat = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMat,
    256
  );
  return { hash: toHex(new Uint8Array(bits)), salt: toHex(salt) };
}

export async function verifyPassword(password: string, storedHash: string, storedSalt: string): Promise<boolean> {
  const { hash } = await hashPassword(password, storedSalt);
  return constantTimeEqual(hash, storedHash);
}

export function parseCookieToken(request: Request): string | null {
  const auth = request.headers.get("Authorization") || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7).trim();
  const cookie = request.headers.get("Cookie") || "";
  for (const part of cookie.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === "midas_session") return decodeURIComponent(rest.join("="));
  }
  return null;
}

export function buildSessionCookie(token: string, requestUrl: string, clear = false): string {
  const isHttps = requestUrl.startsWith("https://");
  const attrs = [
    `midas_session=${clear ? "" : encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    clear ? "Max-Age=0" : `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttps) attrs.push("Secure");
  return attrs.join("; ");
}

export async function createSession(db: D1Database, userId: number): Promise<string> {
  const token = randomHex(32);
  const expiresAt = Date.now() + SESSION_TTL_MS;
  await db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").bind(token, userId, expiresAt).run();
  return token;
}

export async function getAuthUser(db: D1Database, request: Request): Promise<AuthUser | null> {
  const token = parseCookieToken(request);
  if (!token) return null;
  const row = await db.prepare(
    "SELECT u.id, u.username, u.email, u.passkey, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND u.disabled = 0"
  ).bind(token).first<any>();
  if (!row) return null;
  if (Number(row.expires_at) < Date.now()) {
    await db.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    return null;
  }
  return { id: Number(row.id), username: String(row.username), email: String(row.email), passkey: String(row.passkey) };
}

export async function verifyPasskey(db: D1Database, passkey: string | null | undefined): Promise<AuthUser | null> {
  const clean = (passkey || "").trim().toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(clean)) return null;
  const row = await db.prepare("SELECT id, username, email, passkey FROM users WHERE passkey = ? AND disabled = 0 AND passkey_banned = 0").bind(clean).first<any>();
  if (!row) return null;
  return { id: Number(row.id), username: String(row.username), email: String(row.email), passkey: String(row.passkey) };
}

export async function checkLoginRateLimit(db: D1Database, key: string): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  const now = Date.now();
  const row = await db.prepare("SELECT count, window_start FROM login_attempts WHERE key = ?").bind(key).first<any>();
  if (!row || now - Number(row.window_start) > RATE_WINDOW_MS) {
    return { allowed: true };
  }
  if (Number(row.count) >= MAX_LOGIN_ATTEMPTS) {
    const retryAfterSec = Math.ceil((RATE_WINDOW_MS - (now - Number(row.window_start))) / 1000);
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true };
}

export async function recordFailedLogin(db: D1Database, key: string): Promise<void> {
  const now = Date.now();
  const row = await db.prepare("SELECT count, window_start FROM login_attempts WHERE key = ?").bind(key).first<any>();
  if (!row || now - Number(row.window_start) > RATE_WINDOW_MS) {
    await db.prepare("INSERT OR REPLACE INTO login_attempts (key, count, window_start) VALUES (?, 1, ?)").bind(key, now).run();
  } else {
    await db.prepare("UPDATE login_attempts SET count = count + 1 WHERE key = ?").bind(key).run();
  }
}

export async function clearFailedLogin(db: D1Database, key: string): Promise<void> {
  await db.prepare("DELETE FROM login_attempts WHERE key = ?").bind(key).run();
}
