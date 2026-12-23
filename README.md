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
