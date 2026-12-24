# Audit and repair log

*Snapshot:* working tree at 2026-12-24T01:10Z, commit `147416e` plus uncommitted edits to
`server.py`, `swarm.py`, `web/` and `tests/smoke_test.py` made by concurrent work. The tree was
changing while this document was written (the smoke suite grew from 13 to 31 tests during the
session); entries below were read from the files and, where noted, exercised against running
processes.

## 1. Verification performed

| Check | Result |
|---|---|
| `python3 tests/smoke_test.py` | 31/31 pass (`Ran 31 tests … OK`) — includes v1/v2/hybrid metainfo, corrupt-state recovery, admin auth and concurrency cases |
| `SWARM_PYTHON=<bt313 python> python3 tests/swarm_e2e.py` | 15 checks pass — real seed → leech, SHA-256 match on all files (libtorrent 2.1.3.0) |
| Live probe: `DELETE /api/swarm/<40hex>` | `501 Unsupported method ('DELETE')` |
| Live probe: `GET /api/model/midas-demo-7b` | `404 {"error":"Not found"}` (slug id, route wants 14 hex) |
| Live probe: `GET /api/health` | `{"ok":true,"mode":"local-only","torrentModes":["v1","v2","hybrid"],…}` |
| Direct generation: v1 / v2 / hybrid metainfo from a 2-file folder | 40-hex / 64-hex / 64-hex hashes; all three re-parsed by `libtorrent.torrent_info` |
| Source review | `server.py`, `swarm.py`, `web/assets/*.js`, `web/*.html`, `tests/` (read at the snapshot above) |

The previous audit reported 12 tests; the suite now has 31, all passing, and that entry is superseded.
`DELETE` is still unproxied and the `[a-f0-9]{14}` model route is unchanged — both re-verified after
the suite grew.

## 2. Fixed since the previous audit (retained history)

1. `HEAD` returned 501 → lightweight HEAD for pages, assets and core API routes.
2. Filename truncation could cut the extension → truncation preserves it.
3. Quota map grew unbounded → stale entries pruned past 4,096 entries / 2 hours.
4. 429 had no `Retry-After` → included.
5. Duplicate `X-Content-Type-Options` headers → consolidated.
6. `Server` header leaked the Python version → overridden to `Midas`.
7. Unsupported types returned 400 → now 415 per upload-service guidance.
8. Missing disk-space check → 507 before accepting an oversized body.

## 3. Fixed during concurrent work on this tree

Verified by source diff and the two suites above.

- **Swarm session lifetime** — `swarm.py` created a new `lt.session()` per request and bound a fixed
  port 6881, so handles were destroyed and status came back `unknown`. It now keeps one process-wide
  session, picks a free loopback port (`SWARM_LISTEN_PORT` overrides), and enables DHT/LSD.
- **Leech 404** — seeding from a source folder now writes a v1 `.torrent` into `data/torrents`, so a
  leecher can resolve the same infohash. End-to-end seed→leech now completes and hashes match.
- **Status fidelity** — `status_json` reports state, progress, seeds/peers/connections, rates,
  downloaded/total, seeding/finished/paused, name and `errc` errors instead of a stub.
- **Stop API** — `POST /api/swarm/stop` and `DELETE /api/swarm/<ih>` exist on the swarm service.
- **Swarm UX** — `web/assets/page-swarm.js` treats a non-2xx `/api/swarm` as offline (previously a
  503 body was parsed as data and the page claimed "SWARM SERVICE ONLINE"), polls with
  `cache:'no-store'`, and uses a two-step stop confirmation.
- **Duplicate upload** — `web/assets/page-upload.js` accepts HTTP 200 and reports the existing
  record instead of failing the upload.
- **Dossier ids** — `loadModel()` falls back to `GET /api/catalog` when `/api/model/<id>` 404s, so
  slug-id demo records now open.
- **Torrent modes** — `server.py` generates v1, v2 (BEP 52) and hybrid metainfo with per-request
  (`X-Torrent-Mode`) and env (`MIDAS_TORRENT_MODE`) selection, v1 fallback with `torrentNote`.
- **Magic validation** — extended to HDF5, `.keras` zip, TFLite `TFL3` and XML.
- **State robustness** — `load_state()` recovers from corrupt JSON via `.bak` then defaults and keeps
  a `.json.corrupt` copy; `persist()` writes a per-pid/thread temp file.
- **Admin exposure** — a non-loopback bind without `MIDAS_ADMIN_TOKEN` now disables admin (403)
  instead of serving it openly.
- **Upload page split** — inline scripts replaced by `page-upload.js` / `page-swarm.js`; `/api/stats`
  drives the catalog record count on the overview page.

## 4. Open defects

Severity: High = breaks a stated behavior or misleads; Medium = trust/ops gap; Low = polish or docs.

| ID | Sev | Defect | Evidence |
|---|---|---|---|
| D1 | High | The catalog server does not proxy `DELETE`, so the swarm page's STOP returns `501` even though the swarm service supports stop | `server.py` defines only `do_GET`/`do_HEAD`/`do_POST`; live probe returns 501 |
| D2 | High | UI-started seed serves no bytes | `page-swarm.js` posts only `{torrent}`; `swarm.py` copies data only when `source` is supplied, so `data/seeds/<ih>` stays empty for catalog uploads |
| D3 | Medium | Swarm sessions do not survive a restart | `MEM` is in-memory; `data/swarm_sessions.json` is written by `save_meta()` and never read |
| D4 | Low | `/api/model/<id>` rejects non-14-hex ids, so seed records 404 at the API | regex `[a-f0-9]{14}`; live probe 404 for `midas-demo-7b` (UI hides this with a catalog fallback) |
| D5 | Low | Upload `displayName` field is sent but ignored | `page-upload.js` sets `X-Display-Name`; no server code reads it, record name comes from the filename stem |
| D6 | Low | Duplicated `/swarm.html` nav link | `model.html` and `registry.html` each contain two links |
| D7 | Low | README claims upload cancel and draft persistence | neither exists in `upload.html` or `page-upload.js` |
| D8 | Low | `FEATURE-ATLAS.md` omits `/swarm.html`, the swarm API, torrent modes and v2/hybrid; `RESEARCH-BRIEF.md` non-claims still read as if no live swarming exists | source review; swarm is live (e2e) |
| D9 | Medium | No CI runs either suite | no `.github/` or equivalent |
| D10 | Medium | No dependency pinning or requirements file | `package.json` has no dependencies; libtorrent is imported from an undocumented external interpreter |
| D11 | Medium | No rate limit on posts, registry or swarm starts | only `/api/upload` is throttled |
| D12 | Medium | No `Range` support, so downloads cannot resume | `/api/file/<id>` streams the whole file |
| D13 | Medium | v2/hybrid metadata and the new torrent fields are invisible in the UI and untested | no `torrentMode`/`merkleRoots` reference in `web/`; no automated v2 test |
| D14 | Medium | Swarm control is unauthenticated | any local client (or anything reaching `:8787` for POSTs) can start sessions; admin token does not cover swarm |
| D15 | Low | `swarm.py` `find_torrent` accepts an arbitrary filesystem path to a `.torrent` | `swarm.py` `find_torrent` third candidate |
| D16 | Low | Quota state is in-memory and reset on restart | `QUOTA_COUNTS` |
| D17 | Low | Registry `tokenId` is positional; manual record removal would collide with the next id | `tokenId = 'MIDAS-%04d' % (len(reg)+1)` |
| D18 | Low | `events` grows without bound and is never pruned | append-only list; admin shows 10 |
| D19 | Low | Static hero stats on the overview page | `index.html` shows fixed `0 ACTIVE TRANSFERS`, `8 GB PER-FILE CAP`, `0 PUBLIC PEERS` |
| D20 | Low | `data/midas.json` carries an `announcements` array that no code reads or writes | not in `SEED`; no route references it |

## 5. Known non-implementations (not defects — non-goals)

Restating what must not be claimed anywhere:

- No public hosting: loopback default, no TLS, reverse proxy, container, systemd unit or supervisor.
- No on-chain registry, token, minting, transfer or chain RPC. `registry` is JSON labelled off-chain.
- No WalletConnect session, relay, project id or wallet signature verification.
- No encryption: no TLS, no application-level encryption, no key management, no at-rest encryption.
- No VPN, kill switch, egress check or anonymity guarantee.
- No malware scanning, sandboxing, content moderation or takedown workflow.
- No tracker, announce list, web seed or automated seeding; peer discovery is DHT/LSD or manual peers.
- No accounts, roles, CSRF tokens or per-user authorization.
- No multi-node operation, schema version or migration.
- No download resume (`Range`) and no swarm session persistence across restart.

## 6. Residual risks

- Single JSON document: fine for a prototype, unsafe for concurrent multi-instance use; only
  same-process threads are serialized (`LOCK`).
- Torrent piece hashes detect corruption, not provenance, safety or publisher identity.
- Unreviewed uploads are visible immediately and are not endorsements; no moderation exists.
- Rendering the swarm UI and admin console assumes a loopback listener; widening `MIDAS_HOST` exposes
  unauthenticated catalog/forum/upload/swarm routes (admin self-disables, nothing else does).
- The e2e swarm proof depends on an external libtorrent interpreter; a plain `python3` cannot run the
  swarm service, and `swarm.py` exits 1 with a clear message in that case.

## 7. Re-verification

```sh
python3 tests/smoke_test.py
SWARM_PYTHON="<libtorrent python>" python3 tests/swarm_e2e.py
python3 - <<'EOF'   # live probe used above
import urllib.request
req = urllib.request.Request('http://127.0.0.1:8787/api/swarm/'+'a'*40, method='DELETE')
try: print(urllib.request.urlopen(req).status)
except urllib.error.HTTPError as e: print('DELETE ->', e.code)
EOF
```

Re-run after any change to `server.py`, `swarm.py` or `web/`: D1, D2 and D13 are the entries most
likely to move, and `docs/SPEC.md` §9 records the acceptance status that should flip with them.

## Final wrap-up (2026-12-24)

- 31/31 smoke tests pass; 18/18 swarm e2e checks pass (seed -> leech, SHA-256 match).
- `py_compile`, `node --check` (all page scripts), `javac`, and `cargo build` clean.
- `/live.html` and `/assets/page-live.js` served 200; stats report 109 catalog entries (105 research).
- Commit `153816c` pushed to branch `midas-rebuild`. Remote `main` remains at `6e232f9` (old prototype);
  it was not overwritten. Merging/rebase or force-push to `main` is a separate decision.
- Not built by design: public hosting, on-chain minting, WalletConnect, file encryption, VPN/anonymity.
