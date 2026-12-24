# Project Midas — project expound

## What it is
Project Midas is a local-first model commons: a catalog of AI model weights, an upload path with
integrity checks, BitTorrent metadata generation (v1/v2/hybrid), an optional live seed/leech control
plane, an off-chain asset registry, and a research index of public Hugging Face models. It runs as a
single Python HTTP server with static pages, an optional libtorrent control service, and a small Java
health sidecar and Rust manifest tool for completeness.

The intent is a self-hosted, inspectable alternative to centralized model hubs: records carry license,
source, hashes, and torrent metadata; uploads are content-addressed and deduped; nothing is claimed
that the code does not do.

## Architecture
- `server.py` — stdlib HTTP server: static pages, JSON API, uploads, torrent metainfo, registry, admin.
- `swarm.py` — libtorrent control service (loopback) for live seed/leech sessions; the web server proxies `/api/swarm`.
- `java/.../MidasHealth.java` — loopback health sidecar (component demonstration).
- `rust/midas-hash/` — SHA-256 per-file manifest-root CLI (component demonstration).
- `web/` — static pages plus external JS (CSP-friendly: `script-src 'self'`).
- `data/` — local runtime state (ignored by git): catalog, posts, uploads, torrents, seeds/leech, swarm sessions.
- `research/hf_models_100.json` — verified Hugging Face metadata (105 records).

## Features
- Catalog with filters, debounced search, URL state, pagination, dossiers with hashes and copy actions.
- Uploads: streaming, SHA-256, allowlist (GGUF/safetensors/ONNX/…), magic-byte checks, pickle refusal,
  dedupe, per-IP quota, size/disk caps, atomic state writes, direct downloads.
- Torrents: v1 and v2 (BEP 52) and hybrid generation (`MIDAS_TORRENT_MODE`, per-request override),
  Merkle trees/piece layers for v2, v1 fallback recorded on the model, `/api/torrent/<hash>` serving.
- Swarm: seed/leech sessions, status, stop/delete, source-folder seeding, peer/DHT discovery via libtorrent;
  e2e test proves seed→leech SHA-256 equality.
- Registry: off-chain entries linking a model to an EVM-shaped address; explicitly not a chain/token/encryption.
- Research: `/research.html` lists 105 HF records with licenses, formats, gated flags, and downloads.
- Command center: `/live.html` polls health/stats/swarm every 4s and animates counters/meters.
- Node console: settings, diagnostics, optional admin token, review queue/events.

## Data flow (upload)
1. Client posts raw bytes + headers; server checks size, disk, quota.
2. Streams to a `.part` file while hashing; validates extension/magic; dedupes by SHA-256.
3. Builds metainfo (mode-dependent), stores torrent, inserts model record marked unreviewed.
4. Atomic state write with `.bak`; duplicate re-upload returns the original record (HTTP 200).
5. Optional swarm seed can copy a source folder and announce; leechers verify pieces.

## API (selected)
`GET /api/health`, `/api/stats`, `/api/catalog`, `/api/model/<id>`, `/api/search`, `/api/posts`,
`/api/registry`, `/api/swarm`, `/api/torrent/<hash>`, `/api/file/<id>`;
`POST /api/posts`, `/api/models/register`, `/api/upload`, `/api/registry`, `/api/admin/settings`;
`DELETE /api/swarm/<hash>`.

## Security and limits
Local-first. Admin token protects admin routes outside loopback; uploads are unreviewed; no malware scan;
no encryption at rest or in transit (TLS not configured); no anonymity/VPN; no public hosting; no on-chain
minting, WalletConnect, or file encryption. Registry entries are local JSON. Swarm is loopback-only by
default; public exposure requires a tracker/DHT strategy, rate limits, abuse handling, and a reverse proxy
with TLS.

## Run
`python3 server.py` (web, 127.0.0.1:8787) and, with a libtorrent-enabled Python,
`swarm.py` (control, 127.0.0.1:8790). `run.ps1` starts both on Windows. Tests:
`python3 tests/smoke_test.py` (31) and `SWARM_PYTHON=<venv python> python3 tests/swarm_e2e.py` (18).

## Non-goals / roadmap
Public hosting, on-chain tokens, WalletConnect, encryption, and VPN routing are not implemented. Nearby
work: tracker deployment, upload chunking/resume, v2-by-default, per-user auth, and a real storage/pinning
layer if the project ever goes public.
