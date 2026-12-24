# Project Midas — Priority 100

Triage of the far backlog (`IMPROVEMENTS-5000.md` + `IMPROVEMENTS-5000-P2P.md`) against the
code as it exists at commit `147416e`. The output is a ranked, actionable top-100, not a summary of
the backlog.

## 1. What the backlog actually contains

| Measure | Value |
|---|---|
| Table rows across both files | 10,000 (5,000 each) |
| Distinct ideas after removing repeated text | **314** |
| Categories the ideas are repeated across | 61 |
| Average repetitions per idea | 31.8 |
| Repetition patterns | 155 ideas ×27, 68 ×36, 60 ×37, 22 ×26, 9 ×63–64 |

Both files are generated permutations: the same 186 ideas (UI file) and 137 ideas (P2P file), with
9 shared, are re-emitted once per category. So "5,000 improvements" is really ~314 suggestions, of
which a large share are already implemented or not applicable to a loopback prototype. Triage was
therefore performed on **distinct ideas**, with each row citing the first backlog id where it
appears (`UI-nnn` = `IMPROVEMENTS-5000.md` row, `P2P-nnn` = `IMPROVEMENTS-5000-P2P.md` row).
The full row lists remain valid as a category checklist; they are not 5,000 units of work.

## 2. Method

1. **Deduplicate** rows by text (10,000 → 314 distinct).
2. **Verify current state** for each candidate against `server.py`, `swarm.py`, `web/`, and the
   13-test smoke suite. Status values in the table:
   - `Bug` — behavior contradicts the product's own copy or a reasonable reading of the spec.
   - `Open` — absent.
   - `Partial` — something exists but does not deliver the stated outcome.
   - `Blocked` — cannot be completed without an external prerequisite (e.g. libtorrent install).
3. **Score**: Impact 1–5 (5 = breaks a core promise or safety property; 1 = polish), Effort
   S/M/L (≤1 day / ≤1 week / >1 week), Risk L/M/H (likelihood of regression or of creating a new
   security/privacy problem). Ordering is by tier, then impact, then effort.
4. **Exclude** anything that would require claiming a capability the repo does not have (on-chain
   minting, WalletConnect, encryption, public hosting). Those are non-goals in `docs/SPEC.md` §9,
   not backlog items.

Tiers:

- **P0 (1–15)** — the product currently lies or breaks: fix before any demo.
- **P1 (16–50)** — required before the node is exposed beyond the operator's machine, or before
  uploads are trusted.
- **P2 (51–100)** — capability and UX work that makes the prototype credible; schedule after P0/P1.

## 3. Top 100

Status is current state, not target state. "Ref" is a representative backlog id, not the only row
that covers the idea.

### P0 — correctness and honesty defects

| # | Ref | Area | Item | Status | Impact | Effort | Risk | Rationale |
|---|---|---|---|---|---|---|---|---|
| 1 | — (defect) | Swarm | Proxy `DELETE /api/swarm/<infohash>` to the swarm service | Bug | 5 | S | L | Browser STOP currently gets `501`; a started torrent can never be stopped from the UI |
| 2 | P2P-46 | Swarm UX | Show bytes downloaded/total per session (status already returns them) | Open | 2 | S | L | The session row shows only a percentage while the API supplies byte-level progress |
| 3 | P2P-45 | Swarm | Let the swarm form send a source folder (the service already accepts one) | Bug | 4 | M | L | `page-swarm.js` posts only `{torrent}`, so `swarm.py` seeds an empty `data/seeds/<ih>` for catalog uploads |
| 4 | P2P-63 | Persistence | Restore live sessions on swarm startup from persisted metadata | Partial | 4 | M | L | Restart drops every handle while `swarm_sessions.json` keeps stale rows |
| 5 | P2P-23 | Torrent | Explain piece length and piece count on the dossier (both are now stored) | Open | 2 | S | L | Users see only a size and hashes; `pieces`/`metaVersion` are invisible |
| 6 | P2P-37 | Swarm UX | Partial-failure summary when a channel start fails after others succeeded | Open | 3 | S | L | The form reports only the last error; already-running sessions stay but the state is unclear |
| 7 | UI-65 | API | Accept slug/non-hex record ids in `/api/model/<id>` so scripts match the UI | Bug | 2 | S | L | The dossier page falls back to `/api/catalog`, but the API still 404s the demo records |
| 8 | — (defect) | Navigation | Remove the duplicated `/swarm.html` nav link where it remains | Bug | 2 | S | L | `model.html` and `registry.html` each still render "Swarm" twice |
| 9 | — (defect) | Upload | Honour `X-Display-Name` or remove the field | Bug | 3 | S | L | The form collects a display name the server never reads |
| 10 | — (defect) | Overview | Drive the remaining hero stats from live endpoints | Bug | 2 | S | L | Record count is live; ACTIVE TRANSFERS, PER-FILE CAP and PUBLIC PEERS are still static text |
| 11 | P2P-8 | Catalog | Feed live seed/peer counts from the swarm, or label them as static | Bug | 3 | M | M | Catalog `seeders`/`leechers` are written as 0 and never updated, though the swarm API now reports real counts |
| 12 | P2P-75 | Security | Authenticate swarm control (or bind the swarm UI to loopback + operator token) | Partial | 4 | M | M | Anyone who reaches `:8787` can start torrents; admin token does not cover swarm |
| 13 | — (gap) | API | Paginate `/api/catalog` and `/api/posts` | Open | 3 | S | L | Both return the entire array; payload grows without bound |
| 14 | P2P-73 | API | Per-IP rate limit for posts, registry and swarm writes | Open | 3 | S | L | Only uploads are throttled today |
| 15 | — (defect) | Docs | Reconcile README/atlas/audit with code (cancel, draft, test count, swarm page) | Bug | 3 | S | L | Docs claim controls that do not exist and undercount the suite (12 vs 13) |

### P1 — exposure, trust and operations

| # | Ref | Area | Item | Status | Impact | Effort | Risk | Rationale |
|---|---|---|---|---|---|---|---|---|
| 16 | P2P-64 | Dependencies | Pin libtorrent/Python versions and add a lockfile or requirements file | Open | 4 | S | L | `swarm.py` imports an unpinned optional library; installs are unreproducible |
| 17 | P2P-65 | CI | CI job that runs `tests/smoke_test.py` plus syntax checks | Open | 4 | S | L | No CI config exists; regressions ship silently |
| 18 | P2P-74 | Security | CSRF/origin review for every POST route | Open | 3 | S | L | No origin check or token on posts, registry, upload, swarm |
| 19 | P2P-33 | Privacy | Log redaction policy for IPs and headers | Open | 3 | S | L | `log_message` prints client addresses verbatim |
| 20 | P2P-77 | Security | Secrets scanning in the repo/CI | Open | 2 | S | L | `MIDAS_ADMIN_TOKEN` must never be committed |
| 21 | P2P-78 | Security | Dependency audit (SCA) step | Open | 3 | S | L | Third-party surface is small but uninventoried |
| 22 | P2P-79 | Legal | Dependency license inventory | Open | 2 | S | L | A license-aware catalog should know its own licenses |
| 23 | P2P-12 | Upload | Disk-space preflight in the browser before a multi-GB upload | Partial | 3 | S | L | Server returns 507; UI only shows a generic alert after the attempt |
| 24 | P2P-85 | Trust | Takedown workflow for infringing or malicious uploads | Open | 4 | M | M | There is no way to withdraw a record once listed |
| 25 | P2P-86 | Trust | Real moderation queue backed by record status | Open | 3 | M | M | Admin "review queue" is static prose plus the event list |
| 26 | UI-36 | Trust | Report control on every record | Open | 3 | S | L | No feedback path for a bad or mislabeled listing |
| 27 | UI-38 | Trust | Document the licensing/takedown path | Open | 3 | S | L | Policy exists only as one sentence in the atlas |
| 28 | P2P-88 | Trust | Trust/verification badge derived from evidence | Open | 3 | M | M | Every record currently looks equally trustworthy |
| 29 | P2P-89 | Trust | Provenance timeline per record | Open | 3 | M | L | Events exist but are not shown per model |
| 30 | P2P-91 | Trust | Model-card template shared by upload and registration | Open | 3 | S | L | The two write paths produce different field semantics |
| 31 | UI-108 | Trust | Render source as a safe link (`rel="noopener noreferrer"`) | Open | 2 | S | L | Source is displayed as inert code today |
| 32 | UI-107 | Trust | Structured license summary block | Open | 2 | S | L | License is a single free-text string |
| 33 | P2P-29 | Privacy | IP-exposure notice on swarm and catalog, not only upload | Partial | 3 | S | L | Swarm peers and the server operator both see addresses |
| 34 | P2P-80 | Privacy | Privacy policy template covering IPs, posts and uploads | Open | 3 | S | L | No policy exists |
| 35 | P2P-82 | Privacy | Data-retention policy and enforcement | Open | 3 | S | L | Events and uploads never expire |
| 36 | P2P-84 | API | Export catalog/posts as JSON or CSV | Open | 2 | M | L | Data is trapped in one JSON file with no supported export |
| 37 | P2P-93 | Privacy | Decide and document download-count handling before adding counts | Open | 2 | S | L | Counting downloads is a privacy decision, not a UI toggle |
| 38 | P2P-28 | Security | Explain that MSE, if enabled later, is not encryption | Open | 3 | S | L | Prevents the most likely misrepresentation in this product area |
| 39 | P2P-133 | Process | Security review checklist per change | Open | 2 | S | L | No repeatable gate for a security-sensitive catalog |
| 40 | UI-169 | Security | `/.well-known/security.txt` | Open | 1 | S | L | No disclosure contact |
| 41 | — (ops) | Persistence | Tested restore drill for `midas.json` | Partial | 3 | S | L | `.bak` is written but never exercised |
| 42 | P2P-61 | Ops | systemd/launchd unit for both processes | Open | 3 | S | L | No supervised start or restart policy |
| 43 | UI-92 | Ops | Branded 500 page with a recovery path | Open | 2 | S | L | Unhandled exceptions return default HTML |
| 44 | UI-94 | Ops | Explicit timeout message and retry | Open | 2 | S | L | Fetch timeouts surface as generic errors |
| 45 | P2P-38 | Reliability | Retry with backoff for transient API/swarm failures | Open | 3 | S | L | Polling gives up on one failed request |
| 46 | P2P-39 | Reliability | `cache: 'no-store'` on the 3-second swarm poll | Open | 3 | S | L | A cached 200 can freeze the channel list |
| 47 | P2P-40 | Reliability | Last-updated timestamp for swarm and admin panels | Open | 2 | S | L | No freshness signal on either dashboard |
| 48 | P2P-34 | Swarm UX | Tooltip explaining seeds/peers/speeds | Open | 2 | S | L | Numbers are presented without meaning |
| 49 | P2P-26 | Swarm UX | Explain quota and 429 before the request | Open | 3 | S | L | Rejections arrive without context |
| 50 | P2P-31 | Abuse | Abuse/DRDoS report channel | Open | 3 | M | M | Required before any public swarm exposure |

### P2 — capability and UX

| # | Ref | Area | Item | Status | Impact | Effort | Risk | Rationale |
|---|---|---|---|---|---|---|---|---|
| 51 | P2P-1 | Torrent | Torrent-mode selector in the upload and registration UI, wired to `X-Torrent-Mode` | Partial | 3 | S | L | The server generates v1/v2/hybrid but nothing in the browser can choose; no test covers v2 output |
| 52 | P2P-3 | Torrent | Per-file hash verification against the metainfo | Open | 3 | M | M | Complements the Rust hasher; v2 metainfo already stores per-file Merkle roots to check against |
| 53 | P2P-2 | Torrent | Merkle-root display on the dossier (v2/hybrid only) | Open | 3 | S | L | Roots are stored in the record (`merkleRoots`) but rendered nowhere |
| 54 | P2P-24 | Torrent | Block-level corruption report | Open | 3 | L | M | Needs libtorrent block APIs; v2 gives the 16 KiB granularity to work with |
| 55 | P2P-25 | Torrent | Identify and ban bad peers | Open | 2 | L | M | Anti-abuse benefit, high complexity |
| 56 | P2P-6 | Swarm | Tracker health indicator | Open | 3 | M | M | Generated torrents have no tracker; the UI should say so |
| 57 | P2P-7 | Swarm | Peer-source breakdown (tracker/DHT/LSD) | Open | 3 | M | M | Makes "0 peers" diagnosable |
| 58 | P2P-5 | Swarm | DHT peer-source label | Open | 2 | S | L | Cheap clarity win once status fields are exposed |
| 59 | P2P-9 | Swarm | Estimated completion time for leeches | Open | 2 | S | L | Only meaningful with a real transfer |
| 60 | P2P-10 | Swarm | Resume-point display | Open | 3 | S | L | Pairs with download resume (row 90) |
| 61 | P2P-11 | Swarm | Partial-file cleanup notice | Open | 2 | S | L | Leech dirs persist after stop |
| 62 | P2P-14 | Policy | Seeding ratio goal wired to settings | Open | 3 | M | M | Settings exist but nothing enforces or reports them |
| 63 | P2P-15 | Swarm | Stop/start-all control | Open | 3 | M | M | Depends on the DELETE fix (row 1) |
| 64 | P2P-18 | Swarm | Magnet-link import | Open | 3 | M | M | Natural entry point for external swarms |
| 65 | P2P-20 | Swarm | Torrent-file drag and drop | Open | 2 | S | L | Removes manual path typing |
| 66 | P2P-19 | Swarm | Web-seed fallback | Open | 2 | L | M | Requires a trusted HTTP mirror policy |
| 67 | P2P-30 | Swarm | NAT/port-mapping status | Open | 3 | M | M | Explains unreachable peers |
| 68 | P2P-56 | Swarm | Shareable read-only swarm view | Open | 3 | M | L | Useful for support without exposing controls |
| 69 | P2P-60 | Ops | CLI for channel control | Open | 3 | M | L | Scriptable start/stop without the browser |
| 70 | P2P-47 | Upload | Cancel in-flight upload with confirmation | Open | 3 | M | L | README already claims it |
| 71 | P2P-48 | Upload | Draft autosave for upload metadata | Partial | 2 | S | L | Docs claim it; nothing persists |
| 72 | P2P-49 | Swarm UX | Keyboard shortcut for start/stop | Open | 2 | S | L | Low-cost operator speed |
| 73 | P2P-51 | Accessibility | `aria-live` announcements for transfer state changes | Open | 3 | S | L | Screen readers get no updates from the 3-second poll |
| 74 | P2P-53 | Accessibility | High-contrast mode | Open | 2 | M | L | Gold-on-black is low-contrast in places |
| 75 | P2P-54 | Accessibility | Text-size selector | Open | 2 | S | L | No user scaling beyond browser zoom |
| 76 | P2P-55 | Accessibility | Print stylesheet for dossiers | Open | 2 | S | L | Records are meant to be cited |
| 77 | UI-42 | Accessibility | Skip-to-content link | Open | 3 | S | L | Every page has a long nav |
| 78 | UI-43 | Navigation | Breadcrumb trail | Open | 2 | S | L | Dossier and console lack position cues |
| 79 | UI-44 | Navigation | Command-palette search | Open | 2 | M | L | Scales better than the single catalog input |
| 80 | UI-45 | Library | Saved favorites | Open | 2 | M | L | Requires local storage semantics and privacy copy |
| 81 | UI-60 | Trust | Hash verification panel (paste a digest, compare) | Open | 3 | M | M | Hashes are shown but not checkable in the UI |
| 82 | UI-61 | Torrent | Torrent info panel (piece size, file count, trackers) | Open | 2 | S | L | Metainfo facts are invisible after upload |
| 83 | UI-70 | Accessibility | Focus trap for any modal flow | Open | 2 | S | L | No modals today; needed before adding any |
| 84 | UI-79 | Ops | Audit-trail viewer over `events` | Open | 2 | S | L | Admin shows only 10 events |
| 85 | UI-80 | Data | CSV export of catalog records | Open | 3 | S | L | Researchers need spreadsheets |
| 86 | UI-81 | Data | JSON export of catalog records | Open | 3 | S | L | Machine-readable mirror of the index |
| 87 | UI-86 | Performance | gzip/deflate for text responses | Open | 3 | S | L | No compression anywhere; HTML/CSS/JS ship raw |
| 88 | UI-85 | Performance | Explicit cache policy per asset class | Open | 3 | S | L | Static assets are uncached; JSON is no-store |
| 89 | UI-175 | Resilience | Offline/unreachable page with retry | Open | 1 | S | L | Local service restarts are common |
| 90 | UI-179 | Transfer | HTTP Range support for `/api/file/<id>` | Open | 4 | M | M | Direct downloads cannot resume; multi-GB files suffer |
| 91 | UI-106 | Trust | Downloadable manifest (hash list) per record | Open | 3 | S | L | Rust hasher exists offline; nothing links it to a record |
| 92 | UI-128 | Upload | Size-limit preview and remaining-quota display | Open | 3 | S | L | Prevents doomed uploads |
| 93 | UI-136 | Storage | Storage-usage display from `/api/stats` | Open | 3 | S | L | `totalBytes` is computed but never shown |
| 94 | UI-20 | Upload | Quota explanation with reset window | Open | 3 | S | L | 429 is the only feedback today |
| 95 | UI-5 | Catalog | Filter chips for active filters | Open | 3 | S | L | Filters are invisible once set |
| 96 | UI-6 | Catalog | Secondary sort (name/size/date) | Open | 2 | S | L | Insertion order is the only order |
| 97 | UI-105 | Trust | Checksum-verify action against the stored digest | Open | 3 | M | M | Depends on row 90 for large files |
| 98 | UI-146 | Ops | Build/version stamp in the footer | Open | 2 | S | L | No way to tell which build a node runs |
| 99 | UI-148 | Docs | Link the shipped docs from the nav/footer | Open | 3 | S | L | SPEC/AUDIT exist but are unreachable from the app |
| 100 | P2P-126 | QA | Playwright smoke test for catalog, upload and swarm pages | Open | 3 | M | L | All coverage today is HTTP-level; UI regressions are invisible |

## 3. Ranking caveats

- Rows 1–15 are small but block the demo: four of them are one-line proxy/UI fixes, not features.
- Rows 16–17 (pin dependencies, add CI) are prerequisites for trusting any later "done" claim.
- Row 90 (Range) is ranked in P2 only because the product is local; on any real network it is P1.
- Rows 51–55 (v2/Merkle/block-level) are real work but low value until a public swarm exists.
- Row 12 and 24–28 are the gate between "prototype" and "exposed service"; they are deliberately
  above most UX work.

## 4. Verified as already satisfied — do not schedule

These backlog ideas are present in the current build; scheduling them would duplicate work.

| Backlog ref | Idea | Where |
|---|---|---|
| UI-1, UI-13 | Skeleton loading states | `web/assets/midas.js` `loadCatalog` skeleton grid |
| UI-2 | Empty/no-match state | `NO MATCHES IN THIS INDEX` |
| UI-7 | Pagination + load-more | 6 per page, `#load-more` |
| UI-8 | Copy-to-clipboard | Dossier hash copy buttons |
| UI-9, UI-64 | Shareable URL state / filter persistence | `URLSearchParams` + `history.replaceState` |
| UI-17 | Human-readable byte formatting | `human_size()` / `fmt()` |
| UI-22 | Admin token prompt | `loadAdmin()` 401 branch |
| UI-24 | Backup before state overwrite | `midas.json.bak` |
| UI-25 | 429 with retry hint | `Retry-After: 60` |
| UI-26 | CSP + framing headers | `server.py` static branch |
| UI-30, P2P-52 | `prefers-reduced-motion` | Sparkles guard + CSS media query |
| UI-40 | Gold glitter backdrop | `initSparkles()` |
| UI-41 | Canonical gold/obsidian palette | `midas.css` tokens |
| UI-63 | Record status pill | Catalog tags / status text |
| UI-91 | 404 with next steps | `web/404.html` |
| UI-116 | Token storage warning | Admin notice |
| UI-121 | Token-id display | `registry.html` rows |
| P2P-21 | Infohash paste field | `#target` accepts a 40-hex infohash |
| P2P-50 | Visible focus state | `midas.css` `:focus-visible` |
| P2P-58 | JSON status endpoint | `GET /api/swarm` |
| P2P-62 | Healthcheck endpoint | `GET /health`, `GET /api/health` |

## 5. Deliberately not scheduled

The backlog asks for wallet, chain, mint, transfer and encryption placeholders (UI-118 to UI-123,
UI-182 to UI-186, and the "blockchain and tokens" category). Building mocks would make the
UI imply capabilities the repository does not have, which contradicts `docs/SPEC.md` §10 and the
registry page's own disclaimers. Revisit only with a chain choice, token standard, threat model and
legal review. Likewise `P2P-94` (waitlist) and `P2P-57` (embed widget) are premature for a
loopback prototype.

## 6. Coverage

- 100 rows cover **93 distinct backlog ideas** (about 30% of the 314) plus **7 defects/gaps that no
  backlog row describes**: the missing DELETE proxy, the duplicated nav link, the ignored display
  name, the hard-coded hero stats, the doc drift, the untested restore drill, and unbounded catalog
  and post payloads.
- The remaining ~220 ideas are lower-value variants of the same themes (theme toggles, social
  cards, comparison views, embed widgets) and should stay parked until P0/P1 are closed.
- Recommended execution order: rows 1–15 in one pass with a regression test per fix, then 16–17,
  then 18–50 as exposure work, then P2 by area.

## 7. Closed during triage — verified fixed, do not schedule

The tree changed while this document was written. These rows were scored against an earlier state
and have since been fixed in the code; the numbering above has been re-pointed to the next-best
idea in each slot.

| Original idea | Evidence it is fixed |
|---|---|
| Swarm page reported ONLINE for an unreachable service | `web/assets/page-swarm.js` now detects non-2xx `/api/swarm`, shows an offline state and a retry button |
| One `lt.session()` per torrent on a fixed port 6881 | `swarm.py` keeps one process-wide session and picks a free loopback port (`SWARM_LISTEN_PORT` overrides) — e2e runs two sessions concurrently |
| Leech could not resolve a seed (404) | `swarm.py` `do_seed` writes a v1 `.torrent` into `data/torrents`; e2e leech completes with SHA-256 match on all files |
| Upload duplicate (HTTP 200) treated as failure | `web/assets/page-upload.js` accepts 200 and reports the existing record |
| Dossier 404 for slug-type record ids | `loadModel()` falls back to `GET /api/catalog`; demo records now open |
| v1-only metadata | `server.py` generates v1, v2 (BEP 52) and hybrid with `X-Torrent-Mode` / `MIDAS_TORRENT_MODE` and v1 fallback |
| Stale swarm status (`state: "unknown"`) | `status_json` reports real libtorrent state, rates, connections and errors |
| Corrupt `midas.json` crashed the server at import | `load_state()` recovers from `.bak` and keeps `.json.corrupt` |
| Admin routes open on any bind | non-loopback bind without `MIDAS_ADMIN_TOKEN` now returns 403 |
| Audit understated test coverage | this file records 13 smoke tests and 15 swarm e2e checks |

