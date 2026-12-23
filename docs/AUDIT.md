# Audit and repair log

## Findings fixed this pass
1. `HEAD` returned 501 — added lightweight HEAD for pages, assets, and core API routes; covered by a test.
2. Filename truncation could cut the extension (e.g. 200-char `.gguf` name rejected) — truncation now preserves the extension; covered by a test.
3. Quota map grew without bound — stale entries pruned past 4,096 entries/2 hours.
4. 429 had no `Retry-After` — now includes `Retry-After: 60`.
5. Duplicate `X-Content-Type-Options` headers — consolidated into one path.
6. `Server` header leaked Python version — overridden to `Midas` with empty `sys_version`.
7. Unsupported types returned 400 — now 415 per the upload-service guidance; tests updated.
8. Missing disk-space check — added 507 before accepting a body larger than free space.

## Verification
- 12/12 smoke tests pass (pages, HEAD, uploads, dedupe, magic bytes, pickle refusal, registry, search, model endpoint, stats, untrusted folder).
- `python3 -m py_compile server.py`, `node --check web/assets/midas.js`, `javac`, and `cargo build` clean.
- Live: pages 200, upload 201, duplicate 200, registry 201/200, invalid address 400, 404 custom page.

## Residual risks
- In-memory quota resets on restart; no per-user auth on catalog/forum; no malware scanning; no encryption; no seeding; registry is not a chain; no public deployment or VPN.
- JSON state is a single file; fine for a prototype, not for concurrent multi-instance deployments.
- Torrent metadata verifies piece integrity, not model provenance or safety.
