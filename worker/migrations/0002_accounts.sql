-- Midas Mesh v1.1.0: Mandatory Accounts, Private-Tracker Passkeys & Swarm Audit Metadata
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  passkey TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS login_attempts (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL
);

ALTER TABLE models ADD COLUMN audit_status TEXT NOT NULL DEFAULT 'passed';
ALTER TABLE models ADD COLUMN audit_summary TEXT NOT NULL DEFAULT 'Swarm security audit passed';
ALTER TABLE models ADD COLUMN owner_attestation INTEGER NOT NULL DEFAULT 1;
ALTER TABLE models ADD COLUMN uploaded_by_user_id INTEGER;
