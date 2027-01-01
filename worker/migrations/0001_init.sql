-- Midas Mesh D1 Schema (v1)
CREATE TABLE IF NOT EXISTS models (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  author TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  architecture TEXT NOT NULL DEFAULT 'Transformer',
  param_count TEXT NOT NULL DEFAULT 'Unknown',
  quantization TEXT NOT NULL DEFAULT 'FP16',
  task TEXT NOT NULL DEFAULT 'text-generation',
  license TEXT NOT NULL,
  license_spdx TEXT NOT NULL,
  source_url TEXT NOT NULL DEFAULT '',
  hf_repo TEXT NOT NULL DEFAULT '',
  infohash_v1 TEXT NOT NULL,
  infohash_v2 TEXT NOT NULL DEFAULT '',
  magnet_uri TEXT NOT NULL,
  total_size_bytes INTEGER NOT NULL DEFAULT 0,
  piece_length INTEGER NOT NULL DEFAULT 262144,
  file_count INTEGER NOT NULL DEFAULT 0,
  manifest_json TEXT NOT NULL DEFAULT '[]',
  model_card TEXT NOT NULL DEFAULT '',
  web_seeds_json TEXT NOT NULL DEFAULT '[]',
  seeders INTEGER NOT NULL DEFAULT 1,
  leechers INTEGER NOT NULL DEFAULT 0,
  downloads INTEGER NOT NULL DEFAULT 0,
  rating_sum INTEGER NOT NULL DEFAULT 0,
  rating_count INTEGER NOT NULL DEFAULT 0,
  verified_license INTEGER NOT NULL DEFAULT 1,
  piece_verified INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_models_slug ON models(slug);
CREATE INDEX IF NOT EXISTS idx_models_infohash_v1 ON models(infohash_v1);
CREATE INDEX IF NOT EXISTS idx_models_task ON models(task);
CREATE INDEX IF NOT EXISTS idx_models_license ON models(license_spdx);
CREATE INDEX IF NOT EXISTS idx_models_status ON models(status);

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  model_id INTEGER NOT NULL,
  author TEXT NOT NULL DEFAULT 'Anonymous',
  body TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_comments_model ON comments(model_id);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  model_id INTEGER NOT NULL,
  reason TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  reporter TEXT NOT NULL DEFAULT 'Anonymous',
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (model_id) REFERENCES models(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS hash_blocklist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hash_type TEXT NOT NULL CHECK (hash_type IN ('infohash_v1', 'infohash_v2', 'sha256')),
  hash_value TEXT NOT NULL UNIQUE,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Seed a sample known-bad sentinel hash in blocklist for testing
INSERT OR IGNORE INTO hash_blocklist (hash_type, hash_value, reason)
VALUES ('infohash_v1', '000000000000000000000000000000000000dead', 'Blocklist sentinel for automated policy verification');
