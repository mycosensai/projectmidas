# Project Midas — Gold/Obsidian model commons

A local-first, license-aware catalog and community index for redistributable AI weights. The interface uses the Project Midas gold-on-obsidian visual system and consists of Overview, Catalog/Forum, Model Dossier, and Node Console pages.

## Run locally

Requires Python 3.10+:

```sh
python3 server.py
```

Open <http://127.0.0.1:8787>. Defaults to loopback only. State lives in `data/midas.json`; model folders must be inside `data/models/`; generated torrent metadata is saved under `data/torrents/`.

## Components

- **Python** `server.py`: static HTTP server, JSON API, local torrent-v1 metadata generation, forum/catalog persistence, strict local model-root constraint.
- **HTML/CSS/JavaScript** `web/`: responsive gold-on-black cyberpunk layout, overview, catalog, model dossiers, forum, illustrative map, and admin controls.
- **Java 17** `java/src/main/java/win/projectmidas/MidasHealth.java`: optional loopback-only health sidecar; build/run instructions below.
- **Rust** `rust/midas-hash`: SHA-256 per-file manifest-root CLI for verifying local model folders.

### Java sidecar (optional)

```sh
mkdir -p build/java
javac -d build/java java/src/main/java/win/projectmidas/MidasHealth.java
java -cp build/java win.projectmidas.MidasHealth
```

Health endpoint: `http://127.0.0.1:8788/health`.

### Rust manifest hasher (optional)

```sh
cargo run --manifest-path rust/midas-hash/Cargo.toml -- data/models/my-model
```

Emits JSON containing each relative file path, byte count, SHA-256, and a deterministic manifest root. It does not sign the manifest; the hash is not publisher authentication.

## Boundaries / unfinished production work

- No live BitTorrent client, DHT/tracker announcing, seeding or leeching is integrated with the website. The app can create a `.torrent` file from a local folder only.
- The node dashboard is unauthenticated and is not an authorization boundary. Do not bind to a public interface or expose it through a VPN/proxy.
- No VPN tunnel configuration, kill switch, egress verification, or anonymity guarantee.
- Map is illustrative, not live peer data. No peer geolocation is collected.
- Demo records are placeholders. Validate license, source, provenance and redistribution permissions before listing real weights.
- Production requires authentication/authorization, CSRF/rate limits/moderation, signed manifests, backups, audit/privacy policy, threat model, and tested VPN isolation before any public deployment or seeding.


## Uploading weights

`POST /api/upload` accepts the raw file bytes with metadata headers:

- `X-Filename` (required, allowlisted extension)
- `X-License` (required by policy; stored on the record)
- `X-Source` (upstream URL or repo)
- `X-Description` (optional, 500 char cap)
- `X-Uploader` (optional pseudonym)

The server streams the body to a per-upload directory, computes SHA-256, writes a BitTorrent v1 descriptor for the file, and adds an entry marked **Uploaded · unreviewed**. `GET /api/file/<model-id>` returns the stored bytes as an attachment; `GET /api/torrent/<infohash>` returns the descriptor.

Accepted: `.gguf`, `.safetensors`, `.onnx`, `.ort`, `.h5`, `.hdf5`, `.keras`, `.tflite`, `.mlmodel`, `.xml`, `.npy`, `.npz`.
Refused: pickle checkpoints (`.pt`, `.pth`, `.ckpt`, `.bin`), executables, archives, and any other extension.
Default cap: 8 GB per file (`MIDAS_MAX_UPLOAD_GB`).

No malware scanning, no authentication, no public deployment, and no VPN routing are implemented. Unreviewed uploads are not endorsements. Uploads are visible to anyone who can reach the local service and the server sees the uploader's IP.

## Hardening and API additions (2026-12-23)

- Uploads are deduplicated by SHA-256: a repeat returns the original record with HTTP 200 and `duplicate: true`.
- Uploads are validated by magic bytes for `.gguf` (`GGUF`), `.safetensors` (JSON header), `.npy`, and `.npz`.
- Per-IP upload quota: `MIDAS_UPLOAD_PER_HOUR` (default 12) → HTTP 429.
- Admin endpoints require `MIDAS_ADMIN_TOKEN` (Bearer or `X-Midas-Token`) when set; unset means local-only access.
- New endpoints: `GET /api/model/<id>`, `GET /api/stats`, `GET /api/search?q=&format=&license=&status=&limit=&offset=`.
- State writes are atomic (`tmp` + replace) and keep `data/midas.json.bak`.
- Security headers added; custom `/404.html`; `robots.txt` disallows `/api/` and `/admin.html`.
- Frontend: filters, debounced search, URL sync, load-more, skeletons, copy buttons, upload progress/cancel, draft persistence, admin token prompt.

Run: `python3 server.py` → `http://127.0.0.1:8787/`. Set `MIDAS_ADMIN_TOKEN` to protect the console. See `IMPROVEMENTS.md` for 100 tracked items (implemented vs planned).

## Visual

Every page mounts a fixed canvas of descending gold glitter behind the content (`initSparkles` in `web/assets/midas.js`). It respects `prefers-reduced-motion`, caps device pixel ratio, and clears when the tab is hidden. The canonical palette remains `--void #050409`, `--obsidian #08070d`, `--gold #d4af37`, `--gold300 #f0de8e`, `--text #efeae0`.

See `IMPROVEMENTS-1000.md` for the 1,000-item backlog and `IMPROVEMENTS.md` for the first 100.

## Research

See `docs/RESEARCH-BRIEF.md` (BEP 3/5/14/29/37/52, libtorrent, WalletConnect, security research) and `IMPROVEMENTS-5000-P2P.md` (5,000 backlog rows).

## Research catalog

`research/hf_models_100.json` holds 105 verified Hugging Face model metadata records (uncensored/abliterated prioritized), served at `/research.html` and copied to `web/data/hf_models.json`. The catalog ingests them as metadata-only entries (`Public upstream · metadata only`); no weights are downloaded, mirrored, hosted, seeded, or redistributed.


## Current state (2026-12-24)

- 31/31 smoke tests pass; 18-check swarm e2e passes (seed -> leech, all files match SHA-256).
- BitTorrent v1, v2 (BEP 52), and hybrid metainfo generation (`MIDAS_TORRENT_MODE=v1|v2|hybrid`, default `v1`).
- Swarm control on `127.0.0.1:8790` (libtorrent); the web server proxies `/api/swarm`, including stop/delete.
- 105 Hugging Face research models at `/research.html`; catalog holds 109 entries (3 demo + 105 metadata-only research records).
- Not built: public hosting, on-chain minting, WalletConnect, file encryption, VPN/anonymity.

## Run

Windows PowerShell: `.\run.ps1` (starts the web console and the libtorrent swarm service).
Manual:

```
python3 server.py                                   # web on 127.0.0.1:8787
& "$env:LOCALAPPDATA\hermes\cache\scratch\bt313\Scripts\python.exe" swarm.py   # swarm on 127.0.0.1:8790
```

Useful env: `MIDAS_PORT`, `MIDAS_SWARM_URL`, `MIDAS_ADMIN_TOKEN`, `MIDAS_TORRENT_MODE`,
`MIDAS_MAX_UPLOAD_GB`, `MIDAS_UPLOAD_PER_HOUR`.

## Project expound

See `docs/PROJECT.md` for the full narrative: architecture, features, data flow, API, limits, and non-goals.
