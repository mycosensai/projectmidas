# Project Midas — Functional Specification

**Snapshot:** working tree at 2026-12-24T01:10Z, commit `147416e` plus uncommitted changes made by
concurrent work on `server.py`, `swarm.py`, `web/` and `tests/smoke_test.py`. The repository was being
edited while this document was written — the smoke suite grew from 13 to 31 tests during the session.
Statements below were read from the files at the snapshot and, where noted, exercised against a
running process. Re-verify before relying on a line that matters.

Companion documents: `docs/AUDIT.md` (defects and verification evidence) and
`docs/PRIORITY-100.md` (ranked backlog).

This specification covers **only what the repository does**. Public hosting, on-chain registry,
WalletConnect, encryption and VPN routing are absent and appear only in [§10 Non-goals](#10-non-goals).

---

## 1. Scope

Midas is a single-node, local-first catalog for redistributable AI model weights:

- catalog records with license, source, hashes and torrent metadata,
- a weight-file upload path with allowlist, magic-byte checks, SHA-256 dedupe and per-IP quota,
- BitTorrent v1, v2 (BEP 52) and hybrid metainfo generation from uploads or local folders,
- an optional local libtorrent seed/leech service with real transfers and session status,
- an off-chain registry linking a record to an EVM-shaped owner address,
- a local operator console with persisted but inert seeding preferences.

It is not a hosting service, tracker, wallet, token or storage network. All state is on the machine
that runs `server.py`.

### 1.1 Processes

| Process | Entry point | Default bind | Role |
|---|---|---|---|
| Catalog/API/static | `server.py` | `127.0.0.1:8787` (`MIDAS_HOST`, `MIDAS_PORT`) | Pages, JSON API, uploads, metainfo, state; proxies `GET`/`POST /api/swarm*` |
| Swarm control | `swarm.py` | `127.0.0.1:8790` (`SWARM_PORT`) | libtorrent session, seed/leech/stop; requires libtorrent 2.x |
| Java health sidecar (optional) | `java/.../MidasHealth.java` | `127.0.0.1:8788` (`MIDAS_JAVA_PORT`) | Independent `/health`; no page depends on it |
| Rust manifest hasher (optional CLI) | `rust/midas-hash` | n/a | Offline per-file SHA-256 + manifest root; no signing, no upload |

No reverse proxy, TLS termination, container, systemd unit or supervisor is included.

The swarm service must run under an interpreter that can `import libtorrent`. In this workspace that
is `%LOCALAPPDATA%/hermes/cache/scratch/bt313/Scripts/python.exe` (libtorrent 2.1.3.0); the default
`python3` (3.11+ system / 3.14 Hermes) cannot import it.

---

## 2. Pages

Served from `web/` with
`Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self';
connect-src 'self'; img-src 'self' data:` and `X-Frame-Options: DENY`.

| Route | File | Purpose | Calls | Notes |
|---|---|---|---|---|
| `/` | `index.html` | Overview, protocol narrative, illustrative map, stats strip | `GET /api/stats` | Record count is live (`#stat-models`); active transfers, per-file cap and public peers remain static text |
| `/catalog.html` | `catalog.html` | Catalog, filters, search, folder registration, forum composer | `/api/catalog`, `/api/posts`, `/api/models/register` | Client-side filter/pagination (6/page); URL params `q`, `format`, `license`, `status`, `page` |
| `/upload.html` | `upload.html` + `assets/page-upload.js` | Single-file upload, progress, receipt | `POST /api/upload` | Handles both `201` and duplicate `200`; no cancel, no draft persistence |
| `/model.html?id=<id>` | `model.html` | Dossier: metadata, hashes, downloads, thread | `/api/model/<id>`, falls back to `/api/catalog` on 404, `/api/posts` | Fallback means slug ids (`midas-demo-7b`) render; the API itself still only accepts 14-hex ids |
| `/registry.html` | `registry.html` | Off-chain registry form and list | `/api/catalog`, `/api/registry` | States that nothing is minted, no chain is called, no encryption exists |
| `/swarm.html` | `swarm.html` + `assets/page-swarm.js` | Seed/leech controls, live sessions, two-step stop | `/api/swarm`, `POST /api/swarm/{seed,leech}`, `DELETE /api/swarm/<ih>` | Offline detection via non-2xx; stop uses `DELETE`, which the catalog server does not proxy (AUDIT D1) |
| `/admin.html` | `admin.html` | Operator console: counts, events, inert preferences, diagnostics | `/api/admin`, `/api/admin/settings`, `/api/health` | Token prompt on 401; static dependency panel |
| `/404.html` | `404.html` | Custom not-found | — | Served with HTTP 404 |
| `/robots.txt` | `robots.txt` | Disallow `/api/`, `/admin.html` | — | Advisory |
| `/assets/midas.css`, `/assets/midas.js`, `/assets/page-*.js` | `assets/` | Theme, shared helpers, page controllers | — | `midas.js` exposes `window.MIDAS`; page controllers are separate files |

Known UI-level defects: the duplicated `/swarm.html` nav link survives on `model.html` and
`registry.html`; `X-Display-Name` from the upload form is ignored by the server; the v2/hybrid
metadata fields (`torrentMode`, `metaVersion`, `infohashV1/V2`, `merkleRoots`) are not rendered
anywhere.

---

## 3. HTTP API

Base `http://127.0.0.1:8787`. JSON responses carry `Cache-Control: no-store`,
`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`,
`Permissions-Policy: geolocation=(), camera=(), microphone=()`,
`Cross-Origin-Opener-Policy: same-origin`.

### 3.1 Read endpoints

| Method | Path | Params | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | — | `200 {ok, mode:"local-only", seeding:false, torrentModes:["v1","v2","hybrid"], defaultTorrentMode, at}` | — |
| GET | `/api/stats` | — | `200 {models, uploads, posts, totalBytes, seeders, leechers, settings}` | — |
| GET | `/api/catalog` | — | `200 {models:[…]}` — all records, unpaginated | — |
| GET | `/api/model/<id>` | id = exactly 14 lowercase hex | `200 {model}` | `404 {error:"Model not found"}` for unknown **or non-conforming** id (slug ids included) |
| GET | `/api/search` | `q`, `format`, `license`, `status`, `limit` 1–100 (20), `offset` ≥0 | `200 {models,total,limit,offset}` | `400` when limit/offset are not integers |
| GET | `/api/posts` | — | `200 {posts:[…]}` — all | — |
| GET | `/api/registry` | — | `200 {registry:[…]}` | — |
| GET | `/api/registry/<tokenId>` | `[A-Z0-9-]+` | `200 {record}` | `404 {error:"Token not found"}` |
| GET | `/api/admin` | — | `200 {models, posts, settings, events[:10], torrentClient:false, vpnCheck:"not configured", torrentModes, defaultTorrentMode}` | `401` token required; `403` admin disabled on non-loopback bind without token |
| GET | `/api/file/<modelId>` | model must carry `fileId` | `200 application/octet-stream`, attachment, `Cache-Control: private, max-age=0, must-revalidate` | `404 {error:"File not found"}`; no `Range` support |
| GET | `/api/torrent/<hash>` | 40-hex v1 **or** 64-hex v2/bep52 hash | `200 application/x-bittorrent`, attachment | `404 {error:"Not found"}` |
| GET | `/api/swarm` | — | proxy of swarm `200 {sessions, count, listen_port, libtorrent, data_dir}` | swarm error status passed through with `swarmUrl`; `503` when unreachable; `502` on invalid JSON |
| HEAD | `/`, `/api/health`, `/api/stats`, `/api/catalog`, `/api/posts`, static files | — | `200` with `Content-Length`, no body | `404` for other `/api/` paths |

`GET /api/swarm/status` and `GET /api/swarm/torrent/<ih>` exist on port 8790 only; the catalog
server returns JSON `404` for them because it intercepts only the exact `/api/swarm` path.

Search semantics (`query_models`): `q` is a case-insensitive substring over
`name+description+license+source+format+uploader`; `format` is a case-insensitive substring;
`license` and `status` are case-insensitive **exact** matches. Results keep insertion order
(newest first), then slice by `offset..offset+limit`.

### 3.2 Write endpoints

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/api/upload` | raw bytes; headers `X-Filename` (required), `X-License`, `X-Source`, `X-Description`, `X-Uploader`, `X-Torrent-Mode` | `201 {model, duplicate:false}`; `200 {model, duplicate:true}` for an identical SHA-256 | `400` missing/invalid `Content-Length`, empty body, invalid name, bad magic, empty file, truncated body, invalid torrent mode; `413` over cap; `415` refused type; `429` quota + `Retry-After: 60`; `507` disk |
| POST | `/api/posts` | `{text, modelId?, handle?}` | `201 {post}` | `400` empty text / invalid JSON / non-object / >1,000,000 bytes / missing `Content-Length` |
| POST | `/api/models/register` | `{name, folder, license, source, family?, version?, format?, torrent?}` | `201 {model, torrentFile}` | `400` missing field, unknown torrent mode, missing folder, build error; `403` folder outside `data/models` |
| POST | `/api/registry` | `{ownerAddress, modelId, tokenName?}` | `201 {record}` | `400` address not `0x`+40 hex; `400` unknown model |
| POST | `/api/admin/settings` | `{seedingOptIn, maxSeedGB, seedDays}` | `200 {settings, seedingStarted:false}` | `401` / `403` as above |
| POST | `/api/swarm/{seed\|leech\|stop}` | proxied verbatim (≤262,144 bytes) | swarm status (201/200) | swarm 400/404/409/503 passed through; `503` offline |
| DELETE | **any path** | — | **not implemented in `server.py`** → `501 Unsupported method ('DELETE')` | n/a |

Admin auth: when `MIDAS_ADMIN_TOKEN` is set, `Authorization: Bearer <token>` or `X-Midas-Token`
must match via `hmac.compare_digest`. When it is unset, admin routes are open **only** if `MIDAS_HOST`
is loopback (`127.0.0.1`, `localhost`, `::1`, `[::1]`, empty); a non-loopback bind without a token
returns `403` and admin is disabled. Catalog, forum, upload, registry and swarm routes are never
authenticated.

Unknown `/api/*` → JSON `404`. Unknown page → `404.html` if present, else `send_error(404)`.
NUL in a URL path → `400`.

---

## 4. Upload pipeline

1. `Content-Length` required; absent/invalid → `400`. Empty → `400`. Over `MAX_UPLOAD` → `413`.
   Larger than free space on the data volume → `507`. Per-IP quota → `429` + `Retry-After: 60`.
2. Filename normalization: basename, backslashes as separators, ≤160 chars preserving extension,
   characters outside `[A-Za-z0-9._-]` → `_`; leading `.`, `.`/`..`, NUL, or empty stem rejected.
3. Type gate: `.pt/.pth/.ckpt/.bin` → `415` pickle refusal; other non-allowlisted extensions → `415`.
4. Stream to `data/uploads/<uploadId>/.part`, SHA-256, enforce cap during the read.
5. Promote `.part` → final name; validate magic (table below).
6. Dedupe under `UPLOAD_LOCK` + `LOCK`: identical `sha256` with an existing `fileId` → delete the new
   folder, return the existing record with `duplicateOf` and HTTP `200`. Dedupe, torrent build and
   insert now happen inside the same lock, so concurrent identical uploads cannot both insert.
7. Build metainfo in the requested mode (`X-Torrent-Mode`, else `MIDAS_TORRENT_MODE`, default `v1`);
   on v2/hybrid failure fall back to v1 and record `torrentNote`/`torrentFallback`.
8. Store `<infohash>.torrent` (hybrid also stores the v1 hash alias), insert the record, append
   `upload-received`, persist atomically.

Any failure removes the partial file and the upload directory.

| Extension | Magic check |
|---|---|
| `.gguf` | `GGUF` |
| `.safetensors` | 8-byte LE header length in (0, 64 MiB], non-empty JSON object |
| `.h5`, `.hdf5` | `\x89HDF\r\n\x1a\n` |
| `.keras` | zip `PK\x03\x04` |
| `.tflite` | `TFL3` at offset 4 |
| `.npy` | `\x93NUMPY` |
| `.npz` | `PK\x03\x04` |
| `.xml` | first non-BOM/whitespace byte is `<` |
| `.onnx`, `.ort`, `.mlmodel` | none |

Accepted extensions: `.gguf`, `.safetensors`, `.onnx`, `.ort`, `.h5`, `.hdf5`, `.keras`, `.tflite`,
`.mlmodel`, `.xml`, `.npy`, `.npz`.

Quota: per client IP, fixed 1-hour window, 12 uploads (`MIDAS_UPLOAD_PER_HOUR`); in-memory, pruned
above 4,096 entries after 2 hours, reset on restart. Quota is consumed once the size/disk
pre-checks pass, even if the upload is later rejected.

---

## 5. BitTorrent metadata

Two builders exist and they are not identical.

### 5.1 Catalog builder (`server.py`)

`build_torrent(folder, mode, name)` selects `v1`, `v2` (BEP 52) or `hybrid`; `make_torrent()` wraps
it with fallback to v1 and a note.

- File collection: `rglob`, skip symlinks and any path component starting with `.`; sort by UTF-8
  path; reject empty folder and >50,000 files.
- Piece length: always 262,144 bytes; v2 blocks are 16,384 bytes.
- v1 info: `{name, piece length, pieces, files:[{length,path[]}]}` with SHA-1 pieces across the
  concatenated stream. Metainfo: `{info, comment, created by}`. Infohash = SHA-1(bencode(info)), 40 hex.
- v2 info: `{name, piece length, file tree, meta version:2}` with per-file Merkle roots (16 KiB
  leaves, zero-hash padding, power-of-two padding at the file and piece layer), and `piece layers`
  for files larger than one piece. Infohash = SHA-256(bencode(info)), 64 hex.
- hybrid: the same v2 info plus v1 `pieces` and `files`, with zero padding to the piece boundary and
  `.pad` entries carrying `attr:"p"`; both hashes are reported and the v1 hash alias is stored.
- No `announce`, `announce-list`, `url-list`, `nodes` or `private` flag in any mode.

Verified by direct generation at the snapshot: v1 → 40-hex hash, v2 → 64-hex, hybrid → 64-hex with a
v1 hash, all three re-parsed by libtorrent 2.1.3.0 (`torrent_info` accepted each file; hybrid/v2
report pad files, so `num_files`/`total_size` exceed the raw source totals). No automated test covers
v2/hybrid yet.

### 5.2 Swarm builder (`swarm.py`)

When `POST /api/swarm/seed` is given a `source` folder and no existing torrent, `swarm.py` bencodes
its own **v1-only** metainfo: piece length starts at 16 KiB and doubles up to 4 MiB until the torrent
has ≤2,000 pieces, files sorted, SHA-1 pieces, `creation date` and `created by: Project Midas
swarm.py`. It writes the torrent into `data/torrents/<infohash>.torrent` so a leecher can resolve the
same hash. Metainfo produced here is not byte-identical to `server.py` output for the same folder.

---

## 6. Data model

`data/midas.json`, loaded once at import, written atomically on each mutation to a unique temporary
file (`midas.json.<pid>.<thread>.tmp`) then `os.replace`, with the previous
document copied to `midas.json.bak`. There is no schema version, migration or cross-process lock.

`load_state()` recovers instead of crashing: unreadable JSON is copied to `midas.json.corrupt`, then
the `.bak` is tried, then `SEED`; wrong-typed top-level keys are replaced with defaults.

Document: `{settings, models[], posts[], events[], registry[]}`. A stray `announcements` array
exists in the working `data/midas.json`, is not in `SEED`, and is read by nothing.

### 6.1 Model

Core: `id` (14 lowercase hex for uploads/registrations; seed records use slugs), `name` (≤90),
`family`, `params`, `format`, `license` (≤200), `source` (≤300), `status`, `size`, `seeders`,
`leechers`, `infohash`, `description` (≤500).

Upload-only: `fileId`, `fileName`, `bytes`, `sha256`, `uploadedAt`, `uploader`, `torrentFile`.

Torrent metadata (upload and registration, from `torrent_fields`): `metaVersion` (1|2),
`torrentMode` (`v1|v2|hybrid`), `fileCount`, `pieces`, `infohashV1` (when present), `infohashV2`
(when present), `merkleRoots` (first 200 `{path,root,length}`), `merkleRootsTruncated` (bool).
Fallback adds `torrentNote` (string) and/or `torrentFallback` (requested mode).

`seeders`/`leechers` are written as 0 and never updated by the swarm service.

### 6.2 Post

`{id, modelId (≤80, unvalidated), handle (≤40, default "anonymous"), text (≤1000, required),
created}`. Append-only; no edit, delete, rate limit, moderation state or author identity. `modelId`
may be `"general"`.

### 6.3 Event

`{kind, id?, infohash?, at}` with `kind ∈ {"upload-received","torrent-created"}`. Newest first; admin
shows 10; the array is never pruned.

### 6.4 Registry record

`{tokenId:"MIDAS-%04d" (positional), modelId, ownerAddress:"0x"+40 hex, tokenName (≤80),
sha256|null, infohash|null, status:"off-chain registry entry — not a blockchain transaction",
created}`. No uniqueness, ownership proof, signature, transfer or deletion. Manual record removal
would make the next positional id collide.

### 6.5 Settings

`seedingOptIn` (bool), `maxSeedGB` (0–100000), `seedDays` (0–3650). Stored only; no component reads
them to start, stop or limit a transfer, and the API always returns `seedingStarted:false`.

### 6.6 Disk layout

| Path | Contents | Lifecycle |
|---|---|---|
| `data/midas.json` | catalog document | seeded on first run |
| `data/midas.json.bak` | previous document | overwritten each persist |
| `data/midas.json.corrupt` | unreadable original | written only on recovery |
| `data/models/<folder>/` | operator folders for registration | must be inside `data/models`; never modified |
| `data/uploads/<uploadId>/<fileName>` | uploaded bytes | removed on dedupe/failure |
| `data/torrents/<infohash>.torrent` | metainfo (40 or 64 hex name) | never pruned |
| `data/seeds/<infohash>/`, `data/leech/<infohash>/` | swarm payloads / download targets | created by `swarm.py` |
| `data/swarm_sessions.json` | session metadata without handles | written on change, **never read on startup** |

`SWARM_DATA` relocates the swarm state root (`torrents/`, `seeds/`, `leech/` under it), which is how
the end-to-end test isolates instances.

---

## 7. Swarm service (`swarm.py`)

Requires `import libtorrent`; otherwise it exits 1 and the proxy returns `503`. One
`lt.session()` per process, created lazily with `listen_interfaces 127.0.0.1:<port>`, DHT and LSD
enabled, UPnP/NAT-PMP disabled. Listen port = `SWARM_LISTEN_PORT` or a free loopback port.

| Method | Path | Behavior |
|---|---|---|
| GET | `/health` | `200 {ok, libtorrent, version, error, port, listen_port, data_dir, sessions}` |
| GET | `/api/swarm`, `/api/swarm/status` | `200 {sessions, count, listen_port, libtorrent, data_dir}`; `503` without libtorrent |
| GET | `/api/swarm/torrent/<ih>` | raw `.torrent` bytes or `404` |
| POST | `/api/swarm/seed` | `{source[,torrent|name]}` or `{torrent|infohash}` → `201`; `source` alone builds and stores v1 metainfo; `404` if no torrent and no source |
| POST | `/api/swarm/leech` | `{torrent|infohash|torrent_b64[,peers]}` → `201`; optional peers connect immediately |
| POST | `/api/swarm/stop` | `{infohash}` (full or unique prefix) → `200 {deleted}` |
| DELETE | `/api/swarm/<40-hex>` | stop one session → `200 {deleted}` |

Session status: `{infohash, action, save_path, started, name, state, progress, seeds, peers,
connections, download_speed, upload_speed, downloaded, total, seeding, finished, paused, error}`.

Behavioral facts:

- Sessions live in `MEM`; the process restart forgets every handle while `swarm_sessions.json` keeps
  stale rows and is never reloaded.
- Seeding copies `source` into `data/seeds/<ih>/<name>` before adding the handle; seeding an existing
  torrent without a source serves whatever is already in that directory (empty for catalog uploads).
- Leech saves into `data/leech/<ih>` and accepts explicit peers for trackerless/DHT-less transfers.
- The service binds `127.0.0.1` only and has no authentication. It accepts any filesystem path to a
  `.torrent` in `find_torrent` (a local read primitive, not remotely reachable without the proxy).
- The catalog server proxies `GET /api/swarm` and every `POST /api/swarm/*` but defines no
  `do_DELETE`, so browser "STOP" (`DELETE`) returns `501`; the POST `/api/swarm/stop` route is the
  working path.

End-to-end evidence at the snapshot: `tests/swarm_e2e.py` started two isolated instances under
libtorrent 2.1.3.0, seeded a 3-file folder, leeched it on the second instance, completed at 100% and
matched SHA-256 for all three files (15 checks pass).

---

## 8. Limits

| Limit | Value | Source |
|---|---|---|
| Max upload size | 8 GiB | `MIDAS_MAX_UPLOAD_GB` |
| Uploads per IP per hour | 12 | `MIDAS_UPLOAD_PER_HOUR` |
| JSON body | 1,000,000 bytes | hard-coded |
| Swarm proxy body | 262,144 bytes | `SWARM_BODY_LIMIT` |
| `Content-Length` | required on every body-bearing request | `content_length()` |
| Search limit | 1–100, default 20 | clamp |
| Filename | 160 chars, extension preserved, no leading dot | `safe_upload_name` |
| Post / description / name / license / source | 1000 / 500 / 90 / 200 / 300 chars | `safe_text` |
| Handle / uploader / token name | 40 / 40 / 80 chars | `safe_text` |
| Torrent files | 50,000 per folder | `MAX_FILES` |
| Catalog piece length | 262,144 bytes (all modes) | `PIECE_LEN` |
| Swarm piece length | 16 KiB–4 MiB, ≤2,000 pieces | `swarm.py` |
| Merkle roots returned | first 200 | `torrent_fields` |
| Safetensors header | ≤64 MiB | `validate_magic` |
| Admin token | unset = open on loopback only | `ADMIN_OPEN` |
| State write | whole document, atomic, with `.bak` | `persist()` |

No rate limit exists for posts, registry writes, swarm starts or reads. There are no accounts, so no
per-account quota.

---

## 9. Acceptance criteria

Verified at the snapshot with `python3 tests/smoke_test.py` (13/13 pass) and
`tests/swarm_e2e.py` (15 checks pass, libtorrent 2.1.3.0 via the bt313 interpreter), plus live
probes against temporary data directories.

### 9.1 Server, catalog, metadata

| ID | Criterion | Status | Evidence |
|---|---|---|---|
| AC-01 | `/api/health` reports local-only mode and the supported torrent modes | Pass | smoke + live probe |
| AC-02 | All pages and assets return 200 | Pass | `test_pages_and_health` |
| AC-03 | `HEAD` works for `/`, core API routes and static files | Pass | `test_head_requests` |
| AC-04 | `/api/catalog` returns every record, newest first | Pass | code + live probe |
| AC-05 | `/api/model/<14hex>` returns the record; unknown id → 404 | Pass | `test_model_endpoint_and_search` |
| AC-06 | `/api/search` filters and clamps limit/offset | Pass | `test_model_endpoint_and_search` |
| AC-07 | Every catalog id opens in the dossier page | Pass | UI falls back to `/api/catalog` on 404 (`midas.js` `loadModel`) |
| AC-08 | `/api/stats` totals match state | Pass | code |
| AC-09 | Unknown API → JSON 404; unknown page → `404.html` | Pass | code + audit |
| AC-10 | v1, v2 and hybrid metainfo generate and re-parse | Pass (manual) | direct generation + libtorrent parse; no automated test |
| AC-11 | Unsupported torrent mode → 400 | Pass | code |

### 9.2 Upload

| ID | Criterion | Status | Evidence |
|---|---|---|---|
| AC-12 | Valid `.gguf` → 201 with correct `bytes`/`sha256`, byte-identical download | Pass | `test_upload_roundtrip` |
| AC-13 | Identical bytes → 200 `duplicate:true`, same id, no new record | Pass | `test_upload_dedupe` |
| AC-14 | Bad GGUF magic → 400 | Pass | `test_rejects_bad_gguf_magic` |
| AC-15 | Pickle/unknown extension → 415 | Pass | `test_upload_rejects_pickle_and_unknown_types` |
| AC-16 | Long filename keeps extension | Pass | `test_long_filename_keeps_extension` |
| AC-17 | Empty → 400, oversize → 413, low disk → 507, quota → 429 + `Retry-After` | Pass | code (not all unit-tested) |
| AC-18 | Browser shows a duplicate as a receipt, not an error | Pass | `page-upload.js` accepts 200 and reports the duplicate |
| AC-19 | Upload can be cancelled; metadata draft survives reload | **Fail** | No cancel control; no draft persistence |
| AC-20 | Display name becomes the record name | **Fail** | `X-Display-Name` is sent and ignored |

### 9.3 Swarm and torrent

| ID | Criterion | Status | Evidence |
|---|---|---|---|
| AC-21 | Registering a folder inside `data/models` creates metainfo and a downloadable torrent | Pass | `test_local_model_registration_creates_torrent` |
| AC-22 | Folder outside `data/models` → 403 | Pass | `test_untrusted_model_path_is_rejected` |
| AC-23 | `/api/swarm` → 503 when the service is down | Pass | `test_swarm_offline` |
| AC-24 | Seed and leech transfer real bytes, verified by SHA-256 | Pass | `swarm_e2e` 15 checks |
| AC-25 | Multiple sessions run concurrently | Pass | e2e steps 6–7 (two sessions on one instance) |
| AC-26 | Swarm page shows offline when the service is down | Pass | `page-swarm.js` non-2xx branch |
| AC-27 | STOP from the browser removes a session | **Fail** | `DELETE /api/swarm/<id>` → 501 at the server; only `POST /api/swarm/stop` works |
| AC-28 | UI-started seed serves real bytes | **Fail** | `page-swarm.js` sends no `source`; catalog uploads have no seed payload |
| AC-29 | Sessions survive a swarm restart | **Fail** | in-memory handles; metadata never reloaded |

### 9.4 Registry, forum, admin

| ID | Criterion | Status | Evidence |
|---|---|---|---|
| AC-30 | Valid EVM address → `MIDAS-####` off-chain record | Pass | `test_registry_offchain` |
| AC-31 | Bad address → 400; unknown model → 400 | Pass | test + code |
| AC-32 | Registry page states no minting/chain/WalletConnect/encryption | Pass | static copy |
| AC-33 | Forum roundtrip with default handle | Pass | `test_forum_post_roundtrip` |
| AC-34 | Admin settings persist; `seedingStarted:false` | Pass | code |
| AC-35 | Admin requires a token when configured; disabled on non-loopback without one | Pass | code (no test) |

### 9.5 Honesty and operations

| ID | Criterion | Status | Evidence |
|---|---|---|---|
| AC-36 | Docs never claim public hosting, on-chain, WalletConnect or encryption | Pass | README, atlas, registry, this spec |
| AC-37 | Docs match implemented behavior | **Fail** | README claims upload cancel/draft; atlas omits `/swarm.html` and swarm API; audit cites 12 tests while 13 exist |
| AC-38 | Clean tree passes both suites | Pass | 13/13 smoke; 15/15 e2e checks |
| AC-39 | CI runs the suites | **Fail** | no CI config |
| AC-40 | v2/hybrid metadata is visible to users | **Fail** | fields stored, never rendered |

Out of scope: §10. A public-hosting or on-chain milestone requires a new spec, threat model, auth,
TLS, moderation and legal review before it can be accepted.

---

## 10. Non-goals

Not implemented; do not claim otherwise.

1. **Public hosting** — loopback bind, no TLS, proxy, domain, container or supervisor. Widening
   `MIDAS_HOST` exposes unauthenticated catalog/forum/upload/swarm routes (admin self-disables).
2. **On-chain registry / token / minting** — `registry` is JSON; no chain client, contract, standard,
   signature or transaction.
3. **WalletConnect / wallet signing** — no SDK, relay, project id, session or signature verification.
4. **Encryption** — no TLS, application-level encryption, key management or at-rest encryption.
5. **VPN / anonymity / kill switch** — no tunnel, egress check or IP hiding.
6. **Malware scanning / moderation enforcement** — extension and magic bytes only.
7. **Tracker-based distribution** — no tracker, announce list, web seed or seeding automation; peer
   discovery is DHT/LSD or manually supplied peers.
8. **Accounts, roles, CSRF tokens** — none; admin is a single shared bearer token.
9. **Multi-node operation** — one process, one JSON file, no replication or migration.
10. **Download resume** — `/api/file/<id>` ignores `Range`; no partial or resumable HTTP downloads.
11. **Swarm session persistence** — restart stops all transfers.

---

## 11. Configuration

| Variable | Default | Used by | Effect |
|---|---|---|---|
| `MIDAS_DATA_DIR` | `./data` | server | state, uploads, torrents, models |
| `MIDAS_MAX_UPLOAD_GB` | `8` | server | per-file cap |
| `MIDAS_UPLOAD_PER_HOUR` | `12` | server | per-IP quota |
| `MIDAS_ADMIN_TOKEN` | empty | server | admin bearer token |
| `MIDAS_HOST` | `127.0.0.1` | server | bind; non-loopback disables open admin |
| `MIDAS_PORT` | `8787` | server | listen port |
| `MIDAS_TORRENT_MODE` | `v1` | server | default metainfo mode (`v1|v2|hybrid`) |
| `MIDAS_SWARM_URL` | `http://127.0.0.1:8790` | server | proxy target |
| `SWARM_PORT` | `8790` | swarm | HTTP port |
| `SWARM_DATA` | `./data` | swarm | state root for torrents/seeds/leech |
| `SWARM_LISTEN_PORT` | `0` (free port) | swarm | BitTorrent listen port |
| `SWARM_PYTHON` | — | tests | interpreter with libtorrent for e2e |
| `MIDAS_JAVA_PORT` | `8788` | Java sidecar | health port |

---

## 12. Change control

A change is compliant when every **Pass** criterion still passes, no §10 item is implied, and this
document plus `docs/AUDIT.md` are updated for any change to routes, limits, fields, modes or status
codes. The three open functional gaps (DELETE proxy, UI seed payload, session restore) are tracked in
`docs/PRIORITY-100.md`; each fix should add a regression test and flip its criterion to Pass.
