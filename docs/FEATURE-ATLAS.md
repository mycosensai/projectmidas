# Project Midas — feature atlas (monolithic buildout)

Scope: local-first prototype. Public hosting, VPN routing, live torrent swarming, blockchain minting, and WalletConnect sessions are **not** implemented.

## Pages
- `/` overview: hero, values ticker, protocol cards, illustrative map (no live peers), stats strip, CTA, disclaimer.
- `/catalog.html`: filters (format/license/status), debounced search, URL state, pagination (6/page), load-more, local folder registration form, field notes.
- `/upload.html`: drag/drop or picker, client-side type/size checks, progress bar, cancel, draft autosave, receipt with SHA-256/info hash, dedupe notice.
- `/model.html`: dossier with metadata, SHA-256/info hash copy buttons, torrent and direct download links, community thread.
- `/registry.html`: off-chain registry entry form (EVM address), list of records.
- `/admin.html`: stats, settings, review queue/events, health panel, optional token prompt.
- `/404.html`, `/robots.txt`.

## API
- `GET /api/health`, `/api/stats`, `/api/catalog`, `/api/model/<id>`, `/api/search?q=&format=&license=&status=&limit=&offset=`, `/api/posts`, `/api/registry`, `/api/registry/<tokenId>`.
- `POST /api/posts`, `/api/models/register` (folder under `data/models/`), `/api/upload` (raw body + metadata headers), `/api/registry`, `/api/admin/settings` (token).
- `GET /api/file/<modelId>` (attachment), `/api/torrent/<infohash>`.
- `HEAD` supported for pages, assets, and core API routes.

## Upload pipeline
1. Content-Length checks (empty, cap 8 GB default, disk space 507), per-IP quota 12/hour (429 + Retry-After).
2. Stream to `data/uploads/<id>/.part`, hash SHA-256, enforce cap while reading.
3. Validate extension allowlist and magic bytes (GGUF, safetensors header JSON, NPY, NPZ); pickle checkpoints refused 415.
4. Dedupe by SHA-256 → 200 with existing record and `duplicate: true`, cleanup temp folder.
5. Build BitTorrent v1 descriptor, store under `data/torrents/`, add model record marked `Uploaded · unreviewed`.
6. Atomic state write (`tmp` + `fsync`-style replace + `.bak`).

## Data model
`data/midas.json`: settings, models, posts, events, registry. Each model may carry `fileId`, `fileName`, `bytes`, `sha256`, `infohash`, `uploader`, `uploadedAt`, `duplicateOf`.

## Limits and non-goals
- 8 GB/file default (`MIDAS_MAX_UPLOAD_GB`), 12 uploads/IP/hour (`MIDAS_UPLOAD_PER_HOUR`).
- No authentication for catalog/forum; admin token optional via `MIDAS_ADMIN_TOKEN` (Bearer or `X-Midas-Token`).
- No seeding/leeching, no tracker/DHT, no VPN, no anonymity, no malware scanning, no encryption at rest or in transit beyond TLS (not configured).
- Registry entries are local JSON; no token minting, no chain calls, no WalletConnect, no encryption.
