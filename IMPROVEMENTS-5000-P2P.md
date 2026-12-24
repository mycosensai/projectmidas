# Project Midas — 5,000 implementation opportunities (P2P, wallets, UI/UX)

Research basis: docs/RESEARCH-BRIEF.md (BEP 3/5/14/29/37/52, libtorrent 2.1.x, WalletConnect docs, WOOT '15 DRDoS, MSE identifiability analysis, BTT white paper).
Status key: `[x]` implemented in this repository · `[ ]` planned. This file is a backlog, not a shipping log.

## Already implemented in this build (outside the 5,000)

- [x] v1 torrent metadata generation with SHA-256/SHA-1 piece hashing and atomic state writes.
- [x] Swarm control service with seed/leech sessions, status, and stop (local, in-memory handles).
- [x] Off-chain registry with EVM address validation and explicit non-chain labeling.
- [x] Upload hardening: allowlist, magic bytes, dedupe, quota, 415/507/429, atomic writes.
- [x] Gold-on-black obsidian theme with descending gold glitter and reduced-motion support.
- [x] Catalog filters/search/URL state, dossier hashes, upload progress, admin token prompt.

Implemented outside the table: 6. Table rows marked [x]: 0. Planned: 5000.

| # | Status | Implementation opportunity |
|---|---|---|
| 1 | [ ] | BitTorrent core protocol: add a v1/v2/hybrid metadata selector |
| 2 | [ ] | BitTorrent core protocol: add a Merkle root display |
| 3 | [ ] | BitTorrent core protocol: add a per-file hash verification |
| 4 | [ ] | BitTorrent core protocol: add a cross-torrent dedup check |
| 5 | [ ] | BitTorrent core protocol: add a DHT peer-source label |
| 6 | [ ] | BitTorrent core protocol: add a tracker health indicator |
| 7 | [ ] | BitTorrent core protocol: add a peer-source breakdown (tracker/DHT/LSD) |
| 8 | [ ] | BitTorrent core protocol: add a swarm availability score |
| 9 | [ ] | BitTorrent core protocol: add an estimated completion time |
| 10 | [ ] | BitTorrent core protocol: add a resume-point display |
| 11 | [ ] | BitTorrent core protocol: add a partial-file cleanup notice |
| 12 | [ ] | BitTorrent core protocol: add a disk-space preflight |
| 13 | [ ] | BitTorrent core protocol: add a scheduler priority explainer |
| 14 | [ ] | BitTorrent core protocol: add a seeding-ratio goal |
| 15 | [ ] | BitTorrent core protocol: add a stop/start-all control |
| 16 | [ ] | BitTorrent core protocol: add a session health check |
| 17 | [ ] | BitTorrent core protocol: add a reconnect-after-restart flow |
| 18 | [ ] | BitTorrent core protocol: add a magnet link import |
| 19 | [ ] | BitTorrent core protocol: add a web-seed fallback |
| 20 | [ ] | BitTorrent core protocol: add a torrent-file drag/drop |
| 21 | [ ] | BitTorrent core protocol: add a infohash paste field |
| 22 | [ ] | BitTorrent core protocol: add a torrent-size estimate |
| 23 | [ ] | BitTorrent core protocol: add a piece-size explanation |
| 24 | [ ] | BitTorrent core protocol: add a block-level corruption report |
| 25 | [ ] | BitTorrent core protocol: add a bad-peer identification |
| 26 | [ ] | BitTorrent core protocol: add a rate-limit explainer |
| 27 | [ ] | BitTorrent core protocol: add a uTP vs TCP toggle |
| 28 | [ ] | BitTorrent core protocol: add an encryption-mode explainer |
| 29 | [ ] | BitTorrent core protocol: add a privacy notice for IP exposure |
| 30 | [ ] | BitTorrent core protocol: add a NAT/port-mapping status |
| 31 | [ ] | BitTorrent core protocol: add a DDoS/abuse report path |
| 32 | [ ] | BitTorrent core protocol: add a rate limit per IP |
| 33 | [ ] | BitTorrent core protocol: add a logging redaction policy |
| 34 | [ ] | BitTorrent core protocol: add a swarm status tooltip |
| 35 | [ ] | BitTorrent core protocol: add a loading skeleton for swarm data |
| 36 | [ ] | BitTorrent core protocol: add an empty state for no peers |
| 37 | [ ] | BitTorrent core protocol: add a partial-failure summary |
| 38 | [ ] | BitTorrent core protocol: add a retry with backoff |
| 39 | [ ] | BitTorrent core protocol: add a cache-busting refresh |
| 40 | [ ] | BitTorrent core protocol: add a last-updated timestamp |
| 41 | [ ] | BitTorrent core protocol: add a source-to-record provenance link |
| 42 | [ ] | BitTorrent core protocol: add a license summary block |
| 43 | [ ] | BitTorrent core protocol: add a source-quality score |
| 44 | [ ] | BitTorrent core protocol: add a duplicate-upload notice |
| 45 | [ ] | BitTorrent core protocol: add a quota and size preflight |
| 46 | [ ] | BitTorrent core protocol: add a progress label with units |
| 47 | [ ] | BitTorrent core protocol: add a cancel-with-confirmation |
| 48 | [ ] | BitTorrent core protocol: add a draft autosave |
| 49 | [ ] | BitTorrent core protocol: add a keyboard shortcut for start/stop |
| 50 | [ ] | BitTorrent core protocol: add a focus-visible state for controls |
| 51 | [ ] | BitTorrent core protocol: add a screen-reader announcement for status changes |
| 52 | [ ] | BitTorrent core protocol: add a reduced-motion variant |
| 53 | [ ] | BitTorrent core protocol: add a high-contrast mode |
| 54 | [ ] | BitTorrent core protocol: add a text-size selector |
| 55 | [ ] | BitTorrent core protocol: add a print stylesheet |
| 56 | [ ] | BitTorrent core protocol: add a shareable swarm view |
| 57 | [ ] | BitTorrent core protocol: add an embed widget |
| 58 | [ ] | BitTorrent core protocol: add a JSON status endpoint |
| 59 | [ ] | BitTorrent core protocol: add a webhook on state change |
| 60 | [ ] | BitTorrent core protocol: add a CLI for channel control |
| 61 | [ ] | BitTorrent core protocol: add a systemd unit |
| 62 | [ ] | BitTorrent core protocol: add a healthcheck endpoint |
| 63 | [ ] | BitTorrent core protocol: add a backup/restore for session metadata |
| 64 | [ ] | BitTorrent core protocol: add a dependency pin and lockfile |
| 65 | [ ] | BitTorrent core protocol: add a CI test for metadata roundtrip |
| 66 | [ ] | BitTorrent core protocol: add a fuzz test for torrent parsers |
| 67 | [ ] | BitTorrent core protocol: add a stress test for many peers |
| 68 | [ ] | BitTorrent core protocol: add a load test for large files |
| 69 | [ ] | BitTorrent core protocol: add a benchmark harness |
| 70 | [ ] | BitTorrent core protocol: add a cost model for bandwidth |
| 71 | [ ] | BitTorrent core protocol: add a caching policy for torrent metadata |
| 72 | [ ] | BitTorrent core protocol: add a CDN-friendly static path |
| 73 | [ ] | BitTorrent core protocol: add a rate limit for API writes |
| 74 | [ ] | BitTorrent core protocol: add a CSRF review |
| 75 | [ ] | BitTorrent core protocol: add an auth review for admin |
| 76 | [ ] | BitTorrent core protocol: add a token rotation plan |
| 77 | [ ] | BitTorrent core protocol: add a secrets-scanning step |
| 78 | [ ] | BitTorrent core protocol: add a dependency-audit step |
| 79 | [ ] | BitTorrent core protocol: add a license-scan step |
| 80 | [ ] | BitTorrent core protocol: add a privacy-policy template |
| 81 | [ ] | BitTorrent core protocol: add a cookie/consent flow |
| 82 | [ ] | BitTorrent core protocol: add a data-retention policy |
| 83 | [ ] | BitTorrent core protocol: add a deletion flow |
| 84 | [ ] | BitTorrent core protocol: add an export-your-data flow |
| 85 | [ ] | BitTorrent core protocol: add a takedown workflow |
| 86 | [ ] | BitTorrent core protocol: add a moderation queue |
| 87 | [ ] | BitTorrent core protocol: add a reputation score |
| 88 | [ ] | BitTorrent core protocol: add a trust badge logic |
| 89 | [ ] | BitTorrent core protocol: add a provenance timeline |
| 90 | [ ] | BitTorrent core protocol: add a source-linking rule |
| 91 | [ ] | BitTorrent core protocol: add a model-card template |
| 92 | [ ] | BitTorrent core protocol: add a license-citation helper |
| 93 | [ ] | BitTorrent core protocol: add a download-count privacy note |
| 94 | [ ] | BitTorrent core protocol: add a waitlist or invite rule |
| 95 | [ ] | BitTorrent core protocol: add a beta-feedback channel |
| 96 | [ ] | BitTorrent core protocol: add a changelog |
| 97 | [ ] | BitTorrent core protocol: add a roadmap |
| 98 | [ ] | BitTorrent core protocol: add a docs index |
| 99 | [ ] | BitTorrent core protocol: add a troubleshooting guide |
| 100 | [ ] | BitTorrent core protocol: add a status page |
| 101 | [ ] | BitTorrent core protocol: add a support contact |
| 102 | [ ] | BitTorrent core protocol: add a bug-report template |
| 103 | [ ] | BitTorrent core protocol: add a feature-request template |
| 104 | [ ] | BitTorrent core protocol: add a localization pass |
| 105 | [ ] | BitTorrent core protocol: add a right-to-left layout check |
| 106 | [ ] | BitTorrent core protocol: add a mobile-first layout |
| 107 | [ ] | BitTorrent core protocol: add a tablet layout check |
| 108 | [ ] | BitTorrent core protocol: add a low-end device test |
| 109 | [ ] | BitTorrent core protocol: add a slow-3G test |
| 110 | [ ] | BitTorrent core protocol: add a no-JS fallback |
| 111 | [ ] | BitTorrent core protocol: add a reduced-feature mode |
| 112 | [ ] | BitTorrent core protocol: add a print/download view |
| 113 | [ ] | BitTorrent core protocol: add a dark/light toggle |
| 114 | [ ] | BitTorrent core protocol: add a canonical palette audit |
| 115 | [ ] | BitTorrent core protocol: add a spacing-scale audit |
| 116 | [ ] | BitTorrent core protocol: add a type-scale audit |
| 117 | [ ] | BitTorrent core protocol: add a contrast audit |
| 118 | [ ] | BitTorrent core protocol: add an icon audit |
| 119 | [ ] | BitTorrent core protocol: add a focus-order audit |
| 120 | [ ] | BitTorrent core protocol: add a zoom-200% check |
| 121 | [ ] | BitTorrent core protocol: add a reduced-motion audit |
| 122 | [ ] | BitTorrent core protocol: add a performance budget |
| 123 | [ ] | BitTorrent core protocol: add a bundle-size budget |
| 124 | [ ] | BitTorrent core protocol: add a caching budget |
| 125 | [ ] | BitTorrent core protocol: add a lighthouse gate |
| 126 | [ ] | BitTorrent core protocol: add a playwright smoke test |
| 127 | [ ] | BitTorrent core protocol: add a visual-regression gate |
| 128 | [ ] | BitTorrent core protocol: add a design-token test |
| 129 | [ ] | BitTorrent core protocol: add a copy-review pass |
| 130 | [ ] | BitTorrent core protocol: add a tone-of-voice review |
| 131 | [ ] | BitTorrent core protocol: add a legal-review checklist |
| 132 | [ ] | BitTorrent core protocol: add a privacy-review checklist |
| 133 | [ ] | BitTorrent core protocol: add a security-review checklist |
| 134 | [ ] | BitTorrent core protocol: add an accessibility review |
| 135 | [ ] | BitTorrent core protocol: add a user-testing plan |
| 136 | [ ] | BitTorrent core protocol: add a usability test script |
| 137 | [ ] | BitTorrent core protocol: add a feedback loop |
| 138 | [ ] | Tracker and peer discovery: add a v1/v2/hybrid metadata selector |
| 139 | [ ] | Tracker and peer discovery: add a Merkle root display |
| 140 | [ ] | Tracker and peer discovery: add a per-file hash verification |
| 141 | [ ] | Tracker and peer discovery: add a cross-torrent dedup check |
| 142 | [ ] | Tracker and peer discovery: add a DHT peer-source label |
| 143 | [ ] | Tracker and peer discovery: add a tracker health indicator |
| 144 | [ ] | Tracker and peer discovery: add a peer-source breakdown (tracker/DHT/LSD) |
| 145 | [ ] | Tracker and peer discovery: add a swarm availability score |
| 146 | [ ] | Tracker and peer discovery: add an estimated completion time |
| 147 | [ ] | Tracker and peer discovery: add a resume-point display |
| 148 | [ ] | Tracker and peer discovery: add a partial-file cleanup notice |
| 149 | [ ] | Tracker and peer discovery: add a disk-space preflight |
| 150 | [ ] | Tracker and peer discovery: add a scheduler priority explainer |
| 151 | [ ] | Tracker and peer discovery: add a seeding-ratio goal |
| 152 | [ ] | Tracker and peer discovery: add a stop/start-all control |
| 153 | [ ] | Tracker and peer discovery: add a session health check |
| 154 | [ ] | Tracker and peer discovery: add a reconnect-after-restart flow |
| 155 | [ ] | Tracker and peer discovery: add a magnet link import |
| 156 | [ ] | Tracker and peer discovery: add a web-seed fallback |
| 157 | [ ] | Tracker and peer discovery: add a torrent-file drag/drop |
| 158 | [ ] | Tracker and peer discovery: add a infohash paste field |
| 159 | [ ] | Tracker and peer discovery: add a torrent-size estimate |
| 160 | [ ] | Tracker and peer discovery: add a piece-size explanation |
| 161 | [ ] | Tracker and peer discovery: add a block-level corruption report |
| 162 | [ ] | Tracker and peer discovery: add a bad-peer identification |
| 163 | [ ] | Tracker and peer discovery: add a rate-limit explainer |
| 164 | [ ] | Tracker and peer discovery: add a uTP vs TCP toggle |
| 165 | [ ] | Tracker and peer discovery: add an encryption-mode explainer |
| 166 | [ ] | Tracker and peer discovery: add a privacy notice for IP exposure |
| 167 | [ ] | Tracker and peer discovery: add a NAT/port-mapping status |
| 168 | [ ] | Tracker and peer discovery: add a DDoS/abuse report path |
| 169 | [ ] | Tracker and peer discovery: add a rate limit per IP |
| 170 | [ ] | Tracker and peer discovery: add a logging redaction policy |
| 171 | [ ] | Tracker and peer discovery: add a swarm status tooltip |
| 172 | [ ] | Tracker and peer discovery: add a loading skeleton for swarm data |
| 173 | [ ] | Tracker and peer discovery: add an empty state for no peers |
| 174 | [ ] | Tracker and peer discovery: add a partial-failure summary |
| 175 | [ ] | Tracker and peer discovery: add a retry with backoff |
| 176 | [ ] | Tracker and peer discovery: add a cache-busting refresh |
| 177 | [ ] | Tracker and peer discovery: add a last-updated timestamp |
| 178 | [ ] | Tracker and peer discovery: add a source-to-record provenance link |
| 179 | [ ] | Tracker and peer discovery: add a license summary block |
| 180 | [ ] | Tracker and peer discovery: add a source-quality score |
| 181 | [ ] | Tracker and peer discovery: add a duplicate-upload notice |
| 182 | [ ] | Tracker and peer discovery: add a quota and size preflight |
| 183 | [ ] | Tracker and peer discovery: add a progress label with units |
| 184 | [ ] | Tracker and peer discovery: add a cancel-with-confirmation |
| 185 | [ ] | Tracker and peer discovery: add a draft autosave |
| 186 | [ ] | Tracker and peer discovery: add a keyboard shortcut for start/stop |
| 187 | [ ] | Tracker and peer discovery: add a focus-visible state for controls |
| 188 | [ ] | Tracker and peer discovery: add a screen-reader announcement for status changes |
| 189 | [ ] | Tracker and peer discovery: add a reduced-motion variant |
| 190 | [ ] | Tracker and peer discovery: add a high-contrast mode |
| 191 | [ ] | Tracker and peer discovery: add a text-size selector |
| 192 | [ ] | Tracker and peer discovery: add a print stylesheet |
| 193 | [ ] | Tracker and peer discovery: add a shareable swarm view |
| 194 | [ ] | Tracker and peer discovery: add an embed widget |
| 195 | [ ] | Tracker and peer discovery: add a JSON status endpoint |
| 196 | [ ] | Tracker and peer discovery: add a webhook on state change |
| 197 | [ ] | Tracker and peer discovery: add a CLI for channel control |
| 198 | [ ] | Tracker and peer discovery: add a systemd unit |
| 199 | [ ] | Tracker and peer discovery: add a healthcheck endpoint |
| 200 | [ ] | Tracker and peer discovery: add a backup/restore for session metadata |
| 201 | [ ] | Tracker and peer discovery: add a dependency pin and lockfile |
| 202 | [ ] | Tracker and peer discovery: add a CI test for metadata roundtrip |
| 203 | [ ] | Tracker and peer discovery: add a fuzz test for torrent parsers |
| 204 | [ ] | Tracker and peer discovery: add a stress test for many peers |
| 205 | [ ] | Tracker and peer discovery: add a load test for large files |
| 206 | [ ] | Tracker and peer discovery: add a benchmark harness |
| 207 | [ ] | Tracker and peer discovery: add a cost model for bandwidth |
| 208 | [ ] | Tracker and peer discovery: add a caching policy for torrent metadata |
| 209 | [ ] | Tracker and peer discovery: add a CDN-friendly static path |
| 210 | [ ] | Tracker and peer discovery: add a rate limit for API writes |
| 211 | [ ] | Tracker and peer discovery: add a CSRF review |
| 212 | [ ] | Tracker and peer discovery: add an auth review for admin |
| 213 | [ ] | Tracker and peer discovery: add a token rotation plan |
| 214 | [ ] | Tracker and peer discovery: add a secrets-scanning step |
| 215 | [ ] | Tracker and peer discovery: add a dependency-audit step |
| 216 | [ ] | Tracker and peer discovery: add a license-scan step |
| 217 | [ ] | Tracker and peer discovery: add a privacy-policy template |
| 218 | [ ] | Tracker and peer discovery: add a cookie/consent flow |
| 219 | [ ] | Tracker and peer discovery: add a data-retention policy |
| 220 | [ ] | Tracker and peer discovery: add a deletion flow |
| 221 | [ ] | Tracker and peer discovery: add an export-your-data flow |
| 222 | [ ] | Tracker and peer discovery: add a takedown workflow |
| 223 | [ ] | Tracker and peer discovery: add a moderation queue |
| 224 | [ ] | Tracker and peer discovery: add a reputation score |
| 225 | [ ] | Tracker and peer discovery: add a trust badge logic |
| 226 | [ ] | Tracker and peer discovery: add a provenance timeline |
| 227 | [ ] | Tracker and peer discovery: add a source-linking rule |
| 228 | [ ] | Tracker and peer discovery: add a model-card template |
| 229 | [ ] | Tracker and peer discovery: add a license-citation helper |
| 230 | [ ] | Tracker and peer discovery: add a download-count privacy note |
| 231 | [ ] | Tracker and peer discovery: add a waitlist or invite rule |
| 232 | [ ] | Tracker and peer discovery: add a beta-feedback channel |
| 233 | [ ] | Tracker and peer discovery: add a changelog |
| 234 | [ ] | Tracker and peer discovery: add a roadmap |
| 235 | [ ] | Tracker and peer discovery: add a docs index |
| 236 | [ ] | Tracker and peer discovery: add a troubleshooting guide |
| 237 | [ ] | Tracker and peer discovery: add a status page |
| 238 | [ ] | Tracker and peer discovery: add a support contact |
| 239 | [ ] | Tracker and peer discovery: add a bug-report template |
| 240 | [ ] | Tracker and peer discovery: add a feature-request template |
| 241 | [ ] | Tracker and peer discovery: add a localization pass |
| 242 | [ ] | Tracker and peer discovery: add a right-to-left layout check |
| 243 | [ ] | Tracker and peer discovery: add a mobile-first layout |
| 244 | [ ] | Tracker and peer discovery: add a tablet layout check |
| 245 | [ ] | Tracker and peer discovery: add a low-end device test |
| 246 | [ ] | Tracker and peer discovery: add a slow-3G test |
| 247 | [ ] | Tracker and peer discovery: add a no-JS fallback |
| 248 | [ ] | Tracker and peer discovery: add a reduced-feature mode |
| 249 | [ ] | Tracker and peer discovery: add a print/download view |
| 250 | [ ] | Tracker and peer discovery: add a dark/light toggle |
| 251 | [ ] | Tracker and peer discovery: add a canonical palette audit |
| 252 | [ ] | Tracker and peer discovery: add a spacing-scale audit |
| 253 | [ ] | Tracker and peer discovery: add a type-scale audit |
| 254 | [ ] | Tracker and peer discovery: add a contrast audit |
| 255 | [ ] | Tracker and peer discovery: add an icon audit |
| 256 | [ ] | Tracker and peer discovery: add a focus-order audit |
| 257 | [ ] | Tracker and peer discovery: add a zoom-200% check |
| 258 | [ ] | Tracker and peer discovery: add a reduced-motion audit |
| 259 | [ ] | Tracker and peer discovery: add a performance budget |
| 260 | [ ] | Tracker and peer discovery: add a bundle-size budget |
| 261 | [ ] | Tracker and peer discovery: add a caching budget |
| 262 | [ ] | Tracker and peer discovery: add a lighthouse gate |
| 263 | [ ] | Tracker and peer discovery: add a playwright smoke test |
| 264 | [ ] | Tracker and peer discovery: add a visual-regression gate |
| 265 | [ ] | Tracker and peer discovery: add a design-token test |
| 266 | [ ] | Tracker and peer discovery: add a copy-review pass |
| 267 | [ ] | Tracker and peer discovery: add a tone-of-voice review |
| 268 | [ ] | Tracker and peer discovery: add a legal-review checklist |
| 269 | [ ] | Tracker and peer discovery: add a privacy-review checklist |
| 270 | [ ] | Tracker and peer discovery: add a security-review checklist |
| 271 | [ ] | Tracker and peer discovery: add an accessibility review |
| 272 | [ ] | Tracker and peer discovery: add a user-testing plan |
| 273 | [ ] | Tracker and peer discovery: add a usability test script |
| 274 | [ ] | Tracker and peer discovery: add a feedback loop |
| 275 | [ ] | DHT and Kademlia: add a v1/v2/hybrid metadata selector |
| 276 | [ ] | DHT and Kademlia: add a Merkle root display |
| 277 | [ ] | DHT and Kademlia: add a per-file hash verification |
| 278 | [ ] | DHT and Kademlia: add a cross-torrent dedup check |
| 279 | [ ] | DHT and Kademlia: add a DHT peer-source label |
| 280 | [ ] | DHT and Kademlia: add a tracker health indicator |
| 281 | [ ] | DHT and Kademlia: add a peer-source breakdown (tracker/DHT/LSD) |
| 282 | [ ] | DHT and Kademlia: add a swarm availability score |
| 283 | [ ] | DHT and Kademlia: add an estimated completion time |
| 284 | [ ] | DHT and Kademlia: add a resume-point display |
| 285 | [ ] | DHT and Kademlia: add a partial-file cleanup notice |
| 286 | [ ] | DHT and Kademlia: add a disk-space preflight |
| 287 | [ ] | DHT and Kademlia: add a scheduler priority explainer |
| 288 | [ ] | DHT and Kademlia: add a seeding-ratio goal |
| 289 | [ ] | DHT and Kademlia: add a stop/start-all control |
| 290 | [ ] | DHT and Kademlia: add a session health check |
| 291 | [ ] | DHT and Kademlia: add a reconnect-after-restart flow |
| 292 | [ ] | DHT and Kademlia: add a magnet link import |
| 293 | [ ] | DHT and Kademlia: add a web-seed fallback |
| 294 | [ ] | DHT and Kademlia: add a torrent-file drag/drop |
| 295 | [ ] | DHT and Kademlia: add a infohash paste field |
| 296 | [ ] | DHT and Kademlia: add a torrent-size estimate |
| 297 | [ ] | DHT and Kademlia: add a piece-size explanation |
| 298 | [ ] | DHT and Kademlia: add a block-level corruption report |
| 299 | [ ] | DHT and Kademlia: add a bad-peer identification |
| 300 | [ ] | DHT and Kademlia: add a rate-limit explainer |
| 301 | [ ] | DHT and Kademlia: add a uTP vs TCP toggle |
| 302 | [ ] | DHT and Kademlia: add an encryption-mode explainer |
| 303 | [ ] | DHT and Kademlia: add a privacy notice for IP exposure |
| 304 | [ ] | DHT and Kademlia: add a NAT/port-mapping status |
| 305 | [ ] | DHT and Kademlia: add a DDoS/abuse report path |
| 306 | [ ] | DHT and Kademlia: add a rate limit per IP |
| 307 | [ ] | DHT and Kademlia: add a logging redaction policy |
| 308 | [ ] | DHT and Kademlia: add a swarm status tooltip |
| 309 | [ ] | DHT and Kademlia: add a loading skeleton for swarm data |
| 310 | [ ] | DHT and Kademlia: add an empty state for no peers |
| 311 | [ ] | DHT and Kademlia: add a partial-failure summary |
| 312 | [ ] | DHT and Kademlia: add a retry with backoff |
| 313 | [ ] | DHT and Kademlia: add a cache-busting refresh |
| 314 | [ ] | DHT and Kademlia: add a last-updated timestamp |
| 315 | [ ] | DHT and Kademlia: add a source-to-record provenance link |
| 316 | [ ] | DHT and Kademlia: add a license summary block |
| 317 | [ ] | DHT and Kademlia: add a source-quality score |
| 318 | [ ] | DHT and Kademlia: add a duplicate-upload notice |
| 319 | [ ] | DHT and Kademlia: add a quota and size preflight |
| 320 | [ ] | DHT and Kademlia: add a progress label with units |
| 321 | [ ] | DHT and Kademlia: add a cancel-with-confirmation |
| 322 | [ ] | DHT and Kademlia: add a draft autosave |
| 323 | [ ] | DHT and Kademlia: add a keyboard shortcut for start/stop |
| 324 | [ ] | DHT and Kademlia: add a focus-visible state for controls |
| 325 | [ ] | DHT and Kademlia: add a screen-reader announcement for status changes |
| 326 | [ ] | DHT and Kademlia: add a reduced-motion variant |
| 327 | [ ] | DHT and Kademlia: add a high-contrast mode |
| 328 | [ ] | DHT and Kademlia: add a text-size selector |
| 329 | [ ] | DHT and Kademlia: add a print stylesheet |
| 330 | [ ] | DHT and Kademlia: add a shareable swarm view |
| 331 | [ ] | DHT and Kademlia: add an embed widget |
| 332 | [ ] | DHT and Kademlia: add a JSON status endpoint |
| 333 | [ ] | DHT and Kademlia: add a webhook on state change |
| 334 | [ ] | DHT and Kademlia: add a CLI for channel control |
| 335 | [ ] | DHT and Kademlia: add a systemd unit |
| 336 | [ ] | DHT and Kademlia: add a healthcheck endpoint |
| 337 | [ ] | DHT and Kademlia: add a backup/restore for session metadata |
| 338 | [ ] | DHT and Kademlia: add a dependency pin and lockfile |
| 339 | [ ] | DHT and Kademlia: add a CI test for metadata roundtrip |
| 340 | [ ] | DHT and Kademlia: add a fuzz test for torrent parsers |
| 341 | [ ] | DHT and Kademlia: add a stress test for many peers |
| 342 | [ ] | DHT and Kademlia: add a load test for large files |
| 343 | [ ] | DHT and Kademlia: add a benchmark harness |
| 344 | [ ] | DHT and Kademlia: add a cost model for bandwidth |
| 345 | [ ] | DHT and Kademlia: add a caching policy for torrent metadata |
| 346 | [ ] | DHT and Kademlia: add a CDN-friendly static path |
| 347 | [ ] | DHT and Kademlia: add a rate limit for API writes |
| 348 | [ ] | DHT and Kademlia: add a CSRF review |
| 349 | [ ] | DHT and Kademlia: add an auth review for admin |
| 350 | [ ] | DHT and Kademlia: add a token rotation plan |
| 351 | [ ] | DHT and Kademlia: add a secrets-scanning step |
| 352 | [ ] | DHT and Kademlia: add a dependency-audit step |
| 353 | [ ] | DHT and Kademlia: add a license-scan step |
| 354 | [ ] | DHT and Kademlia: add a privacy-policy template |
| 355 | [ ] | DHT and Kademlia: add a cookie/consent flow |
| 356 | [ ] | DHT and Kademlia: add a data-retention policy |
| 357 | [ ] | DHT and Kademlia: add a deletion flow |
| 358 | [ ] | DHT and Kademlia: add an export-your-data flow |
| 359 | [ ] | DHT and Kademlia: add a takedown workflow |
| 360 | [ ] | DHT and Kademlia: add a moderation queue |
| 361 | [ ] | DHT and Kademlia: add a reputation score |
| 362 | [ ] | DHT and Kademlia: add a trust badge logic |
| 363 | [ ] | DHT and Kademlia: add a provenance timeline |
| 364 | [ ] | DHT and Kademlia: add a source-linking rule |
| 365 | [ ] | DHT and Kademlia: add a model-card template |
| 366 | [ ] | DHT and Kademlia: add a license-citation helper |
| 367 | [ ] | DHT and Kademlia: add a download-count privacy note |
| 368 | [ ] | DHT and Kademlia: add a waitlist or invite rule |
| 369 | [ ] | DHT and Kademlia: add a beta-feedback channel |
| 370 | [ ] | DHT and Kademlia: add a changelog |
| 371 | [ ] | DHT and Kademlia: add a roadmap |
| 372 | [ ] | DHT and Kademlia: add a docs index |
| 373 | [ ] | DHT and Kademlia: add a troubleshooting guide |
| 374 | [ ] | DHT and Kademlia: add a status page |
| 375 | [ ] | DHT and Kademlia: add a support contact |
| 376 | [ ] | DHT and Kademlia: add a bug-report template |
| 377 | [ ] | DHT and Kademlia: add a feature-request template |
| 378 | [ ] | DHT and Kademlia: add a localization pass |
| 379 | [ ] | DHT and Kademlia: add a right-to-left layout check |
| 380 | [ ] | DHT and Kademlia: add a mobile-first layout |
| 381 | [ ] | DHT and Kademlia: add a tablet layout check |
| 382 | [ ] | DHT and Kademlia: add a low-end device test |
| 383 | [ ] | DHT and Kademlia: add a slow-3G test |
| 384 | [ ] | DHT and Kademlia: add a no-JS fallback |
| 385 | [ ] | DHT and Kademlia: add a reduced-feature mode |
| 386 | [ ] | DHT and Kademlia: add a print/download view |
| 387 | [ ] | DHT and Kademlia: add a dark/light toggle |
| 388 | [ ] | DHT and Kademlia: add a canonical palette audit |
| 389 | [ ] | DHT and Kademlia: add a spacing-scale audit |
| 390 | [ ] | DHT and Kademlia: add a type-scale audit |
| 391 | [ ] | DHT and Kademlia: add a contrast audit |
| 392 | [ ] | DHT and Kademlia: add an icon audit |
| 393 | [ ] | DHT and Kademlia: add a focus-order audit |
| 394 | [ ] | DHT and Kademlia: add a zoom-200% check |
| 395 | [ ] | DHT and Kademlia: add a reduced-motion audit |
| 396 | [ ] | DHT and Kademlia: add a performance budget |
| 397 | [ ] | DHT and Kademlia: add a bundle-size budget |
| 398 | [ ] | DHT and Kademlia: add a caching budget |
| 399 | [ ] | DHT and Kademlia: add a lighthouse gate |
| 400 | [ ] | DHT and Kademlia: add a playwright smoke test |
| 401 | [ ] | DHT and Kademlia: add a visual-regression gate |
| 402 | [ ] | DHT and Kademlia: add a design-token test |
| 403 | [ ] | DHT and Kademlia: add a copy-review pass |
| 404 | [ ] | DHT and Kademlia: add a tone-of-voice review |
| 405 | [ ] | DHT and Kademlia: add a legal-review checklist |
| 406 | [ ] | DHT and Kademlia: add a privacy-review checklist |
| 407 | [ ] | DHT and Kademlia: add a security-review checklist |
| 408 | [ ] | DHT and Kademlia: add an accessibility review |
| 409 | [ ] | DHT and Kademlia: add a user-testing plan |
| 410 | [ ] | DHT and Kademlia: add a usability test script |
| 411 | [ ] | DHT and Kademlia: add a feedback loop |
| 412 | [ ] | Local peer discovery: add a v1/v2/hybrid metadata selector |
| 413 | [ ] | Local peer discovery: add a Merkle root display |
| 414 | [ ] | Local peer discovery: add a per-file hash verification |
| 415 | [ ] | Local peer discovery: add a cross-torrent dedup check |
| 416 | [ ] | Local peer discovery: add a DHT peer-source label |
| 417 | [ ] | Local peer discovery: add a tracker health indicator |
| 418 | [ ] | Local peer discovery: add a peer-source breakdown (tracker/DHT/LSD) |
| 419 | [ ] | Local peer discovery: add a swarm availability score |
| 420 | [ ] | Local peer discovery: add an estimated completion time |
| 421 | [ ] | Local peer discovery: add a resume-point display |
| 422 | [ ] | Local peer discovery: add a partial-file cleanup notice |
| 423 | [ ] | Local peer discovery: add a disk-space preflight |
| 424 | [ ] | Local peer discovery: add a scheduler priority explainer |
| 425 | [ ] | Local peer discovery: add a seeding-ratio goal |
| 426 | [ ] | Local peer discovery: add a stop/start-all control |
| 427 | [ ] | Local peer discovery: add a session health check |
| 428 | [ ] | Local peer discovery: add a reconnect-after-restart flow |
| 429 | [ ] | Local peer discovery: add a magnet link import |
| 430 | [ ] | Local peer discovery: add a web-seed fallback |
| 431 | [ ] | Local peer discovery: add a torrent-file drag/drop |
| 432 | [ ] | Local peer discovery: add a infohash paste field |
| 433 | [ ] | Local peer discovery: add a torrent-size estimate |
| 434 | [ ] | Local peer discovery: add a piece-size explanation |
| 435 | [ ] | Local peer discovery: add a block-level corruption report |
| 436 | [ ] | Local peer discovery: add a bad-peer identification |
| 437 | [ ] | Local peer discovery: add a rate-limit explainer |
| 438 | [ ] | Local peer discovery: add a uTP vs TCP toggle |
| 439 | [ ] | Local peer discovery: add an encryption-mode explainer |
| 440 | [ ] | Local peer discovery: add a privacy notice for IP exposure |
| 441 | [ ] | Local peer discovery: add a NAT/port-mapping status |
| 442 | [ ] | Local peer discovery: add a DDoS/abuse report path |
| 443 | [ ] | Local peer discovery: add a rate limit per IP |
| 444 | [ ] | Local peer discovery: add a logging redaction policy |
| 445 | [ ] | Local peer discovery: add a swarm status tooltip |
| 446 | [ ] | Local peer discovery: add a loading skeleton for swarm data |
| 447 | [ ] | Local peer discovery: add an empty state for no peers |
| 448 | [ ] | Local peer discovery: add a partial-failure summary |
| 449 | [ ] | Local peer discovery: add a retry with backoff |
| 450 | [ ] | Local peer discovery: add a cache-busting refresh |
| 451 | [ ] | Local peer discovery: add a last-updated timestamp |
| 452 | [ ] | Local peer discovery: add a source-to-record provenance link |
| 453 | [ ] | Local peer discovery: add a license summary block |
| 454 | [ ] | Local peer discovery: add a source-quality score |
| 455 | [ ] | Local peer discovery: add a duplicate-upload notice |
| 456 | [ ] | Local peer discovery: add a quota and size preflight |
| 457 | [ ] | Local peer discovery: add a progress label with units |
| 458 | [ ] | Local peer discovery: add a cancel-with-confirmation |
| 459 | [ ] | Local peer discovery: add a draft autosave |
| 460 | [ ] | Local peer discovery: add a keyboard shortcut for start/stop |
| 461 | [ ] | Local peer discovery: add a focus-visible state for controls |
| 462 | [ ] | Local peer discovery: add a screen-reader announcement for status changes |
| 463 | [ ] | Local peer discovery: add a reduced-motion variant |
| 464 | [ ] | Local peer discovery: add a high-contrast mode |
| 465 | [ ] | Local peer discovery: add a text-size selector |
| 466 | [ ] | Local peer discovery: add a print stylesheet |
| 467 | [ ] | Local peer discovery: add a shareable swarm view |
| 468 | [ ] | Local peer discovery: add an embed widget |
| 469 | [ ] | Local peer discovery: add a JSON status endpoint |
| 470 | [ ] | Local peer discovery: add a webhook on state change |
| 471 | [ ] | Local peer discovery: add a CLI for channel control |
| 472 | [ ] | Local peer discovery: add a systemd unit |
| 473 | [ ] | Local peer discovery: add a healthcheck endpoint |
| 474 | [ ] | Local peer discovery: add a backup/restore for session metadata |
| 475 | [ ] | Local peer discovery: add a dependency pin and lockfile |
| 476 | [ ] | Local peer discovery: add a CI test for metadata roundtrip |
| 477 | [ ] | Local peer discovery: add a fuzz test for torrent parsers |
| 478 | [ ] | Local peer discovery: add a stress test for many peers |
| 479 | [ ] | Local peer discovery: add a load test for large files |
| 480 | [ ] | Local peer discovery: add a benchmark harness |
| 481 | [ ] | Local peer discovery: add a cost model for bandwidth |
| 482 | [ ] | Local peer discovery: add a caching policy for torrent metadata |
| 483 | [ ] | Local peer discovery: add a CDN-friendly static path |
| 484 | [ ] | Local peer discovery: add a rate limit for API writes |
| 485 | [ ] | Local peer discovery: add a CSRF review |
| 486 | [ ] | Local peer discovery: add an auth review for admin |
| 487 | [ ] | Local peer discovery: add a token rotation plan |
| 488 | [ ] | Local peer discovery: add a secrets-scanning step |
| 489 | [ ] | Local peer discovery: add a dependency-audit step |
| 490 | [ ] | Local peer discovery: add a license-scan step |
| 491 | [ ] | Local peer discovery: add a privacy-policy template |
| 492 | [ ] | Local peer discovery: add a cookie/consent flow |
| 493 | [ ] | Local peer discovery: add a data-retention policy |
| 494 | [ ] | Local peer discovery: add a deletion flow |
| 495 | [ ] | Local peer discovery: add an export-your-data flow |
| 496 | [ ] | Local peer discovery: add a takedown workflow |
| 497 | [ ] | Local peer discovery: add a moderation queue |
| 498 | [ ] | Local peer discovery: add a reputation score |
| 499 | [ ] | Local peer discovery: add a trust badge logic |
| 500 | [ ] | Local peer discovery: add a provenance timeline |
| 501 | [ ] | Local peer discovery: add a source-linking rule |
| 502 | [ ] | Local peer discovery: add a model-card template |
| 503 | [ ] | Local peer discovery: add a license-citation helper |
| 504 | [ ] | Local peer discovery: add a download-count privacy note |
| 505 | [ ] | Local peer discovery: add a waitlist or invite rule |
| 506 | [ ] | Local peer discovery: add a beta-feedback channel |
| 507 | [ ] | Local peer discovery: add a changelog |
| 508 | [ ] | Local peer discovery: add a roadmap |
| 509 | [ ] | Local peer discovery: add a docs index |
| 510 | [ ] | Local peer discovery: add a troubleshooting guide |
| 511 | [ ] | Local peer discovery: add a status page |
| 512 | [ ] | Local peer discovery: add a support contact |
| 513 | [ ] | Local peer discovery: add a bug-report template |
| 514 | [ ] | Local peer discovery: add a feature-request template |
| 515 | [ ] | Local peer discovery: add a localization pass |
| 516 | [ ] | Local peer discovery: add a right-to-left layout check |
| 517 | [ ] | Local peer discovery: add a mobile-first layout |
| 518 | [ ] | Local peer discovery: add a tablet layout check |
| 519 | [ ] | Local peer discovery: add a low-end device test |
| 520 | [ ] | Local peer discovery: add a slow-3G test |
| 521 | [ ] | Local peer discovery: add a no-JS fallback |
| 522 | [ ] | Local peer discovery: add a reduced-feature mode |
| 523 | [ ] | Local peer discovery: add a print/download view |
| 524 | [ ] | Local peer discovery: add a dark/light toggle |
| 525 | [ ] | Local peer discovery: add a canonical palette audit |
| 526 | [ ] | Local peer discovery: add a spacing-scale audit |
| 527 | [ ] | Local peer discovery: add a type-scale audit |
| 528 | [ ] | Local peer discovery: add a contrast audit |
| 529 | [ ] | Local peer discovery: add an icon audit |
| 530 | [ ] | Local peer discovery: add a focus-order audit |
| 531 | [ ] | Local peer discovery: add a zoom-200% check |
| 532 | [ ] | Local peer discovery: add a reduced-motion audit |
| 533 | [ ] | Local peer discovery: add a performance budget |
| 534 | [ ] | Local peer discovery: add a bundle-size budget |
| 535 | [ ] | Local peer discovery: add a caching budget |
| 536 | [ ] | Local peer discovery: add a lighthouse gate |
| 537 | [ ] | Local peer discovery: add a playwright smoke test |
| 538 | [ ] | Local peer discovery: add a visual-regression gate |
| 539 | [ ] | Local peer discovery: add a design-token test |
| 540 | [ ] | Local peer discovery: add a copy-review pass |
| 541 | [ ] | Local peer discovery: add a tone-of-voice review |
| 542 | [ ] | Local peer discovery: add a legal-review checklist |
| 543 | [ ] | Local peer discovery: add a privacy-review checklist |
| 544 | [ ] | Local peer discovery: add a security-review checklist |
| 545 | [ ] | Local peer discovery: add an accessibility review |
| 546 | [ ] | Local peer discovery: add a user-testing plan |
| 547 | [ ] | Local peer discovery: add a usability test script |
| 548 | [ ] | Local peer discovery: add a feedback loop |
| 549 | [ ] | uTP and transport: add a v1/v2/hybrid metadata selector |
| 550 | [ ] | uTP and transport: add a Merkle root display |
| 551 | [ ] | uTP and transport: add a per-file hash verification |
| 552 | [ ] | uTP and transport: add a cross-torrent dedup check |
| 553 | [ ] | uTP and transport: add a DHT peer-source label |
| 554 | [ ] | uTP and transport: add a tracker health indicator |
| 555 | [ ] | uTP and transport: add a peer-source breakdown (tracker/DHT/LSD) |
| 556 | [ ] | uTP and transport: add a swarm availability score |
| 557 | [ ] | uTP and transport: add an estimated completion time |
| 558 | [ ] | uTP and transport: add a resume-point display |
| 559 | [ ] | uTP and transport: add a partial-file cleanup notice |
| 560 | [ ] | uTP and transport: add a disk-space preflight |
| 561 | [ ] | uTP and transport: add a scheduler priority explainer |
| 562 | [ ] | uTP and transport: add a seeding-ratio goal |
| 563 | [ ] | uTP and transport: add a stop/start-all control |
| 564 | [ ] | uTP and transport: add a session health check |
| 565 | [ ] | uTP and transport: add a reconnect-after-restart flow |
| 566 | [ ] | uTP and transport: add a magnet link import |
| 567 | [ ] | uTP and transport: add a web-seed fallback |
| 568 | [ ] | uTP and transport: add a torrent-file drag/drop |
| 569 | [ ] | uTP and transport: add a infohash paste field |
| 570 | [ ] | uTP and transport: add a torrent-size estimate |
| 571 | [ ] | uTP and transport: add a piece-size explanation |
| 572 | [ ] | uTP and transport: add a block-level corruption report |
| 573 | [ ] | uTP and transport: add a bad-peer identification |
| 574 | [ ] | uTP and transport: add a rate-limit explainer |
| 575 | [ ] | uTP and transport: add a uTP vs TCP toggle |
| 576 | [ ] | uTP and transport: add an encryption-mode explainer |
| 577 | [ ] | uTP and transport: add a privacy notice for IP exposure |
| 578 | [ ] | uTP and transport: add a NAT/port-mapping status |
| 579 | [ ] | uTP and transport: add a DDoS/abuse report path |
| 580 | [ ] | uTP and transport: add a rate limit per IP |
| 581 | [ ] | uTP and transport: add a logging redaction policy |
| 582 | [ ] | uTP and transport: add a swarm status tooltip |
| 583 | [ ] | uTP and transport: add a loading skeleton for swarm data |
| 584 | [ ] | uTP and transport: add an empty state for no peers |
| 585 | [ ] | uTP and transport: add a partial-failure summary |
| 586 | [ ] | uTP and transport: add a retry with backoff |
| 587 | [ ] | uTP and transport: add a cache-busting refresh |
| 588 | [ ] | uTP and transport: add a last-updated timestamp |
| 589 | [ ] | uTP and transport: add a source-to-record provenance link |
| 590 | [ ] | uTP and transport: add a license summary block |
| 591 | [ ] | uTP and transport: add a source-quality score |
| 592 | [ ] | uTP and transport: add a duplicate-upload notice |
| 593 | [ ] | uTP and transport: add a quota and size preflight |
| 594 | [ ] | uTP and transport: add a progress label with units |
| 595 | [ ] | uTP and transport: add a cancel-with-confirmation |
| 596 | [ ] | uTP and transport: add a draft autosave |
| 597 | [ ] | uTP and transport: add a keyboard shortcut for start/stop |
| 598 | [ ] | uTP and transport: add a focus-visible state for controls |
| 599 | [ ] | uTP and transport: add a screen-reader announcement for status changes |
| 600 | [ ] | uTP and transport: add a reduced-motion variant |
| 601 | [ ] | uTP and transport: add a high-contrast mode |
| 602 | [ ] | uTP and transport: add a text-size selector |
| 603 | [ ] | uTP and transport: add a print stylesheet |
| 604 | [ ] | uTP and transport: add a shareable swarm view |
| 605 | [ ] | uTP and transport: add an embed widget |
| 606 | [ ] | uTP and transport: add a JSON status endpoint |
| 607 | [ ] | uTP and transport: add a webhook on state change |
| 608 | [ ] | uTP and transport: add a CLI for channel control |
| 609 | [ ] | uTP and transport: add a systemd unit |
| 610 | [ ] | uTP and transport: add a healthcheck endpoint |
| 611 | [ ] | uTP and transport: add a backup/restore for session metadata |
| 612 | [ ] | uTP and transport: add a dependency pin and lockfile |
| 613 | [ ] | uTP and transport: add a CI test for metadata roundtrip |
| 614 | [ ] | uTP and transport: add a fuzz test for torrent parsers |
| 615 | [ ] | uTP and transport: add a stress test for many peers |
| 616 | [ ] | uTP and transport: add a load test for large files |
| 617 | [ ] | uTP and transport: add a benchmark harness |
| 618 | [ ] | uTP and transport: add a cost model for bandwidth |
| 619 | [ ] | uTP and transport: add a caching policy for torrent metadata |
| 620 | [ ] | uTP and transport: add a CDN-friendly static path |
| 621 | [ ] | uTP and transport: add a rate limit for API writes |
| 622 | [ ] | uTP and transport: add a CSRF review |
| 623 | [ ] | uTP and transport: add an auth review for admin |
| 624 | [ ] | uTP and transport: add a token rotation plan |
| 625 | [ ] | uTP and transport: add a secrets-scanning step |
| 626 | [ ] | uTP and transport: add a dependency-audit step |
| 627 | [ ] | uTP and transport: add a license-scan step |
| 628 | [ ] | uTP and transport: add a privacy-policy template |
| 629 | [ ] | uTP and transport: add a cookie/consent flow |
| 630 | [ ] | uTP and transport: add a data-retention policy |
| 631 | [ ] | uTP and transport: add a deletion flow |
| 632 | [ ] | uTP and transport: add an export-your-data flow |
| 633 | [ ] | uTP and transport: add a takedown workflow |
| 634 | [ ] | uTP and transport: add a moderation queue |
| 635 | [ ] | uTP and transport: add a reputation score |
| 636 | [ ] | uTP and transport: add a trust badge logic |
| 637 | [ ] | uTP and transport: add a provenance timeline |
| 638 | [ ] | uTP and transport: add a source-linking rule |
| 639 | [ ] | uTP and transport: add a model-card template |
| 640 | [ ] | uTP and transport: add a license-citation helper |
| 641 | [ ] | uTP and transport: add a download-count privacy note |
| 642 | [ ] | uTP and transport: add a waitlist or invite rule |
| 643 | [ ] | uTP and transport: add a beta-feedback channel |
| 644 | [ ] | uTP and transport: add a changelog |
| 645 | [ ] | uTP and transport: add a roadmap |
| 646 | [ ] | uTP and transport: add a docs index |
| 647 | [ ] | uTP and transport: add a troubleshooting guide |
| 648 | [ ] | uTP and transport: add a status page |
| 649 | [ ] | uTP and transport: add a support contact |
| 650 | [ ] | uTP and transport: add a bug-report template |
| 651 | [ ] | uTP and transport: add a feature-request template |
| 652 | [ ] | uTP and transport: add a localization pass |
| 653 | [ ] | uTP and transport: add a right-to-left layout check |
| 654 | [ ] | uTP and transport: add a mobile-first layout |
| 655 | [ ] | uTP and transport: add a tablet layout check |
| 656 | [ ] | uTP and transport: add a low-end device test |
| 657 | [ ] | uTP and transport: add a slow-3G test |
| 658 | [ ] | uTP and transport: add a no-JS fallback |
| 659 | [ ] | uTP and transport: add a reduced-feature mode |
| 660 | [ ] | uTP and transport: add a print/download view |
| 661 | [ ] | uTP and transport: add a dark/light toggle |
| 662 | [ ] | uTP and transport: add a canonical palette audit |
| 663 | [ ] | uTP and transport: add a spacing-scale audit |
| 664 | [ ] | uTP and transport: add a type-scale audit |
| 665 | [ ] | uTP and transport: add a contrast audit |
| 666 | [ ] | uTP and transport: add an icon audit |
| 667 | [ ] | uTP and transport: add a focus-order audit |
| 668 | [ ] | uTP and transport: add a zoom-200% check |
| 669 | [ ] | uTP and transport: add a reduced-motion audit |
| 670 | [ ] | uTP and transport: add a performance budget |
| 671 | [ ] | uTP and transport: add a bundle-size budget |
| 672 | [ ] | uTP and transport: add a caching budget |
| 673 | [ ] | uTP and transport: add a lighthouse gate |
| 674 | [ ] | uTP and transport: add a playwright smoke test |
| 675 | [ ] | uTP and transport: add a visual-regression gate |
| 676 | [ ] | uTP and transport: add a design-token test |
| 677 | [ ] | uTP and transport: add a copy-review pass |
| 678 | [ ] | uTP and transport: add a tone-of-voice review |
| 679 | [ ] | uTP and transport: add a legal-review checklist |
| 680 | [ ] | uTP and transport: add a privacy-review checklist |
| 681 | [ ] | uTP and transport: add a security-review checklist |
| 682 | [ ] | uTP and transport: add an accessibility review |
| 683 | [ ] | uTP and transport: add a user-testing plan |
| 684 | [ ] | uTP and transport: add a usability test script |
| 685 | [ ] | uTP and transport: add a feedback loop |
| 686 | [ ] | IPv6 and NAT: add a v1/v2/hybrid metadata selector |
| 687 | [ ] | IPv6 and NAT: add a Merkle root display |
| 688 | [ ] | IPv6 and NAT: add a per-file hash verification |
| 689 | [ ] | IPv6 and NAT: add a cross-torrent dedup check |
| 690 | [ ] | IPv6 and NAT: add a DHT peer-source label |
| 691 | [ ] | IPv6 and NAT: add a tracker health indicator |
| 692 | [ ] | IPv6 and NAT: add a peer-source breakdown (tracker/DHT/LSD) |
| 693 | [ ] | IPv6 and NAT: add a swarm availability score |
| 694 | [ ] | IPv6 and NAT: add an estimated completion time |
| 695 | [ ] | IPv6 and NAT: add a resume-point display |
| 696 | [ ] | IPv6 and NAT: add a partial-file cleanup notice |
| 697 | [ ] | IPv6 and NAT: add a disk-space preflight |
| 698 | [ ] | IPv6 and NAT: add a scheduler priority explainer |
| 699 | [ ] | IPv6 and NAT: add a seeding-ratio goal |
| 700 | [ ] | IPv6 and NAT: add a stop/start-all control |
| 701 | [ ] | IPv6 and NAT: add a session health check |
| 702 | [ ] | IPv6 and NAT: add a reconnect-after-restart flow |
| 703 | [ ] | IPv6 and NAT: add a magnet link import |
| 704 | [ ] | IPv6 and NAT: add a web-seed fallback |
| 705 | [ ] | IPv6 and NAT: add a torrent-file drag/drop |
| 706 | [ ] | IPv6 and NAT: add a infohash paste field |
| 707 | [ ] | IPv6 and NAT: add a torrent-size estimate |
| 708 | [ ] | IPv6 and NAT: add a piece-size explanation |
| 709 | [ ] | IPv6 and NAT: add a block-level corruption report |
| 710 | [ ] | IPv6 and NAT: add a bad-peer identification |
| 711 | [ ] | IPv6 and NAT: add a rate-limit explainer |
| 712 | [ ] | IPv6 and NAT: add a uTP vs TCP toggle |
| 713 | [ ] | IPv6 and NAT: add an encryption-mode explainer |
| 714 | [ ] | IPv6 and NAT: add a privacy notice for IP exposure |
| 715 | [ ] | IPv6 and NAT: add a NAT/port-mapping status |
| 716 | [ ] | IPv6 and NAT: add a DDoS/abuse report path |
| 717 | [ ] | IPv6 and NAT: add a rate limit per IP |
| 718 | [ ] | IPv6 and NAT: add a logging redaction policy |
| 719 | [ ] | IPv6 and NAT: add a swarm status tooltip |
| 720 | [ ] | IPv6 and NAT: add a loading skeleton for swarm data |
| 721 | [ ] | IPv6 and NAT: add an empty state for no peers |
| 722 | [ ] | IPv6 and NAT: add a partial-failure summary |
| 723 | [ ] | IPv6 and NAT: add a retry with backoff |
| 724 | [ ] | IPv6 and NAT: add a cache-busting refresh |
| 725 | [ ] | IPv6 and NAT: add a last-updated timestamp |
| 726 | [ ] | IPv6 and NAT: add a source-to-record provenance link |
| 727 | [ ] | IPv6 and NAT: add a license summary block |
| 728 | [ ] | IPv6 and NAT: add a source-quality score |
| 729 | [ ] | IPv6 and NAT: add a duplicate-upload notice |
| 730 | [ ] | IPv6 and NAT: add a quota and size preflight |
| 731 | [ ] | IPv6 and NAT: add a progress label with units |
| 732 | [ ] | IPv6 and NAT: add a cancel-with-confirmation |
| 733 | [ ] | IPv6 and NAT: add a draft autosave |
| 734 | [ ] | IPv6 and NAT: add a keyboard shortcut for start/stop |
| 735 | [ ] | IPv6 and NAT: add a focus-visible state for controls |
| 736 | [ ] | IPv6 and NAT: add a screen-reader announcement for status changes |
| 737 | [ ] | IPv6 and NAT: add a reduced-motion variant |
| 738 | [ ] | IPv6 and NAT: add a high-contrast mode |
| 739 | [ ] | IPv6 and NAT: add a text-size selector |
| 740 | [ ] | IPv6 and NAT: add a print stylesheet |
| 741 | [ ] | IPv6 and NAT: add a shareable swarm view |
| 742 | [ ] | IPv6 and NAT: add an embed widget |
| 743 | [ ] | IPv6 and NAT: add a JSON status endpoint |
| 744 | [ ] | IPv6 and NAT: add a webhook on state change |
| 745 | [ ] | IPv6 and NAT: add a CLI for channel control |
| 746 | [ ] | IPv6 and NAT: add a systemd unit |
| 747 | [ ] | IPv6 and NAT: add a healthcheck endpoint |
| 748 | [ ] | IPv6 and NAT: add a backup/restore for session metadata |
| 749 | [ ] | IPv6 and NAT: add a dependency pin and lockfile |
| 750 | [ ] | IPv6 and NAT: add a CI test for metadata roundtrip |
| 751 | [ ] | IPv6 and NAT: add a fuzz test for torrent parsers |
| 752 | [ ] | IPv6 and NAT: add a stress test for many peers |
| 753 | [ ] | IPv6 and NAT: add a load test for large files |
| 754 | [ ] | IPv6 and NAT: add a benchmark harness |
| 755 | [ ] | IPv6 and NAT: add a cost model for bandwidth |
| 756 | [ ] | IPv6 and NAT: add a caching policy for torrent metadata |
| 757 | [ ] | IPv6 and NAT: add a CDN-friendly static path |
| 758 | [ ] | IPv6 and NAT: add a rate limit for API writes |
| 759 | [ ] | IPv6 and NAT: add a CSRF review |
| 760 | [ ] | IPv6 and NAT: add an auth review for admin |
| 761 | [ ] | IPv6 and NAT: add a token rotation plan |
| 762 | [ ] | IPv6 and NAT: add a secrets-scanning step |
| 763 | [ ] | IPv6 and NAT: add a dependency-audit step |
| 764 | [ ] | IPv6 and NAT: add a license-scan step |
| 765 | [ ] | IPv6 and NAT: add a privacy-policy template |
| 766 | [ ] | IPv6 and NAT: add a cookie/consent flow |
| 767 | [ ] | IPv6 and NAT: add a data-retention policy |
| 768 | [ ] | IPv6 and NAT: add a deletion flow |
| 769 | [ ] | IPv6 and NAT: add an export-your-data flow |
| 770 | [ ] | IPv6 and NAT: add a takedown workflow |
| 771 | [ ] | IPv6 and NAT: add a moderation queue |
| 772 | [ ] | IPv6 and NAT: add a reputation score |
| 773 | [ ] | IPv6 and NAT: add a trust badge logic |
| 774 | [ ] | IPv6 and NAT: add a provenance timeline |
| 775 | [ ] | IPv6 and NAT: add a source-linking rule |
| 776 | [ ] | IPv6 and NAT: add a model-card template |
| 777 | [ ] | IPv6 and NAT: add a license-citation helper |
| 778 | [ ] | IPv6 and NAT: add a download-count privacy note |
| 779 | [ ] | IPv6 and NAT: add a waitlist or invite rule |
| 780 | [ ] | IPv6 and NAT: add a beta-feedback channel |
| 781 | [ ] | IPv6 and NAT: add a changelog |
| 782 | [ ] | IPv6 and NAT: add a roadmap |
| 783 | [ ] | IPv6 and NAT: add a docs index |
| 784 | [ ] | IPv6 and NAT: add a troubleshooting guide |
| 785 | [ ] | IPv6 and NAT: add a status page |
| 786 | [ ] | IPv6 and NAT: add a support contact |
| 787 | [ ] | IPv6 and NAT: add a bug-report template |
| 788 | [ ] | IPv6 and NAT: add a feature-request template |
| 789 | [ ] | IPv6 and NAT: add a localization pass |
| 790 | [ ] | IPv6 and NAT: add a right-to-left layout check |
| 791 | [ ] | IPv6 and NAT: add a mobile-first layout |
| 792 | [ ] | IPv6 and NAT: add a tablet layout check |
| 793 | [ ] | IPv6 and NAT: add a low-end device test |
| 794 | [ ] | IPv6 and NAT: add a slow-3G test |
| 795 | [ ] | IPv6 and NAT: add a no-JS fallback |
| 796 | [ ] | IPv6 and NAT: add a reduced-feature mode |
| 797 | [ ] | IPv6 and NAT: add a print/download view |
| 798 | [ ] | IPv6 and NAT: add a dark/light toggle |
| 799 | [ ] | IPv6 and NAT: add a canonical palette audit |
| 800 | [ ] | IPv6 and NAT: add a spacing-scale audit |
| 801 | [ ] | IPv6 and NAT: add a type-scale audit |
| 802 | [ ] | IPv6 and NAT: add a contrast audit |
| 803 | [ ] | IPv6 and NAT: add an icon audit |
| 804 | [ ] | IPv6 and NAT: add a focus-order audit |
| 805 | [ ] | IPv6 and NAT: add a zoom-200% check |
| 806 | [ ] | IPv6 and NAT: add a reduced-motion audit |
| 807 | [ ] | IPv6 and NAT: add a performance budget |
| 808 | [ ] | IPv6 and NAT: add a bundle-size budget |
| 809 | [ ] | IPv6 and NAT: add a caching budget |
| 810 | [ ] | IPv6 and NAT: add a lighthouse gate |
| 811 | [ ] | IPv6 and NAT: add a playwright smoke test |
| 812 | [ ] | IPv6 and NAT: add a visual-regression gate |
| 813 | [ ] | IPv6 and NAT: add a design-token test |
| 814 | [ ] | IPv6 and NAT: add a copy-review pass |
| 815 | [ ] | IPv6 and NAT: add a tone-of-voice review |
| 816 | [ ] | IPv6 and NAT: add a legal-review checklist |
| 817 | [ ] | IPv6 and NAT: add a privacy-review checklist |
| 818 | [ ] | IPv6 and NAT: add a security-review checklist |
| 819 | [ ] | IPv6 and NAT: add an accessibility review |
| 820 | [ ] | IPv6 and NAT: add a user-testing plan |
| 821 | [ ] | IPv6 and NAT: add a usability test script |
| 822 | [ ] | IPv6 and NAT: add a feedback loop |
| 823 | [ ] | MSE/PE and privacy: add a v1/v2/hybrid metadata selector |
| 824 | [ ] | MSE/PE and privacy: add a Merkle root display |
| 825 | [ ] | MSE/PE and privacy: add a per-file hash verification |
| 826 | [ ] | MSE/PE and privacy: add a cross-torrent dedup check |
| 827 | [ ] | MSE/PE and privacy: add a DHT peer-source label |
| 828 | [ ] | MSE/PE and privacy: add a tracker health indicator |
| 829 | [ ] | MSE/PE and privacy: add a peer-source breakdown (tracker/DHT/LSD) |
| 830 | [ ] | MSE/PE and privacy: add a swarm availability score |
| 831 | [ ] | MSE/PE and privacy: add an estimated completion time |
| 832 | [ ] | MSE/PE and privacy: add a resume-point display |
| 833 | [ ] | MSE/PE and privacy: add a partial-file cleanup notice |
| 834 | [ ] | MSE/PE and privacy: add a disk-space preflight |
| 835 | [ ] | MSE/PE and privacy: add a scheduler priority explainer |
| 836 | [ ] | MSE/PE and privacy: add a seeding-ratio goal |
| 837 | [ ] | MSE/PE and privacy: add a stop/start-all control |
| 838 | [ ] | MSE/PE and privacy: add a session health check |
| 839 | [ ] | MSE/PE and privacy: add a reconnect-after-restart flow |
| 840 | [ ] | MSE/PE and privacy: add a magnet link import |
| 841 | [ ] | MSE/PE and privacy: add a web-seed fallback |
| 842 | [ ] | MSE/PE and privacy: add a torrent-file drag/drop |
| 843 | [ ] | MSE/PE and privacy: add a infohash paste field |
| 844 | [ ] | MSE/PE and privacy: add a torrent-size estimate |
| 845 | [ ] | MSE/PE and privacy: add a piece-size explanation |
| 846 | [ ] | MSE/PE and privacy: add a block-level corruption report |
| 847 | [ ] | MSE/PE and privacy: add a bad-peer identification |
| 848 | [ ] | MSE/PE and privacy: add a rate-limit explainer |
| 849 | [ ] | MSE/PE and privacy: add a uTP vs TCP toggle |
| 850 | [ ] | MSE/PE and privacy: add an encryption-mode explainer |
| 851 | [ ] | MSE/PE and privacy: add a privacy notice for IP exposure |
| 852 | [ ] | MSE/PE and privacy: add a NAT/port-mapping status |
| 853 | [ ] | MSE/PE and privacy: add a DDoS/abuse report path |
| 854 | [ ] | MSE/PE and privacy: add a rate limit per IP |
| 855 | [ ] | MSE/PE and privacy: add a logging redaction policy |
| 856 | [ ] | MSE/PE and privacy: add a swarm status tooltip |
| 857 | [ ] | MSE/PE and privacy: add a loading skeleton for swarm data |
| 858 | [ ] | MSE/PE and privacy: add an empty state for no peers |
| 859 | [ ] | MSE/PE and privacy: add a partial-failure summary |
| 860 | [ ] | MSE/PE and privacy: add a retry with backoff |
| 861 | [ ] | MSE/PE and privacy: add a cache-busting refresh |
| 862 | [ ] | MSE/PE and privacy: add a last-updated timestamp |
| 863 | [ ] | MSE/PE and privacy: add a source-to-record provenance link |
| 864 | [ ] | MSE/PE and privacy: add a license summary block |
| 865 | [ ] | MSE/PE and privacy: add a source-quality score |
| 866 | [ ] | MSE/PE and privacy: add a duplicate-upload notice |
| 867 | [ ] | MSE/PE and privacy: add a quota and size preflight |
| 868 | [ ] | MSE/PE and privacy: add a progress label with units |
| 869 | [ ] | MSE/PE and privacy: add a cancel-with-confirmation |
| 870 | [ ] | MSE/PE and privacy: add a draft autosave |
| 871 | [ ] | MSE/PE and privacy: add a keyboard shortcut for start/stop |
| 872 | [ ] | MSE/PE and privacy: add a focus-visible state for controls |
| 873 | [ ] | MSE/PE and privacy: add a screen-reader announcement for status changes |
| 874 | [ ] | MSE/PE and privacy: add a reduced-motion variant |
| 875 | [ ] | MSE/PE and privacy: add a high-contrast mode |
| 876 | [ ] | MSE/PE and privacy: add a text-size selector |
| 877 | [ ] | MSE/PE and privacy: add a print stylesheet |
| 878 | [ ] | MSE/PE and privacy: add a shareable swarm view |
| 879 | [ ] | MSE/PE and privacy: add an embed widget |
| 880 | [ ] | MSE/PE and privacy: add a JSON status endpoint |
| 881 | [ ] | MSE/PE and privacy: add a webhook on state change |
| 882 | [ ] | MSE/PE and privacy: add a CLI for channel control |
| 883 | [ ] | MSE/PE and privacy: add a systemd unit |
| 884 | [ ] | MSE/PE and privacy: add a healthcheck endpoint |
| 885 | [ ] | MSE/PE and privacy: add a backup/restore for session metadata |
| 886 | [ ] | MSE/PE and privacy: add a dependency pin and lockfile |
| 887 | [ ] | MSE/PE and privacy: add a CI test for metadata roundtrip |
| 888 | [ ] | MSE/PE and privacy: add a fuzz test for torrent parsers |
| 889 | [ ] | MSE/PE and privacy: add a stress test for many peers |
| 890 | [ ] | MSE/PE and privacy: add a load test for large files |
| 891 | [ ] | MSE/PE and privacy: add a benchmark harness |
| 892 | [ ] | MSE/PE and privacy: add a cost model for bandwidth |
| 893 | [ ] | MSE/PE and privacy: add a caching policy for torrent metadata |
| 894 | [ ] | MSE/PE and privacy: add a CDN-friendly static path |
| 895 | [ ] | MSE/PE and privacy: add a rate limit for API writes |
| 896 | [ ] | MSE/PE and privacy: add a CSRF review |
| 897 | [ ] | MSE/PE and privacy: add an auth review for admin |
| 898 | [ ] | MSE/PE and privacy: add a token rotation plan |
| 899 | [ ] | MSE/PE and privacy: add a secrets-scanning step |
| 900 | [ ] | MSE/PE and privacy: add a dependency-audit step |
| 901 | [ ] | MSE/PE and privacy: add a license-scan step |
| 902 | [ ] | MSE/PE and privacy: add a privacy-policy template |
| 903 | [ ] | MSE/PE and privacy: add a cookie/consent flow |
| 904 | [ ] | MSE/PE and privacy: add a data-retention policy |
| 905 | [ ] | MSE/PE and privacy: add a deletion flow |
| 906 | [ ] | MSE/PE and privacy: add an export-your-data flow |
| 907 | [ ] | MSE/PE and privacy: add a takedown workflow |
| 908 | [ ] | MSE/PE and privacy: add a moderation queue |
| 909 | [ ] | MSE/PE and privacy: add a reputation score |
| 910 | [ ] | MSE/PE and privacy: add a trust badge logic |
| 911 | [ ] | MSE/PE and privacy: add a provenance timeline |
| 912 | [ ] | MSE/PE and privacy: add a source-linking rule |
| 913 | [ ] | MSE/PE and privacy: add a model-card template |
| 914 | [ ] | MSE/PE and privacy: add a license-citation helper |
| 915 | [ ] | MSE/PE and privacy: add a download-count privacy note |
| 916 | [ ] | MSE/PE and privacy: add a waitlist or invite rule |
| 917 | [ ] | MSE/PE and privacy: add a beta-feedback channel |
| 918 | [ ] | MSE/PE and privacy: add a changelog |
| 919 | [ ] | MSE/PE and privacy: add a roadmap |
| 920 | [ ] | MSE/PE and privacy: add a docs index |
| 921 | [ ] | MSE/PE and privacy: add a troubleshooting guide |
| 922 | [ ] | MSE/PE and privacy: add a status page |
| 923 | [ ] | MSE/PE and privacy: add a support contact |
| 924 | [ ] | MSE/PE and privacy: add a bug-report template |
| 925 | [ ] | MSE/PE and privacy: add a feature-request template |
| 926 | [ ] | MSE/PE and privacy: add a localization pass |
| 927 | [ ] | MSE/PE and privacy: add a right-to-left layout check |
| 928 | [ ] | MSE/PE and privacy: add a mobile-first layout |
| 929 | [ ] | MSE/PE and privacy: add a tablet layout check |
| 930 | [ ] | MSE/PE and privacy: add a low-end device test |
| 931 | [ ] | MSE/PE and privacy: add a slow-3G test |
| 932 | [ ] | MSE/PE and privacy: add a no-JS fallback |
| 933 | [ ] | MSE/PE and privacy: add a reduced-feature mode |
| 934 | [ ] | MSE/PE and privacy: add a print/download view |
| 935 | [ ] | MSE/PE and privacy: add a dark/light toggle |
| 936 | [ ] | MSE/PE and privacy: add a canonical palette audit |
| 937 | [ ] | MSE/PE and privacy: add a spacing-scale audit |
| 938 | [ ] | MSE/PE and privacy: add a type-scale audit |
| 939 | [ ] | MSE/PE and privacy: add a contrast audit |
| 940 | [ ] | MSE/PE and privacy: add an icon audit |
| 941 | [ ] | MSE/PE and privacy: add a focus-order audit |
| 942 | [ ] | MSE/PE and privacy: add a zoom-200% check |
| 943 | [ ] | MSE/PE and privacy: add a reduced-motion audit |
| 944 | [ ] | MSE/PE and privacy: add a performance budget |
| 945 | [ ] | MSE/PE and privacy: add a bundle-size budget |
| 946 | [ ] | MSE/PE and privacy: add a caching budget |
| 947 | [ ] | MSE/PE and privacy: add a lighthouse gate |
| 948 | [ ] | MSE/PE and privacy: add a playwright smoke test |
| 949 | [ ] | MSE/PE and privacy: add a visual-regression gate |
| 950 | [ ] | MSE/PE and privacy: add a design-token test |
| 951 | [ ] | MSE/PE and privacy: add a copy-review pass |
| 952 | [ ] | MSE/PE and privacy: add a tone-of-voice review |
| 953 | [ ] | MSE/PE and privacy: add a legal-review checklist |
| 954 | [ ] | MSE/PE and privacy: add a privacy-review checklist |
| 955 | [ ] | MSE/PE and privacy: add a security-review checklist |
| 956 | [ ] | MSE/PE and privacy: add an accessibility review |
| 957 | [ ] | MSE/PE and privacy: add a user-testing plan |
| 958 | [ ] | MSE/PE and privacy: add a usability test script |
| 959 | [ ] | MSE/PE and privacy: add a feedback loop |
| 960 | [ ] | Disk I/O and scheduler: add a v1/v2/hybrid metadata selector |
| 961 | [ ] | Disk I/O and scheduler: add a Merkle root display |
| 962 | [ ] | Disk I/O and scheduler: add a per-file hash verification |
| 963 | [ ] | Disk I/O and scheduler: add a cross-torrent dedup check |
| 964 | [ ] | Disk I/O and scheduler: add a DHT peer-source label |
| 965 | [ ] | Disk I/O and scheduler: add a tracker health indicator |
| 966 | [ ] | Disk I/O and scheduler: add a peer-source breakdown (tracker/DHT/LSD) |
| 967 | [ ] | Disk I/O and scheduler: add a swarm availability score |
| 968 | [ ] | Disk I/O and scheduler: add an estimated completion time |
| 969 | [ ] | Disk I/O and scheduler: add a resume-point display |
| 970 | [ ] | Disk I/O and scheduler: add a partial-file cleanup notice |
| 971 | [ ] | Disk I/O and scheduler: add a disk-space preflight |
| 972 | [ ] | Disk I/O and scheduler: add a scheduler priority explainer |
| 973 | [ ] | Disk I/O and scheduler: add a seeding-ratio goal |
| 974 | [ ] | Disk I/O and scheduler: add a stop/start-all control |
| 975 | [ ] | Disk I/O and scheduler: add a session health check |
| 976 | [ ] | Disk I/O and scheduler: add a reconnect-after-restart flow |
| 977 | [ ] | Disk I/O and scheduler: add a magnet link import |
| 978 | [ ] | Disk I/O and scheduler: add a web-seed fallback |
| 979 | [ ] | Disk I/O and scheduler: add a torrent-file drag/drop |
| 980 | [ ] | Disk I/O and scheduler: add a infohash paste field |
| 981 | [ ] | Disk I/O and scheduler: add a torrent-size estimate |
| 982 | [ ] | Disk I/O and scheduler: add a piece-size explanation |
| 983 | [ ] | Disk I/O and scheduler: add a block-level corruption report |
| 984 | [ ] | Disk I/O and scheduler: add a bad-peer identification |
| 985 | [ ] | Disk I/O and scheduler: add a rate-limit explainer |
| 986 | [ ] | Disk I/O and scheduler: add a uTP vs TCP toggle |
| 987 | [ ] | Disk I/O and scheduler: add an encryption-mode explainer |
| 988 | [ ] | Disk I/O and scheduler: add a privacy notice for IP exposure |
| 989 | [ ] | Disk I/O and scheduler: add a NAT/port-mapping status |
| 990 | [ ] | Disk I/O and scheduler: add a DDoS/abuse report path |
| 991 | [ ] | Disk I/O and scheduler: add a rate limit per IP |
| 992 | [ ] | Disk I/O and scheduler: add a logging redaction policy |
| 993 | [ ] | Disk I/O and scheduler: add a swarm status tooltip |
| 994 | [ ] | Disk I/O and scheduler: add a loading skeleton for swarm data |
| 995 | [ ] | Disk I/O and scheduler: add an empty state for no peers |
| 996 | [ ] | Disk I/O and scheduler: add a partial-failure summary |
| 997 | [ ] | Disk I/O and scheduler: add a retry with backoff |
| 998 | [ ] | Disk I/O and scheduler: add a cache-busting refresh |
| 999 | [ ] | Disk I/O and scheduler: add a last-updated timestamp |
| 1000 | [ ] | Disk I/O and scheduler: add a source-to-record provenance link |
| 1001 | [ ] | Disk I/O and scheduler: add a license summary block |
| 1002 | [ ] | Disk I/O and scheduler: add a source-quality score |
| 1003 | [ ] | Disk I/O and scheduler: add a duplicate-upload notice |
| 1004 | [ ] | Disk I/O and scheduler: add a quota and size preflight |
| 1005 | [ ] | Disk I/O and scheduler: add a progress label with units |
| 1006 | [ ] | Disk I/O and scheduler: add a cancel-with-confirmation |
| 1007 | [ ] | Disk I/O and scheduler: add a draft autosave |
| 1008 | [ ] | Disk I/O and scheduler: add a keyboard shortcut for start/stop |
| 1009 | [ ] | Disk I/O and scheduler: add a focus-visible state for controls |
| 1010 | [ ] | Disk I/O and scheduler: add a screen-reader announcement for status changes |
| 1011 | [ ] | Disk I/O and scheduler: add a reduced-motion variant |
| 1012 | [ ] | Disk I/O and scheduler: add a high-contrast mode |
| 1013 | [ ] | Disk I/O and scheduler: add a text-size selector |
| 1014 | [ ] | Disk I/O and scheduler: add a print stylesheet |
| 1015 | [ ] | Disk I/O and scheduler: add a shareable swarm view |
| 1016 | [ ] | Disk I/O and scheduler: add an embed widget |
| 1017 | [ ] | Disk I/O and scheduler: add a JSON status endpoint |
| 1018 | [ ] | Disk I/O and scheduler: add a webhook on state change |
| 1019 | [ ] | Disk I/O and scheduler: add a CLI for channel control |
| 1020 | [ ] | Disk I/O and scheduler: add a systemd unit |
| 1021 | [ ] | Disk I/O and scheduler: add a healthcheck endpoint |
| 1022 | [ ] | Disk I/O and scheduler: add a backup/restore for session metadata |
| 1023 | [ ] | Disk I/O and scheduler: add a dependency pin and lockfile |
| 1024 | [ ] | Disk I/O and scheduler: add a CI test for metadata roundtrip |
| 1025 | [ ] | Disk I/O and scheduler: add a fuzz test for torrent parsers |
| 1026 | [ ] | Disk I/O and scheduler: add a stress test for many peers |
| 1027 | [ ] | Disk I/O and scheduler: add a load test for large files |
| 1028 | [ ] | Disk I/O and scheduler: add a benchmark harness |
| 1029 | [ ] | Disk I/O and scheduler: add a cost model for bandwidth |
| 1030 | [ ] | Disk I/O and scheduler: add a caching policy for torrent metadata |
| 1031 | [ ] | Disk I/O and scheduler: add a CDN-friendly static path |
| 1032 | [ ] | Disk I/O and scheduler: add a rate limit for API writes |
| 1033 | [ ] | Disk I/O and scheduler: add a CSRF review |
| 1034 | [ ] | Disk I/O and scheduler: add an auth review for admin |
| 1035 | [ ] | Disk I/O and scheduler: add a token rotation plan |
| 1036 | [ ] | Disk I/O and scheduler: add a secrets-scanning step |
| 1037 | [ ] | Disk I/O and scheduler: add a dependency-audit step |
| 1038 | [ ] | Disk I/O and scheduler: add a license-scan step |
| 1039 | [ ] | Disk I/O and scheduler: add a privacy-policy template |
| 1040 | [ ] | Disk I/O and scheduler: add a cookie/consent flow |
| 1041 | [ ] | Disk I/O and scheduler: add a data-retention policy |
| 1042 | [ ] | Disk I/O and scheduler: add a deletion flow |
| 1043 | [ ] | Disk I/O and scheduler: add an export-your-data flow |
| 1044 | [ ] | Disk I/O and scheduler: add a takedown workflow |
| 1045 | [ ] | Disk I/O and scheduler: add a moderation queue |
| 1046 | [ ] | Disk I/O and scheduler: add a reputation score |
| 1047 | [ ] | Disk I/O and scheduler: add a trust badge logic |
| 1048 | [ ] | Disk I/O and scheduler: add a provenance timeline |
| 1049 | [ ] | Disk I/O and scheduler: add a source-linking rule |
| 1050 | [ ] | Disk I/O and scheduler: add a model-card template |
| 1051 | [ ] | Disk I/O and scheduler: add a license-citation helper |
| 1052 | [ ] | Disk I/O and scheduler: add a download-count privacy note |
| 1053 | [ ] | Disk I/O and scheduler: add a waitlist or invite rule |
| 1054 | [ ] | Disk I/O and scheduler: add a beta-feedback channel |
| 1055 | [ ] | Disk I/O and scheduler: add a changelog |
| 1056 | [ ] | Disk I/O and scheduler: add a roadmap |
| 1057 | [ ] | Disk I/O and scheduler: add a docs index |
| 1058 | [ ] | Disk I/O and scheduler: add a troubleshooting guide |
| 1059 | [ ] | Disk I/O and scheduler: add a status page |
| 1060 | [ ] | Disk I/O and scheduler: add a support contact |
| 1061 | [ ] | Disk I/O and scheduler: add a bug-report template |
| 1062 | [ ] | Disk I/O and scheduler: add a feature-request template |
| 1063 | [ ] | Disk I/O and scheduler: add a localization pass |
| 1064 | [ ] | Disk I/O and scheduler: add a right-to-left layout check |
| 1065 | [ ] | Disk I/O and scheduler: add a mobile-first layout |
| 1066 | [ ] | Disk I/O and scheduler: add a tablet layout check |
| 1067 | [ ] | Disk I/O and scheduler: add a low-end device test |
| 1068 | [ ] | Disk I/O and scheduler: add a slow-3G test |
| 1069 | [ ] | Disk I/O and scheduler: add a no-JS fallback |
| 1070 | [ ] | Disk I/O and scheduler: add a reduced-feature mode |
| 1071 | [ ] | Disk I/O and scheduler: add a print/download view |
| 1072 | [ ] | Disk I/O and scheduler: add a dark/light toggle |
| 1073 | [ ] | Disk I/O and scheduler: add a canonical palette audit |
| 1074 | [ ] | Disk I/O and scheduler: add a spacing-scale audit |
| 1075 | [ ] | Disk I/O and scheduler: add a type-scale audit |
| 1076 | [ ] | Disk I/O and scheduler: add a contrast audit |
| 1077 | [ ] | Disk I/O and scheduler: add an icon audit |
| 1078 | [ ] | Disk I/O and scheduler: add a focus-order audit |
| 1079 | [ ] | Disk I/O and scheduler: add a zoom-200% check |
| 1080 | [ ] | Disk I/O and scheduler: add a reduced-motion audit |
| 1081 | [ ] | Disk I/O and scheduler: add a performance budget |
| 1082 | [ ] | Disk I/O and scheduler: add a bundle-size budget |
| 1083 | [ ] | Disk I/O and scheduler: add a caching budget |
| 1084 | [ ] | Disk I/O and scheduler: add a lighthouse gate |
| 1085 | [ ] | Disk I/O and scheduler: add a playwright smoke test |
| 1086 | [ ] | Disk I/O and scheduler: add a visual-regression gate |
| 1087 | [ ] | Disk I/O and scheduler: add a design-token test |
| 1088 | [ ] | Disk I/O and scheduler: add a copy-review pass |
| 1089 | [ ] | Disk I/O and scheduler: add a tone-of-voice review |
| 1090 | [ ] | Disk I/O and scheduler: add a legal-review checklist |
| 1091 | [ ] | Disk I/O and scheduler: add a privacy-review checklist |
| 1092 | [ ] | Disk I/O and scheduler: add a security-review checklist |
| 1093 | [ ] | Disk I/O and scheduler: add an accessibility review |
| 1094 | [ ] | Disk I/O and scheduler: add a user-testing plan |
| 1095 | [ ] | Disk I/O and scheduler: add a usability test script |
| 1096 | [ ] | Disk I/O and scheduler: add a feedback loop |
| 1097 | [ ] | Seeding policy and ratios: add a v1/v2/hybrid metadata selector |
| 1098 | [ ] | Seeding policy and ratios: add a Merkle root display |
| 1099 | [ ] | Seeding policy and ratios: add a per-file hash verification |
| 1100 | [ ] | Seeding policy and ratios: add a cross-torrent dedup check |
| 1101 | [ ] | Seeding policy and ratios: add a DHT peer-source label |
| 1102 | [ ] | Seeding policy and ratios: add a tracker health indicator |
| 1103 | [ ] | Seeding policy and ratios: add a peer-source breakdown (tracker/DHT/LSD) |
| 1104 | [ ] | Seeding policy and ratios: add a swarm availability score |
| 1105 | [ ] | Seeding policy and ratios: add an estimated completion time |
| 1106 | [ ] | Seeding policy and ratios: add a resume-point display |
| 1107 | [ ] | Seeding policy and ratios: add a partial-file cleanup notice |
| 1108 | [ ] | Seeding policy and ratios: add a disk-space preflight |
| 1109 | [ ] | Seeding policy and ratios: add a scheduler priority explainer |
| 1110 | [ ] | Seeding policy and ratios: add a seeding-ratio goal |
| 1111 | [ ] | Seeding policy and ratios: add a stop/start-all control |
| 1112 | [ ] | Seeding policy and ratios: add a session health check |
| 1113 | [ ] | Seeding policy and ratios: add a reconnect-after-restart flow |
| 1114 | [ ] | Seeding policy and ratios: add a magnet link import |
| 1115 | [ ] | Seeding policy and ratios: add a web-seed fallback |
| 1116 | [ ] | Seeding policy and ratios: add a torrent-file drag/drop |
| 1117 | [ ] | Seeding policy and ratios: add a infohash paste field |
| 1118 | [ ] | Seeding policy and ratios: add a torrent-size estimate |
| 1119 | [ ] | Seeding policy and ratios: add a piece-size explanation |
| 1120 | [ ] | Seeding policy and ratios: add a block-level corruption report |
| 1121 | [ ] | Seeding policy and ratios: add a bad-peer identification |
| 1122 | [ ] | Seeding policy and ratios: add a rate-limit explainer |
| 1123 | [ ] | Seeding policy and ratios: add a uTP vs TCP toggle |
| 1124 | [ ] | Seeding policy and ratios: add an encryption-mode explainer |
| 1125 | [ ] | Seeding policy and ratios: add a privacy notice for IP exposure |
| 1126 | [ ] | Seeding policy and ratios: add a NAT/port-mapping status |
| 1127 | [ ] | Seeding policy and ratios: add a DDoS/abuse report path |
| 1128 | [ ] | Seeding policy and ratios: add a rate limit per IP |
| 1129 | [ ] | Seeding policy and ratios: add a logging redaction policy |
| 1130 | [ ] | Seeding policy and ratios: add a swarm status tooltip |
| 1131 | [ ] | Seeding policy and ratios: add a loading skeleton for swarm data |
| 1132 | [ ] | Seeding policy and ratios: add an empty state for no peers |
| 1133 | [ ] | Seeding policy and ratios: add a partial-failure summary |
| 1134 | [ ] | Seeding policy and ratios: add a retry with backoff |
| 1135 | [ ] | Seeding policy and ratios: add a cache-busting refresh |
| 1136 | [ ] | Seeding policy and ratios: add a last-updated timestamp |
| 1137 | [ ] | Seeding policy and ratios: add a source-to-record provenance link |
| 1138 | [ ] | Seeding policy and ratios: add a license summary block |
| 1139 | [ ] | Seeding policy and ratios: add a source-quality score |
| 1140 | [ ] | Seeding policy and ratios: add a duplicate-upload notice |
| 1141 | [ ] | Seeding policy and ratios: add a quota and size preflight |
| 1142 | [ ] | Seeding policy and ratios: add a progress label with units |
| 1143 | [ ] | Seeding policy and ratios: add a cancel-with-confirmation |
| 1144 | [ ] | Seeding policy and ratios: add a draft autosave |
| 1145 | [ ] | Seeding policy and ratios: add a keyboard shortcut for start/stop |
| 1146 | [ ] | Seeding policy and ratios: add a focus-visible state for controls |
| 1147 | [ ] | Seeding policy and ratios: add a screen-reader announcement for status changes |
| 1148 | [ ] | Seeding policy and ratios: add a reduced-motion variant |
| 1149 | [ ] | Seeding policy and ratios: add a high-contrast mode |
| 1150 | [ ] | Seeding policy and ratios: add a text-size selector |
| 1151 | [ ] | Seeding policy and ratios: add a print stylesheet |
| 1152 | [ ] | Seeding policy and ratios: add a shareable swarm view |
| 1153 | [ ] | Seeding policy and ratios: add an embed widget |
| 1154 | [ ] | Seeding policy and ratios: add a JSON status endpoint |
| 1155 | [ ] | Seeding policy and ratios: add a webhook on state change |
| 1156 | [ ] | Seeding policy and ratios: add a CLI for channel control |
| 1157 | [ ] | Seeding policy and ratios: add a systemd unit |
| 1158 | [ ] | Seeding policy and ratios: add a healthcheck endpoint |
| 1159 | [ ] | Seeding policy and ratios: add a backup/restore for session metadata |
| 1160 | [ ] | Seeding policy and ratios: add a dependency pin and lockfile |
| 1161 | [ ] | Seeding policy and ratios: add a CI test for metadata roundtrip |
| 1162 | [ ] | Seeding policy and ratios: add a fuzz test for torrent parsers |
| 1163 | [ ] | Seeding policy and ratios: add a stress test for many peers |
| 1164 | [ ] | Seeding policy and ratios: add a load test for large files |
| 1165 | [ ] | Seeding policy and ratios: add a benchmark harness |
| 1166 | [ ] | Seeding policy and ratios: add a cost model for bandwidth |
| 1167 | [ ] | Seeding policy and ratios: add a caching policy for torrent metadata |
| 1168 | [ ] | Seeding policy and ratios: add a CDN-friendly static path |
| 1169 | [ ] | Seeding policy and ratios: add a rate limit for API writes |
| 1170 | [ ] | Seeding policy and ratios: add a CSRF review |
| 1171 | [ ] | Seeding policy and ratios: add an auth review for admin |
| 1172 | [ ] | Seeding policy and ratios: add a token rotation plan |
| 1173 | [ ] | Seeding policy and ratios: add a secrets-scanning step |
| 1174 | [ ] | Seeding policy and ratios: add a dependency-audit step |
| 1175 | [ ] | Seeding policy and ratios: add a license-scan step |
| 1176 | [ ] | Seeding policy and ratios: add a privacy-policy template |
| 1177 | [ ] | Seeding policy and ratios: add a cookie/consent flow |
| 1178 | [ ] | Seeding policy and ratios: add a data-retention policy |
| 1179 | [ ] | Seeding policy and ratios: add a deletion flow |
| 1180 | [ ] | Seeding policy and ratios: add an export-your-data flow |
| 1181 | [ ] | Seeding policy and ratios: add a takedown workflow |
| 1182 | [ ] | Seeding policy and ratios: add a moderation queue |
| 1183 | [ ] | Seeding policy and ratios: add a reputation score |
| 1184 | [ ] | Seeding policy and ratios: add a trust badge logic |
| 1185 | [ ] | Seeding policy and ratios: add a provenance timeline |
| 1186 | [ ] | Seeding policy and ratios: add a source-linking rule |
| 1187 | [ ] | Seeding policy and ratios: add a model-card template |
| 1188 | [ ] | Seeding policy and ratios: add a license-citation helper |
| 1189 | [ ] | Seeding policy and ratios: add a download-count privacy note |
| 1190 | [ ] | Seeding policy and ratios: add a waitlist or invite rule |
| 1191 | [ ] | Seeding policy and ratios: add a beta-feedback channel |
| 1192 | [ ] | Seeding policy and ratios: add a changelog |
| 1193 | [ ] | Seeding policy and ratios: add a roadmap |
| 1194 | [ ] | Seeding policy and ratios: add a docs index |
| 1195 | [ ] | Seeding policy and ratios: add a troubleshooting guide |
| 1196 | [ ] | Seeding policy and ratios: add a status page |
| 1197 | [ ] | Seeding policy and ratios: add a support contact |
| 1198 | [ ] | Seeding policy and ratios: add a bug-report template |
| 1199 | [ ] | Seeding policy and ratios: add a feature-request template |
| 1200 | [ ] | Seeding policy and ratios: add a localization pass |
| 1201 | [ ] | Seeding policy and ratios: add a right-to-left layout check |
| 1202 | [ ] | Seeding policy and ratios: add a mobile-first layout |
| 1203 | [ ] | Seeding policy and ratios: add a tablet layout check |
| 1204 | [ ] | Seeding policy and ratios: add a low-end device test |
| 1205 | [ ] | Seeding policy and ratios: add a slow-3G test |
| 1206 | [ ] | Seeding policy and ratios: add a no-JS fallback |
| 1207 | [ ] | Seeding policy and ratios: add a reduced-feature mode |
| 1208 | [ ] | Seeding policy and ratios: add a print/download view |
| 1209 | [ ] | Seeding policy and ratios: add a dark/light toggle |
| 1210 | [ ] | Seeding policy and ratios: add a canonical palette audit |
| 1211 | [ ] | Seeding policy and ratios: add a spacing-scale audit |
| 1212 | [ ] | Seeding policy and ratios: add a type-scale audit |
| 1213 | [ ] | Seeding policy and ratios: add a contrast audit |
| 1214 | [ ] | Seeding policy and ratios: add an icon audit |
| 1215 | [ ] | Seeding policy and ratios: add a focus-order audit |
| 1216 | [ ] | Seeding policy and ratios: add a zoom-200% check |
| 1217 | [ ] | Seeding policy and ratios: add a reduced-motion audit |
| 1218 | [ ] | Seeding policy and ratios: add a performance budget |
| 1219 | [ ] | Seeding policy and ratios: add a bundle-size budget |
| 1220 | [ ] | Seeding policy and ratios: add a caching budget |
| 1221 | [ ] | Seeding policy and ratios: add a lighthouse gate |
| 1222 | [ ] | Seeding policy and ratios: add a playwright smoke test |
| 1223 | [ ] | Seeding policy and ratios: add a visual-regression gate |
| 1224 | [ ] | Seeding policy and ratios: add a design-token test |
| 1225 | [ ] | Seeding policy and ratios: add a copy-review pass |
| 1226 | [ ] | Seeding policy and ratios: add a tone-of-voice review |
| 1227 | [ ] | Seeding policy and ratios: add a legal-review checklist |
| 1228 | [ ] | Seeding policy and ratios: add a privacy-review checklist |
| 1229 | [ ] | Seeding policy and ratios: add a security-review checklist |
| 1230 | [ ] | Seeding policy and ratios: add an accessibility review |
| 1231 | [ ] | Seeding policy and ratios: add a user-testing plan |
| 1232 | [ ] | Seeding policy and ratios: add a usability test script |
| 1233 | [ ] | Seeding policy and ratios: add a feedback loop |
| 1234 | [ ] | Leeching and resume: add a v1/v2/hybrid metadata selector |
| 1235 | [ ] | Leeching and resume: add a Merkle root display |
| 1236 | [ ] | Leeching and resume: add a per-file hash verification |
| 1237 | [ ] | Leeching and resume: add a cross-torrent dedup check |
| 1238 | [ ] | Leeching and resume: add a DHT peer-source label |
| 1239 | [ ] | Leeching and resume: add a tracker health indicator |
| 1240 | [ ] | Leeching and resume: add a peer-source breakdown (tracker/DHT/LSD) |
| 1241 | [ ] | Leeching and resume: add a swarm availability score |
| 1242 | [ ] | Leeching and resume: add an estimated completion time |
| 1243 | [ ] | Leeching and resume: add a resume-point display |
| 1244 | [ ] | Leeching and resume: add a partial-file cleanup notice |
| 1245 | [ ] | Leeching and resume: add a disk-space preflight |
| 1246 | [ ] | Leeching and resume: add a scheduler priority explainer |
| 1247 | [ ] | Leeching and resume: add a seeding-ratio goal |
| 1248 | [ ] | Leeching and resume: add a stop/start-all control |
| 1249 | [ ] | Leeching and resume: add a session health check |
| 1250 | [ ] | Leeching and resume: add a reconnect-after-restart flow |
| 1251 | [ ] | Leeching and resume: add a magnet link import |
| 1252 | [ ] | Leeching and resume: add a web-seed fallback |
| 1253 | [ ] | Leeching and resume: add a torrent-file drag/drop |
| 1254 | [ ] | Leeching and resume: add a infohash paste field |
| 1255 | [ ] | Leeching and resume: add a torrent-size estimate |
| 1256 | [ ] | Leeching and resume: add a piece-size explanation |
| 1257 | [ ] | Leeching and resume: add a block-level corruption report |
| 1258 | [ ] | Leeching and resume: add a bad-peer identification |
| 1259 | [ ] | Leeching and resume: add a rate-limit explainer |
| 1260 | [ ] | Leeching and resume: add a uTP vs TCP toggle |
| 1261 | [ ] | Leeching and resume: add an encryption-mode explainer |
| 1262 | [ ] | Leeching and resume: add a privacy notice for IP exposure |
| 1263 | [ ] | Leeching and resume: add a NAT/port-mapping status |
| 1264 | [ ] | Leeching and resume: add a DDoS/abuse report path |
| 1265 | [ ] | Leeching and resume: add a rate limit per IP |
| 1266 | [ ] | Leeching and resume: add a logging redaction policy |
| 1267 | [ ] | Leeching and resume: add a swarm status tooltip |
| 1268 | [ ] | Leeching and resume: add a loading skeleton for swarm data |
| 1269 | [ ] | Leeching and resume: add an empty state for no peers |
| 1270 | [ ] | Leeching and resume: add a partial-failure summary |
| 1271 | [ ] | Leeching and resume: add a retry with backoff |
| 1272 | [ ] | Leeching and resume: add a cache-busting refresh |
| 1273 | [ ] | Leeching and resume: add a last-updated timestamp |
| 1274 | [ ] | Leeching and resume: add a source-to-record provenance link |
| 1275 | [ ] | Leeching and resume: add a license summary block |
| 1276 | [ ] | Leeching and resume: add a source-quality score |
| 1277 | [ ] | Leeching and resume: add a duplicate-upload notice |
| 1278 | [ ] | Leeching and resume: add a quota and size preflight |
| 1279 | [ ] | Leeching and resume: add a progress label with units |
| 1280 | [ ] | Leeching and resume: add a cancel-with-confirmation |
| 1281 | [ ] | Leeching and resume: add a draft autosave |
| 1282 | [ ] | Leeching and resume: add a keyboard shortcut for start/stop |
| 1283 | [ ] | Leeching and resume: add a focus-visible state for controls |
| 1284 | [ ] | Leeching and resume: add a screen-reader announcement for status changes |
| 1285 | [ ] | Leeching and resume: add a reduced-motion variant |
| 1286 | [ ] | Leeching and resume: add a high-contrast mode |
| 1287 | [ ] | Leeching and resume: add a text-size selector |
| 1288 | [ ] | Leeching and resume: add a print stylesheet |
| 1289 | [ ] | Leeching and resume: add a shareable swarm view |
| 1290 | [ ] | Leeching and resume: add an embed widget |
| 1291 | [ ] | Leeching and resume: add a JSON status endpoint |
| 1292 | [ ] | Leeching and resume: add a webhook on state change |
| 1293 | [ ] | Leeching and resume: add a CLI for channel control |
| 1294 | [ ] | Leeching and resume: add a systemd unit |
| 1295 | [ ] | Leeching and resume: add a healthcheck endpoint |
| 1296 | [ ] | Leeching and resume: add a backup/restore for session metadata |
| 1297 | [ ] | Leeching and resume: add a dependency pin and lockfile |
| 1298 | [ ] | Leeching and resume: add a CI test for metadata roundtrip |
| 1299 | [ ] | Leeching and resume: add a fuzz test for torrent parsers |
| 1300 | [ ] | Leeching and resume: add a stress test for many peers |
| 1301 | [ ] | Leeching and resume: add a load test for large files |
| 1302 | [ ] | Leeching and resume: add a benchmark harness |
| 1303 | [ ] | Leeching and resume: add a cost model for bandwidth |
| 1304 | [ ] | Leeching and resume: add a caching policy for torrent metadata |
| 1305 | [ ] | Leeching and resume: add a CDN-friendly static path |
| 1306 | [ ] | Leeching and resume: add a rate limit for API writes |
| 1307 | [ ] | Leeching and resume: add a CSRF review |
| 1308 | [ ] | Leeching and resume: add an auth review for admin |
| 1309 | [ ] | Leeching and resume: add a token rotation plan |
| 1310 | [ ] | Leeching and resume: add a secrets-scanning step |
| 1311 | [ ] | Leeching and resume: add a dependency-audit step |
| 1312 | [ ] | Leeching and resume: add a license-scan step |
| 1313 | [ ] | Leeching and resume: add a privacy-policy template |
| 1314 | [ ] | Leeching and resume: add a cookie/consent flow |
| 1315 | [ ] | Leeching and resume: add a data-retention policy |
| 1316 | [ ] | Leeching and resume: add a deletion flow |
| 1317 | [ ] | Leeching and resume: add an export-your-data flow |
| 1318 | [ ] | Leeching and resume: add a takedown workflow |
| 1319 | [ ] | Leeching and resume: add a moderation queue |
| 1320 | [ ] | Leeching and resume: add a reputation score |
| 1321 | [ ] | Leeching and resume: add a trust badge logic |
| 1322 | [ ] | Leeching and resume: add a provenance timeline |
| 1323 | [ ] | Leeching and resume: add a source-linking rule |
| 1324 | [ ] | Leeching and resume: add a model-card template |
| 1325 | [ ] | Leeching and resume: add a license-citation helper |
| 1326 | [ ] | Leeching and resume: add a download-count privacy note |
| 1327 | [ ] | Leeching and resume: add a waitlist or invite rule |
| 1328 | [ ] | Leeching and resume: add a beta-feedback channel |
| 1329 | [ ] | Leeching and resume: add a changelog |
| 1330 | [ ] | Leeching and resume: add a roadmap |
| 1331 | [ ] | Leeching and resume: add a docs index |
| 1332 | [ ] | Leeching and resume: add a troubleshooting guide |
| 1333 | [ ] | Leeching and resume: add a status page |
| 1334 | [ ] | Leeching and resume: add a support contact |
| 1335 | [ ] | Leeching and resume: add a bug-report template |
| 1336 | [ ] | Leeching and resume: add a feature-request template |
| 1337 | [ ] | Leeching and resume: add a localization pass |
| 1338 | [ ] | Leeching and resume: add a right-to-left layout check |
| 1339 | [ ] | Leeching and resume: add a mobile-first layout |
| 1340 | [ ] | Leeching and resume: add a tablet layout check |
| 1341 | [ ] | Leeching and resume: add a low-end device test |
| 1342 | [ ] | Leeching and resume: add a slow-3G test |
| 1343 | [ ] | Leeching and resume: add a no-JS fallback |
| 1344 | [ ] | Leeching and resume: add a reduced-feature mode |
| 1345 | [ ] | Leeching and resume: add a print/download view |
| 1346 | [ ] | Leeching and resume: add a dark/light toggle |
| 1347 | [ ] | Leeching and resume: add a canonical palette audit |
| 1348 | [ ] | Leeching and resume: add a spacing-scale audit |
| 1349 | [ ] | Leeching and resume: add a type-scale audit |
| 1350 | [ ] | Leeching and resume: add a contrast audit |
| 1351 | [ ] | Leeching and resume: add an icon audit |
| 1352 | [ ] | Leeching and resume: add a focus-order audit |
| 1353 | [ ] | Leeching and resume: add a zoom-200% check |
| 1354 | [ ] | Leeching and resume: add a reduced-motion audit |
| 1355 | [ ] | Leeching and resume: add a performance budget |
| 1356 | [ ] | Leeching and resume: add a bundle-size budget |
| 1357 | [ ] | Leeching and resume: add a caching budget |
| 1358 | [ ] | Leeching and resume: add a lighthouse gate |
| 1359 | [ ] | Leeching and resume: add a playwright smoke test |
| 1360 | [ ] | Leeching and resume: add a visual-regression gate |
| 1361 | [ ] | Leeching and resume: add a design-token test |
| 1362 | [ ] | Leeching and resume: add a copy-review pass |
| 1363 | [ ] | Leeching and resume: add a tone-of-voice review |
| 1364 | [ ] | Leeching and resume: add a legal-review checklist |
| 1365 | [ ] | Leeching and resume: add a privacy-review checklist |
| 1366 | [ ] | Leeching and resume: add a security-review checklist |
| 1367 | [ ] | Leeching and resume: add an accessibility review |
| 1368 | [ ] | Leeching and resume: add a user-testing plan |
| 1369 | [ ] | Leeching and resume: add a usability test script |
| 1370 | [ ] | Leeching and resume: add a feedback loop |
| 1371 | [ ] | Partial downloads and prioritization: add a v1/v2/hybrid metadata selector |
| 1372 | [ ] | Partial downloads and prioritization: add a Merkle root display |
| 1373 | [ ] | Partial downloads and prioritization: add a per-file hash verification |
| 1374 | [ ] | Partial downloads and prioritization: add a cross-torrent dedup check |
| 1375 | [ ] | Partial downloads and prioritization: add a DHT peer-source label |
| 1376 | [ ] | Partial downloads and prioritization: add a tracker health indicator |
| 1377 | [ ] | Partial downloads and prioritization: add a peer-source breakdown (tracker/DHT/LSD) |
| 1378 | [ ] | Partial downloads and prioritization: add a swarm availability score |
| 1379 | [ ] | Partial downloads and prioritization: add an estimated completion time |
| 1380 | [ ] | Partial downloads and prioritization: add a resume-point display |
| 1381 | [ ] | Partial downloads and prioritization: add a partial-file cleanup notice |
| 1382 | [ ] | Partial downloads and prioritization: add a disk-space preflight |
| 1383 | [ ] | Partial downloads and prioritization: add a scheduler priority explainer |
| 1384 | [ ] | Partial downloads and prioritization: add a seeding-ratio goal |
| 1385 | [ ] | Partial downloads and prioritization: add a stop/start-all control |
| 1386 | [ ] | Partial downloads and prioritization: add a session health check |
| 1387 | [ ] | Partial downloads and prioritization: add a reconnect-after-restart flow |
| 1388 | [ ] | Partial downloads and prioritization: add a magnet link import |
| 1389 | [ ] | Partial downloads and prioritization: add a web-seed fallback |
| 1390 | [ ] | Partial downloads and prioritization: add a torrent-file drag/drop |
| 1391 | [ ] | Partial downloads and prioritization: add a infohash paste field |
| 1392 | [ ] | Partial downloads and prioritization: add a torrent-size estimate |
| 1393 | [ ] | Partial downloads and prioritization: add a piece-size explanation |
| 1394 | [ ] | Partial downloads and prioritization: add a block-level corruption report |
| 1395 | [ ] | Partial downloads and prioritization: add a bad-peer identification |
| 1396 | [ ] | Partial downloads and prioritization: add a rate-limit explainer |
| 1397 | [ ] | Partial downloads and prioritization: add a uTP vs TCP toggle |
| 1398 | [ ] | Partial downloads and prioritization: add an encryption-mode explainer |
| 1399 | [ ] | Partial downloads and prioritization: add a privacy notice for IP exposure |
| 1400 | [ ] | Partial downloads and prioritization: add a NAT/port-mapping status |
| 1401 | [ ] | Partial downloads and prioritization: add a DDoS/abuse report path |
| 1402 | [ ] | Partial downloads and prioritization: add a rate limit per IP |
| 1403 | [ ] | Partial downloads and prioritization: add a logging redaction policy |
| 1404 | [ ] | Partial downloads and prioritization: add a swarm status tooltip |
| 1405 | [ ] | Partial downloads and prioritization: add a loading skeleton for swarm data |
| 1406 | [ ] | Partial downloads and prioritization: add an empty state for no peers |
| 1407 | [ ] | Partial downloads and prioritization: add a partial-failure summary |
| 1408 | [ ] | Partial downloads and prioritization: add a retry with backoff |
| 1409 | [ ] | Partial downloads and prioritization: add a cache-busting refresh |
| 1410 | [ ] | Partial downloads and prioritization: add a last-updated timestamp |
| 1411 | [ ] | Partial downloads and prioritization: add a source-to-record provenance link |
| 1412 | [ ] | Partial downloads and prioritization: add a license summary block |
| 1413 | [ ] | Partial downloads and prioritization: add a source-quality score |
| 1414 | [ ] | Partial downloads and prioritization: add a duplicate-upload notice |
| 1415 | [ ] | Partial downloads and prioritization: add a quota and size preflight |
| 1416 | [ ] | Partial downloads and prioritization: add a progress label with units |
| 1417 | [ ] | Partial downloads and prioritization: add a cancel-with-confirmation |
| 1418 | [ ] | Partial downloads and prioritization: add a draft autosave |
| 1419 | [ ] | Partial downloads and prioritization: add a keyboard shortcut for start/stop |
| 1420 | [ ] | Partial downloads and prioritization: add a focus-visible state for controls |
| 1421 | [ ] | Partial downloads and prioritization: add a screen-reader announcement for status changes |
| 1422 | [ ] | Partial downloads and prioritization: add a reduced-motion variant |
| 1423 | [ ] | Partial downloads and prioritization: add a high-contrast mode |
| 1424 | [ ] | Partial downloads and prioritization: add a text-size selector |
| 1425 | [ ] | Partial downloads and prioritization: add a print stylesheet |
| 1426 | [ ] | Partial downloads and prioritization: add a shareable swarm view |
| 1427 | [ ] | Partial downloads and prioritization: add an embed widget |
| 1428 | [ ] | Partial downloads and prioritization: add a JSON status endpoint |
| 1429 | [ ] | Partial downloads and prioritization: add a webhook on state change |
| 1430 | [ ] | Partial downloads and prioritization: add a CLI for channel control |
| 1431 | [ ] | Partial downloads and prioritization: add a systemd unit |
| 1432 | [ ] | Partial downloads and prioritization: add a healthcheck endpoint |
| 1433 | [ ] | Partial downloads and prioritization: add a backup/restore for session metadata |
| 1434 | [ ] | Partial downloads and prioritization: add a dependency pin and lockfile |
| 1435 | [ ] | Partial downloads and prioritization: add a CI test for metadata roundtrip |
| 1436 | [ ] | Partial downloads and prioritization: add a fuzz test for torrent parsers |
| 1437 | [ ] | Partial downloads and prioritization: add a stress test for many peers |
| 1438 | [ ] | Partial downloads and prioritization: add a load test for large files |
| 1439 | [ ] | Partial downloads and prioritization: add a benchmark harness |
| 1440 | [ ] | Partial downloads and prioritization: add a cost model for bandwidth |
| 1441 | [ ] | Partial downloads and prioritization: add a caching policy for torrent metadata |
| 1442 | [ ] | Partial downloads and prioritization: add a CDN-friendly static path |
| 1443 | [ ] | Partial downloads and prioritization: add a rate limit for API writes |
| 1444 | [ ] | Partial downloads and prioritization: add a CSRF review |
| 1445 | [ ] | Partial downloads and prioritization: add an auth review for admin |
| 1446 | [ ] | Partial downloads and prioritization: add a token rotation plan |
| 1447 | [ ] | Partial downloads and prioritization: add a secrets-scanning step |
| 1448 | [ ] | Partial downloads and prioritization: add a dependency-audit step |
| 1449 | [ ] | Partial downloads and prioritization: add a license-scan step |
| 1450 | [ ] | Partial downloads and prioritization: add a privacy-policy template |
| 1451 | [ ] | Partial downloads and prioritization: add a cookie/consent flow |
| 1452 | [ ] | Partial downloads and prioritization: add a data-retention policy |
| 1453 | [ ] | Partial downloads and prioritization: add a deletion flow |
| 1454 | [ ] | Partial downloads and prioritization: add an export-your-data flow |
| 1455 | [ ] | Partial downloads and prioritization: add a takedown workflow |
| 1456 | [ ] | Partial downloads and prioritization: add a moderation queue |
| 1457 | [ ] | Partial downloads and prioritization: add a reputation score |
| 1458 | [ ] | Partial downloads and prioritization: add a trust badge logic |
| 1459 | [ ] | Partial downloads and prioritization: add a provenance timeline |
| 1460 | [ ] | Partial downloads and prioritization: add a source-linking rule |
| 1461 | [ ] | Partial downloads and prioritization: add a model-card template |
| 1462 | [ ] | Partial downloads and prioritization: add a license-citation helper |
| 1463 | [ ] | Partial downloads and prioritization: add a download-count privacy note |
| 1464 | [ ] | Partial downloads and prioritization: add a waitlist or invite rule |
| 1465 | [ ] | Partial downloads and prioritization: add a beta-feedback channel |
| 1466 | [ ] | Partial downloads and prioritization: add a changelog |
| 1467 | [ ] | Partial downloads and prioritization: add a roadmap |
| 1468 | [ ] | Partial downloads and prioritization: add a docs index |
| 1469 | [ ] | Partial downloads and prioritization: add a troubleshooting guide |
| 1470 | [ ] | Partial downloads and prioritization: add a status page |
| 1471 | [ ] | Partial downloads and prioritization: add a support contact |
| 1472 | [ ] | Partial downloads and prioritization: add a bug-report template |
| 1473 | [ ] | Partial downloads and prioritization: add a feature-request template |
| 1474 | [ ] | Partial downloads and prioritization: add a localization pass |
| 1475 | [ ] | Partial downloads and prioritization: add a right-to-left layout check |
| 1476 | [ ] | Partial downloads and prioritization: add a mobile-first layout |
| 1477 | [ ] | Partial downloads and prioritization: add a tablet layout check |
| 1478 | [ ] | Partial downloads and prioritization: add a low-end device test |
| 1479 | [ ] | Partial downloads and prioritization: add a slow-3G test |
| 1480 | [ ] | Partial downloads and prioritization: add a no-JS fallback |
| 1481 | [ ] | Partial downloads and prioritization: add a reduced-feature mode |
| 1482 | [ ] | Partial downloads and prioritization: add a print/download view |
| 1483 | [ ] | Partial downloads and prioritization: add a dark/light toggle |
| 1484 | [ ] | Partial downloads and prioritization: add a canonical palette audit |
| 1485 | [ ] | Partial downloads and prioritization: add a spacing-scale audit |
| 1486 | [ ] | Partial downloads and prioritization: add a type-scale audit |
| 1487 | [ ] | Partial downloads and prioritization: add a contrast audit |
| 1488 | [ ] | Partial downloads and prioritization: add an icon audit |
| 1489 | [ ] | Partial downloads and prioritization: add a focus-order audit |
| 1490 | [ ] | Partial downloads and prioritization: add a zoom-200% check |
| 1491 | [ ] | Partial downloads and prioritization: add a reduced-motion audit |
| 1492 | [ ] | Partial downloads and prioritization: add a performance budget |
| 1493 | [ ] | Partial downloads and prioritization: add a bundle-size budget |
| 1494 | [ ] | Partial downloads and prioritization: add a caching budget |
| 1495 | [ ] | Partial downloads and prioritization: add a lighthouse gate |
| 1496 | [ ] | Partial downloads and prioritization: add a playwright smoke test |
| 1497 | [ ] | Partial downloads and prioritization: add a visual-regression gate |
| 1498 | [ ] | Partial downloads and prioritization: add a design-token test |
| 1499 | [ ] | Partial downloads and prioritization: add a copy-review pass |
| 1500 | [ ] | Partial downloads and prioritization: add a tone-of-voice review |
| 1501 | [ ] | Partial downloads and prioritization: add a legal-review checklist |
| 1502 | [ ] | Partial downloads and prioritization: add a privacy-review checklist |
| 1503 | [ ] | Partial downloads and prioritization: add a security-review checklist |
| 1504 | [ ] | Partial downloads and prioritization: add an accessibility review |
| 1505 | [ ] | Partial downloads and prioritization: add a user-testing plan |
| 1506 | [ ] | Partial downloads and prioritization: add a usability test script |
| 1507 | [ ] | Partial downloads and prioritization: add a feedback loop |
| 1508 | [ ] | Torrent metadata (v1/v2/hybrid): add a v1/v2/hybrid metadata selector |
| 1509 | [ ] | Torrent metadata (v1/v2/hybrid): add a Merkle root display |
| 1510 | [ ] | Torrent metadata (v1/v2/hybrid): add a per-file hash verification |
| 1511 | [ ] | Torrent metadata (v1/v2/hybrid): add a cross-torrent dedup check |
| 1512 | [ ] | Torrent metadata (v1/v2/hybrid): add a DHT peer-source label |
| 1513 | [ ] | Torrent metadata (v1/v2/hybrid): add a tracker health indicator |
| 1514 | [ ] | Torrent metadata (v1/v2/hybrid): add a peer-source breakdown (tracker/DHT/LSD) |
| 1515 | [ ] | Torrent metadata (v1/v2/hybrid): add a swarm availability score |
| 1516 | [ ] | Torrent metadata (v1/v2/hybrid): add an estimated completion time |
| 1517 | [ ] | Torrent metadata (v1/v2/hybrid): add a resume-point display |
| 1518 | [ ] | Torrent metadata (v1/v2/hybrid): add a partial-file cleanup notice |
| 1519 | [ ] | Torrent metadata (v1/v2/hybrid): add a disk-space preflight |
| 1520 | [ ] | Torrent metadata (v1/v2/hybrid): add a scheduler priority explainer |
| 1521 | [ ] | Torrent metadata (v1/v2/hybrid): add a seeding-ratio goal |
| 1522 | [ ] | Torrent metadata (v1/v2/hybrid): add a stop/start-all control |
| 1523 | [ ] | Torrent metadata (v1/v2/hybrid): add a session health check |
| 1524 | [ ] | Torrent metadata (v1/v2/hybrid): add a reconnect-after-restart flow |
| 1525 | [ ] | Torrent metadata (v1/v2/hybrid): add a magnet link import |
| 1526 | [ ] | Torrent metadata (v1/v2/hybrid): add a web-seed fallback |
| 1527 | [ ] | Torrent metadata (v1/v2/hybrid): add a torrent-file drag/drop |
| 1528 | [ ] | Torrent metadata (v1/v2/hybrid): add a infohash paste field |
| 1529 | [ ] | Torrent metadata (v1/v2/hybrid): add a torrent-size estimate |
| 1530 | [ ] | Torrent metadata (v1/v2/hybrid): add a piece-size explanation |
| 1531 | [ ] | Torrent metadata (v1/v2/hybrid): add a block-level corruption report |
| 1532 | [ ] | Torrent metadata (v1/v2/hybrid): add a bad-peer identification |
| 1533 | [ ] | Torrent metadata (v1/v2/hybrid): add a rate-limit explainer |
| 1534 | [ ] | Torrent metadata (v1/v2/hybrid): add a uTP vs TCP toggle |
| 1535 | [ ] | Torrent metadata (v1/v2/hybrid): add an encryption-mode explainer |
| 1536 | [ ] | Torrent metadata (v1/v2/hybrid): add a privacy notice for IP exposure |
| 1537 | [ ] | Torrent metadata (v1/v2/hybrid): add a NAT/port-mapping status |
| 1538 | [ ] | Torrent metadata (v1/v2/hybrid): add a DDoS/abuse report path |
| 1539 | [ ] | Torrent metadata (v1/v2/hybrid): add a rate limit per IP |
| 1540 | [ ] | Torrent metadata (v1/v2/hybrid): add a logging redaction policy |
| 1541 | [ ] | Torrent metadata (v1/v2/hybrid): add a swarm status tooltip |
| 1542 | [ ] | Torrent metadata (v1/v2/hybrid): add a loading skeleton for swarm data |
| 1543 | [ ] | Torrent metadata (v1/v2/hybrid): add an empty state for no peers |
| 1544 | [ ] | Torrent metadata (v1/v2/hybrid): add a partial-failure summary |
| 1545 | [ ] | Torrent metadata (v1/v2/hybrid): add a retry with backoff |
| 1546 | [ ] | Torrent metadata (v1/v2/hybrid): add a cache-busting refresh |
| 1547 | [ ] | Torrent metadata (v1/v2/hybrid): add a last-updated timestamp |
| 1548 | [ ] | Torrent metadata (v1/v2/hybrid): add a source-to-record provenance link |
| 1549 | [ ] | Torrent metadata (v1/v2/hybrid): add a license summary block |
| 1550 | [ ] | Torrent metadata (v1/v2/hybrid): add a source-quality score |
| 1551 | [ ] | Torrent metadata (v1/v2/hybrid): add a duplicate-upload notice |
| 1552 | [ ] | Torrent metadata (v1/v2/hybrid): add a quota and size preflight |
| 1553 | [ ] | Torrent metadata (v1/v2/hybrid): add a progress label with units |
| 1554 | [ ] | Torrent metadata (v1/v2/hybrid): add a cancel-with-confirmation |
| 1555 | [ ] | Torrent metadata (v1/v2/hybrid): add a draft autosave |
| 1556 | [ ] | Torrent metadata (v1/v2/hybrid): add a keyboard shortcut for start/stop |
| 1557 | [ ] | Torrent metadata (v1/v2/hybrid): add a focus-visible state for controls |
| 1558 | [ ] | Torrent metadata (v1/v2/hybrid): add a screen-reader announcement for status changes |
| 1559 | [ ] | Torrent metadata (v1/v2/hybrid): add a reduced-motion variant |
| 1560 | [ ] | Torrent metadata (v1/v2/hybrid): add a high-contrast mode |
| 1561 | [ ] | Torrent metadata (v1/v2/hybrid): add a text-size selector |
| 1562 | [ ] | Torrent metadata (v1/v2/hybrid): add a print stylesheet |
| 1563 | [ ] | Torrent metadata (v1/v2/hybrid): add a shareable swarm view |
| 1564 | [ ] | Torrent metadata (v1/v2/hybrid): add an embed widget |
| 1565 | [ ] | Torrent metadata (v1/v2/hybrid): add a JSON status endpoint |
| 1566 | [ ] | Torrent metadata (v1/v2/hybrid): add a webhook on state change |
| 1567 | [ ] | Torrent metadata (v1/v2/hybrid): add a CLI for channel control |
| 1568 | [ ] | Torrent metadata (v1/v2/hybrid): add a systemd unit |
| 1569 | [ ] | Torrent metadata (v1/v2/hybrid): add a healthcheck endpoint |
| 1570 | [ ] | Torrent metadata (v1/v2/hybrid): add a backup/restore for session metadata |
| 1571 | [ ] | Torrent metadata (v1/v2/hybrid): add a dependency pin and lockfile |
| 1572 | [ ] | Torrent metadata (v1/v2/hybrid): add a CI test for metadata roundtrip |
| 1573 | [ ] | Torrent metadata (v1/v2/hybrid): add a fuzz test for torrent parsers |
| 1574 | [ ] | Torrent metadata (v1/v2/hybrid): add a stress test for many peers |
| 1575 | [ ] | Torrent metadata (v1/v2/hybrid): add a load test for large files |
| 1576 | [ ] | Torrent metadata (v1/v2/hybrid): add a benchmark harness |
| 1577 | [ ] | Torrent metadata (v1/v2/hybrid): add a cost model for bandwidth |
| 1578 | [ ] | Torrent metadata (v1/v2/hybrid): add a caching policy for torrent metadata |
| 1579 | [ ] | Torrent metadata (v1/v2/hybrid): add a CDN-friendly static path |
| 1580 | [ ] | Torrent metadata (v1/v2/hybrid): add a rate limit for API writes |
| 1581 | [ ] | Torrent metadata (v1/v2/hybrid): add a CSRF review |
| 1582 | [ ] | Torrent metadata (v1/v2/hybrid): add an auth review for admin |
| 1583 | [ ] | Torrent metadata (v1/v2/hybrid): add a token rotation plan |
| 1584 | [ ] | Torrent metadata (v1/v2/hybrid): add a secrets-scanning step |
| 1585 | [ ] | Torrent metadata (v1/v2/hybrid): add a dependency-audit step |
| 1586 | [ ] | Torrent metadata (v1/v2/hybrid): add a license-scan step |
| 1587 | [ ] | Torrent metadata (v1/v2/hybrid): add a privacy-policy template |
| 1588 | [ ] | Torrent metadata (v1/v2/hybrid): add a cookie/consent flow |
| 1589 | [ ] | Torrent metadata (v1/v2/hybrid): add a data-retention policy |
| 1590 | [ ] | Torrent metadata (v1/v2/hybrid): add a deletion flow |
| 1591 | [ ] | Torrent metadata (v1/v2/hybrid): add an export-your-data flow |
| 1592 | [ ] | Torrent metadata (v1/v2/hybrid): add a takedown workflow |
| 1593 | [ ] | Torrent metadata (v1/v2/hybrid): add a moderation queue |
| 1594 | [ ] | Torrent metadata (v1/v2/hybrid): add a reputation score |
| 1595 | [ ] | Torrent metadata (v1/v2/hybrid): add a trust badge logic |
| 1596 | [ ] | Torrent metadata (v1/v2/hybrid): add a provenance timeline |
| 1597 | [ ] | Torrent metadata (v1/v2/hybrid): add a source-linking rule |
| 1598 | [ ] | Torrent metadata (v1/v2/hybrid): add a model-card template |
| 1599 | [ ] | Torrent metadata (v1/v2/hybrid): add a license-citation helper |
| 1600 | [ ] | Torrent metadata (v1/v2/hybrid): add a download-count privacy note |
| 1601 | [ ] | Torrent metadata (v1/v2/hybrid): add a waitlist or invite rule |
| 1602 | [ ] | Torrent metadata (v1/v2/hybrid): add a beta-feedback channel |
| 1603 | [ ] | Torrent metadata (v1/v2/hybrid): add a changelog |
| 1604 | [ ] | Torrent metadata (v1/v2/hybrid): add a roadmap |
| 1605 | [ ] | Torrent metadata (v1/v2/hybrid): add a docs index |
| 1606 | [ ] | Torrent metadata (v1/v2/hybrid): add a troubleshooting guide |
| 1607 | [ ] | Torrent metadata (v1/v2/hybrid): add a status page |
| 1608 | [ ] | Torrent metadata (v1/v2/hybrid): add a support contact |
| 1609 | [ ] | Torrent metadata (v1/v2/hybrid): add a bug-report template |
| 1610 | [ ] | Torrent metadata (v1/v2/hybrid): add a feature-request template |
| 1611 | [ ] | Torrent metadata (v1/v2/hybrid): add a localization pass |
| 1612 | [ ] | Torrent metadata (v1/v2/hybrid): add a right-to-left layout check |
| 1613 | [ ] | Torrent metadata (v1/v2/hybrid): add a mobile-first layout |
| 1614 | [ ] | Torrent metadata (v1/v2/hybrid): add a tablet layout check |
| 1615 | [ ] | Torrent metadata (v1/v2/hybrid): add a low-end device test |
| 1616 | [ ] | Torrent metadata (v1/v2/hybrid): add a slow-3G test |
| 1617 | [ ] | Torrent metadata (v1/v2/hybrid): add a no-JS fallback |
| 1618 | [ ] | Torrent metadata (v1/v2/hybrid): add a reduced-feature mode |
| 1619 | [ ] | Torrent metadata (v1/v2/hybrid): add a print/download view |
| 1620 | [ ] | Torrent metadata (v1/v2/hybrid): add a dark/light toggle |
| 1621 | [ ] | Torrent metadata (v1/v2/hybrid): add a canonical palette audit |
| 1622 | [ ] | Torrent metadata (v1/v2/hybrid): add a spacing-scale audit |
| 1623 | [ ] | Torrent metadata (v1/v2/hybrid): add a type-scale audit |
| 1624 | [ ] | Torrent metadata (v1/v2/hybrid): add a contrast audit |
| 1625 | [ ] | Torrent metadata (v1/v2/hybrid): add an icon audit |
| 1626 | [ ] | Torrent metadata (v1/v2/hybrid): add a focus-order audit |
| 1627 | [ ] | Torrent metadata (v1/v2/hybrid): add a zoom-200% check |
| 1628 | [ ] | Torrent metadata (v1/v2/hybrid): add a reduced-motion audit |
| 1629 | [ ] | Torrent metadata (v1/v2/hybrid): add a performance budget |
| 1630 | [ ] | Torrent metadata (v1/v2/hybrid): add a bundle-size budget |
| 1631 | [ ] | Torrent metadata (v1/v2/hybrid): add a caching budget |
| 1632 | [ ] | Torrent metadata (v1/v2/hybrid): add a lighthouse gate |
| 1633 | [ ] | Torrent metadata (v1/v2/hybrid): add a playwright smoke test |
| 1634 | [ ] | Torrent metadata (v1/v2/hybrid): add a visual-regression gate |
| 1635 | [ ] | Torrent metadata (v1/v2/hybrid): add a design-token test |
| 1636 | [ ] | Torrent metadata (v1/v2/hybrid): add a copy-review pass |
| 1637 | [ ] | Torrent metadata (v1/v2/hybrid): add a tone-of-voice review |
| 1638 | [ ] | Torrent metadata (v1/v2/hybrid): add a legal-review checklist |
| 1639 | [ ] | Torrent metadata (v1/v2/hybrid): add a privacy-review checklist |
| 1640 | [ ] | Torrent metadata (v1/v2/hybrid): add a security-review checklist |
| 1641 | [ ] | Torrent metadata (v1/v2/hybrid): add an accessibility review |
| 1642 | [ ] | Torrent metadata (v1/v2/hybrid): add a user-testing plan |
| 1643 | [ ] | Torrent metadata (v1/v2/hybrid): add a usability test script |
| 1644 | [ ] | Torrent metadata (v1/v2/hybrid): add a feedback loop |
| 1645 | [ ] | Content addressing and dedup: add a v1/v2/hybrid metadata selector |
| 1646 | [ ] | Content addressing and dedup: add a Merkle root display |
| 1647 | [ ] | Content addressing and dedup: add a per-file hash verification |
| 1648 | [ ] | Content addressing and dedup: add a cross-torrent dedup check |
| 1649 | [ ] | Content addressing and dedup: add a DHT peer-source label |
| 1650 | [ ] | Content addressing and dedup: add a tracker health indicator |
| 1651 | [ ] | Content addressing and dedup: add a peer-source breakdown (tracker/DHT/LSD) |
| 1652 | [ ] | Content addressing and dedup: add a swarm availability score |
| 1653 | [ ] | Content addressing and dedup: add an estimated completion time |
| 1654 | [ ] | Content addressing and dedup: add a resume-point display |
| 1655 | [ ] | Content addressing and dedup: add a partial-file cleanup notice |
| 1656 | [ ] | Content addressing and dedup: add a disk-space preflight |
| 1657 | [ ] | Content addressing and dedup: add a scheduler priority explainer |
| 1658 | [ ] | Content addressing and dedup: add a seeding-ratio goal |
| 1659 | [ ] | Content addressing and dedup: add a stop/start-all control |
| 1660 | [ ] | Content addressing and dedup: add a session health check |
| 1661 | [ ] | Content addressing and dedup: add a reconnect-after-restart flow |
| 1662 | [ ] | Content addressing and dedup: add a magnet link import |
| 1663 | [ ] | Content addressing and dedup: add a web-seed fallback |
| 1664 | [ ] | Content addressing and dedup: add a torrent-file drag/drop |
| 1665 | [ ] | Content addressing and dedup: add a infohash paste field |
| 1666 | [ ] | Content addressing and dedup: add a torrent-size estimate |
| 1667 | [ ] | Content addressing and dedup: add a piece-size explanation |
| 1668 | [ ] | Content addressing and dedup: add a block-level corruption report |
| 1669 | [ ] | Content addressing and dedup: add a bad-peer identification |
| 1670 | [ ] | Content addressing and dedup: add a rate-limit explainer |
| 1671 | [ ] | Content addressing and dedup: add a uTP vs TCP toggle |
| 1672 | [ ] | Content addressing and dedup: add an encryption-mode explainer |
| 1673 | [ ] | Content addressing and dedup: add a privacy notice for IP exposure |
| 1674 | [ ] | Content addressing and dedup: add a NAT/port-mapping status |
| 1675 | [ ] | Content addressing and dedup: add a DDoS/abuse report path |
| 1676 | [ ] | Content addressing and dedup: add a rate limit per IP |
| 1677 | [ ] | Content addressing and dedup: add a logging redaction policy |
| 1678 | [ ] | Content addressing and dedup: add a swarm status tooltip |
| 1679 | [ ] | Content addressing and dedup: add a loading skeleton for swarm data |
| 1680 | [ ] | Content addressing and dedup: add an empty state for no peers |
| 1681 | [ ] | Content addressing and dedup: add a partial-failure summary |
| 1682 | [ ] | Content addressing and dedup: add a retry with backoff |
| 1683 | [ ] | Content addressing and dedup: add a cache-busting refresh |
| 1684 | [ ] | Content addressing and dedup: add a last-updated timestamp |
| 1685 | [ ] | Content addressing and dedup: add a source-to-record provenance link |
| 1686 | [ ] | Content addressing and dedup: add a license summary block |
| 1687 | [ ] | Content addressing and dedup: add a source-quality score |
| 1688 | [ ] | Content addressing and dedup: add a duplicate-upload notice |
| 1689 | [ ] | Content addressing and dedup: add a quota and size preflight |
| 1690 | [ ] | Content addressing and dedup: add a progress label with units |
| 1691 | [ ] | Content addressing and dedup: add a cancel-with-confirmation |
| 1692 | [ ] | Content addressing and dedup: add a draft autosave |
| 1693 | [ ] | Content addressing and dedup: add a keyboard shortcut for start/stop |
| 1694 | [ ] | Content addressing and dedup: add a focus-visible state for controls |
| 1695 | [ ] | Content addressing and dedup: add a screen-reader announcement for status changes |
| 1696 | [ ] | Content addressing and dedup: add a reduced-motion variant |
| 1697 | [ ] | Content addressing and dedup: add a high-contrast mode |
| 1698 | [ ] | Content addressing and dedup: add a text-size selector |
| 1699 | [ ] | Content addressing and dedup: add a print stylesheet |
| 1700 | [ ] | Content addressing and dedup: add a shareable swarm view |
| 1701 | [ ] | Content addressing and dedup: add an embed widget |
| 1702 | [ ] | Content addressing and dedup: add a JSON status endpoint |
| 1703 | [ ] | Content addressing and dedup: add a webhook on state change |
| 1704 | [ ] | Content addressing and dedup: add a CLI for channel control |
| 1705 | [ ] | Content addressing and dedup: add a systemd unit |
| 1706 | [ ] | Content addressing and dedup: add a healthcheck endpoint |
| 1707 | [ ] | Content addressing and dedup: add a backup/restore for session metadata |
| 1708 | [ ] | Content addressing and dedup: add a dependency pin and lockfile |
| 1709 | [ ] | Content addressing and dedup: add a CI test for metadata roundtrip |
| 1710 | [ ] | Content addressing and dedup: add a fuzz test for torrent parsers |
| 1711 | [ ] | Content addressing and dedup: add a stress test for many peers |
| 1712 | [ ] | Content addressing and dedup: add a load test for large files |
| 1713 | [ ] | Content addressing and dedup: add a benchmark harness |
| 1714 | [ ] | Content addressing and dedup: add a cost model for bandwidth |
| 1715 | [ ] | Content addressing and dedup: add a caching policy for torrent metadata |
| 1716 | [ ] | Content addressing and dedup: add a CDN-friendly static path |
| 1717 | [ ] | Content addressing and dedup: add a rate limit for API writes |
| 1718 | [ ] | Content addressing and dedup: add a CSRF review |
| 1719 | [ ] | Content addressing and dedup: add an auth review for admin |
| 1720 | [ ] | Content addressing and dedup: add a token rotation plan |
| 1721 | [ ] | Content addressing and dedup: add a secrets-scanning step |
| 1722 | [ ] | Content addressing and dedup: add a dependency-audit step |
| 1723 | [ ] | Content addressing and dedup: add a license-scan step |
| 1724 | [ ] | Content addressing and dedup: add a privacy-policy template |
| 1725 | [ ] | Content addressing and dedup: add a cookie/consent flow |
| 1726 | [ ] | Content addressing and dedup: add a data-retention policy |
| 1727 | [ ] | Content addressing and dedup: add a deletion flow |
| 1728 | [ ] | Content addressing and dedup: add an export-your-data flow |
| 1729 | [ ] | Content addressing and dedup: add a takedown workflow |
| 1730 | [ ] | Content addressing and dedup: add a moderation queue |
| 1731 | [ ] | Content addressing and dedup: add a reputation score |
| 1732 | [ ] | Content addressing and dedup: add a trust badge logic |
| 1733 | [ ] | Content addressing and dedup: add a provenance timeline |
| 1734 | [ ] | Content addressing and dedup: add a source-linking rule |
| 1735 | [ ] | Content addressing and dedup: add a model-card template |
| 1736 | [ ] | Content addressing and dedup: add a license-citation helper |
| 1737 | [ ] | Content addressing and dedup: add a download-count privacy note |
| 1738 | [ ] | Content addressing and dedup: add a waitlist or invite rule |
| 1739 | [ ] | Content addressing and dedup: add a beta-feedback channel |
| 1740 | [ ] | Content addressing and dedup: add a changelog |
| 1741 | [ ] | Content addressing and dedup: add a roadmap |
| 1742 | [ ] | Content addressing and dedup: add a docs index |
| 1743 | [ ] | Content addressing and dedup: add a troubleshooting guide |
| 1744 | [ ] | Content addressing and dedup: add a status page |
| 1745 | [ ] | Content addressing and dedup: add a support contact |
| 1746 | [ ] | Content addressing and dedup: add a bug-report template |
| 1747 | [ ] | Content addressing and dedup: add a feature-request template |
| 1748 | [ ] | Content addressing and dedup: add a localization pass |
| 1749 | [ ] | Content addressing and dedup: add a right-to-left layout check |
| 1750 | [ ] | Content addressing and dedup: add a mobile-first layout |
| 1751 | [ ] | Content addressing and dedup: add a tablet layout check |
| 1752 | [ ] | Content addressing and dedup: add a low-end device test |
| 1753 | [ ] | Content addressing and dedup: add a slow-3G test |
| 1754 | [ ] | Content addressing and dedup: add a no-JS fallback |
| 1755 | [ ] | Content addressing and dedup: add a reduced-feature mode |
| 1756 | [ ] | Content addressing and dedup: add a print/download view |
| 1757 | [ ] | Content addressing and dedup: add a dark/light toggle |
| 1758 | [ ] | Content addressing and dedup: add a canonical palette audit |
| 1759 | [ ] | Content addressing and dedup: add a spacing-scale audit |
| 1760 | [ ] | Content addressing and dedup: add a type-scale audit |
| 1761 | [ ] | Content addressing and dedup: add a contrast audit |
| 1762 | [ ] | Content addressing and dedup: add an icon audit |
| 1763 | [ ] | Content addressing and dedup: add a focus-order audit |
| 1764 | [ ] | Content addressing and dedup: add a zoom-200% check |
| 1765 | [ ] | Content addressing and dedup: add a reduced-motion audit |
| 1766 | [ ] | Content addressing and dedup: add a performance budget |
| 1767 | [ ] | Content addressing and dedup: add a bundle-size budget |
| 1768 | [ ] | Content addressing and dedup: add a caching budget |
| 1769 | [ ] | Content addressing and dedup: add a lighthouse gate |
| 1770 | [ ] | Content addressing and dedup: add a playwright smoke test |
| 1771 | [ ] | Content addressing and dedup: add a visual-regression gate |
| 1772 | [ ] | Content addressing and dedup: add a design-token test |
| 1773 | [ ] | Content addressing and dedup: add a copy-review pass |
| 1774 | [ ] | Content addressing and dedup: add a tone-of-voice review |
| 1775 | [ ] | Content addressing and dedup: add a legal-review checklist |
| 1776 | [ ] | Content addressing and dedup: add a privacy-review checklist |
| 1777 | [ ] | Content addressing and dedup: add a security-review checklist |
| 1778 | [ ] | Content addressing and dedup: add an accessibility review |
| 1779 | [ ] | Content addressing and dedup: add a user-testing plan |
| 1780 | [ ] | Content addressing and dedup: add a usability test script |
| 1781 | [ ] | Content addressing and dedup: add a feedback loop |
| 1782 | [ ] | Verification and corruption: add a v1/v2/hybrid metadata selector |
| 1783 | [ ] | Verification and corruption: add a Merkle root display |
| 1784 | [ ] | Verification and corruption: add a per-file hash verification |
| 1785 | [ ] | Verification and corruption: add a cross-torrent dedup check |
| 1786 | [ ] | Verification and corruption: add a DHT peer-source label |
| 1787 | [ ] | Verification and corruption: add a tracker health indicator |
| 1788 | [ ] | Verification and corruption: add a peer-source breakdown (tracker/DHT/LSD) |
| 1789 | [ ] | Verification and corruption: add a swarm availability score |
| 1790 | [ ] | Verification and corruption: add an estimated completion time |
| 1791 | [ ] | Verification and corruption: add a resume-point display |
| 1792 | [ ] | Verification and corruption: add a partial-file cleanup notice |
| 1793 | [ ] | Verification and corruption: add a disk-space preflight |
| 1794 | [ ] | Verification and corruption: add a scheduler priority explainer |
| 1795 | [ ] | Verification and corruption: add a seeding-ratio goal |
| 1796 | [ ] | Verification and corruption: add a stop/start-all control |
| 1797 | [ ] | Verification and corruption: add a session health check |
| 1798 | [ ] | Verification and corruption: add a reconnect-after-restart flow |
| 1799 | [ ] | Verification and corruption: add a magnet link import |
| 1800 | [ ] | Verification and corruption: add a web-seed fallback |
| 1801 | [ ] | Verification and corruption: add a torrent-file drag/drop |
| 1802 | [ ] | Verification and corruption: add a infohash paste field |
| 1803 | [ ] | Verification and corruption: add a torrent-size estimate |
| 1804 | [ ] | Verification and corruption: add a piece-size explanation |
| 1805 | [ ] | Verification and corruption: add a block-level corruption report |
| 1806 | [ ] | Verification and corruption: add a bad-peer identification |
| 1807 | [ ] | Verification and corruption: add a rate-limit explainer |
| 1808 | [ ] | Verification and corruption: add a uTP vs TCP toggle |
| 1809 | [ ] | Verification and corruption: add an encryption-mode explainer |
| 1810 | [ ] | Verification and corruption: add a privacy notice for IP exposure |
| 1811 | [ ] | Verification and corruption: add a NAT/port-mapping status |
| 1812 | [ ] | Verification and corruption: add a DDoS/abuse report path |
| 1813 | [ ] | Verification and corruption: add a rate limit per IP |
| 1814 | [ ] | Verification and corruption: add a logging redaction policy |
| 1815 | [ ] | Verification and corruption: add a swarm status tooltip |
| 1816 | [ ] | Verification and corruption: add a loading skeleton for swarm data |
| 1817 | [ ] | Verification and corruption: add an empty state for no peers |
| 1818 | [ ] | Verification and corruption: add a partial-failure summary |
| 1819 | [ ] | Verification and corruption: add a retry with backoff |
| 1820 | [ ] | Verification and corruption: add a cache-busting refresh |
| 1821 | [ ] | Verification and corruption: add a last-updated timestamp |
| 1822 | [ ] | Verification and corruption: add a source-to-record provenance link |
| 1823 | [ ] | Verification and corruption: add a license summary block |
| 1824 | [ ] | Verification and corruption: add a source-quality score |
| 1825 | [ ] | Verification and corruption: add a duplicate-upload notice |
| 1826 | [ ] | Verification and corruption: add a quota and size preflight |
| 1827 | [ ] | Verification and corruption: add a progress label with units |
| 1828 | [ ] | Verification and corruption: add a cancel-with-confirmation |
| 1829 | [ ] | Verification and corruption: add a draft autosave |
| 1830 | [ ] | Verification and corruption: add a keyboard shortcut for start/stop |
| 1831 | [ ] | Verification and corruption: add a focus-visible state for controls |
| 1832 | [ ] | Verification and corruption: add a screen-reader announcement for status changes |
| 1833 | [ ] | Verification and corruption: add a reduced-motion variant |
| 1834 | [ ] | Verification and corruption: add a high-contrast mode |
| 1835 | [ ] | Verification and corruption: add a text-size selector |
| 1836 | [ ] | Verification and corruption: add a print stylesheet |
| 1837 | [ ] | Verification and corruption: add a shareable swarm view |
| 1838 | [ ] | Verification and corruption: add an embed widget |
| 1839 | [ ] | Verification and corruption: add a JSON status endpoint |
| 1840 | [ ] | Verification and corruption: add a webhook on state change |
| 1841 | [ ] | Verification and corruption: add a CLI for channel control |
| 1842 | [ ] | Verification and corruption: add a systemd unit |
| 1843 | [ ] | Verification and corruption: add a healthcheck endpoint |
| 1844 | [ ] | Verification and corruption: add a backup/restore for session metadata |
| 1845 | [ ] | Verification and corruption: add a dependency pin and lockfile |
| 1846 | [ ] | Verification and corruption: add a CI test for metadata roundtrip |
| 1847 | [ ] | Verification and corruption: add a fuzz test for torrent parsers |
| 1848 | [ ] | Verification and corruption: add a stress test for many peers |
| 1849 | [ ] | Verification and corruption: add a load test for large files |
| 1850 | [ ] | Verification and corruption: add a benchmark harness |
| 1851 | [ ] | Verification and corruption: add a cost model for bandwidth |
| 1852 | [ ] | Verification and corruption: add a caching policy for torrent metadata |
| 1853 | [ ] | Verification and corruption: add a CDN-friendly static path |
| 1854 | [ ] | Verification and corruption: add a rate limit for API writes |
| 1855 | [ ] | Verification and corruption: add a CSRF review |
| 1856 | [ ] | Verification and corruption: add an auth review for admin |
| 1857 | [ ] | Verification and corruption: add a token rotation plan |
| 1858 | [ ] | Verification and corruption: add a secrets-scanning step |
| 1859 | [ ] | Verification and corruption: add a dependency-audit step |
| 1860 | [ ] | Verification and corruption: add a license-scan step |
| 1861 | [ ] | Verification and corruption: add a privacy-policy template |
| 1862 | [ ] | Verification and corruption: add a cookie/consent flow |
| 1863 | [ ] | Verification and corruption: add a data-retention policy |
| 1864 | [ ] | Verification and corruption: add a deletion flow |
| 1865 | [ ] | Verification and corruption: add an export-your-data flow |
| 1866 | [ ] | Verification and corruption: add a takedown workflow |
| 1867 | [ ] | Verification and corruption: add a moderation queue |
| 1868 | [ ] | Verification and corruption: add a reputation score |
| 1869 | [ ] | Verification and corruption: add a trust badge logic |
| 1870 | [ ] | Verification and corruption: add a provenance timeline |
| 1871 | [ ] | Verification and corruption: add a source-linking rule |
| 1872 | [ ] | Verification and corruption: add a model-card template |
| 1873 | [ ] | Verification and corruption: add a license-citation helper |
| 1874 | [ ] | Verification and corruption: add a download-count privacy note |
| 1875 | [ ] | Verification and corruption: add a waitlist or invite rule |
| 1876 | [ ] | Verification and corruption: add a beta-feedback channel |
| 1877 | [ ] | Verification and corruption: add a changelog |
| 1878 | [ ] | Verification and corruption: add a roadmap |
| 1879 | [ ] | Verification and corruption: add a docs index |
| 1880 | [ ] | Verification and corruption: add a troubleshooting guide |
| 1881 | [ ] | Verification and corruption: add a status page |
| 1882 | [ ] | Verification and corruption: add a support contact |
| 1883 | [ ] | Verification and corruption: add a bug-report template |
| 1884 | [ ] | Verification and corruption: add a feature-request template |
| 1885 | [ ] | Verification and corruption: add a localization pass |
| 1886 | [ ] | Verification and corruption: add a right-to-left layout check |
| 1887 | [ ] | Verification and corruption: add a mobile-first layout |
| 1888 | [ ] | Verification and corruption: add a tablet layout check |
| 1889 | [ ] | Verification and corruption: add a low-end device test |
| 1890 | [ ] | Verification and corruption: add a slow-3G test |
| 1891 | [ ] | Verification and corruption: add a no-JS fallback |
| 1892 | [ ] | Verification and corruption: add a reduced-feature mode |
| 1893 | [ ] | Verification and corruption: add a print/download view |
| 1894 | [ ] | Verification and corruption: add a dark/light toggle |
| 1895 | [ ] | Verification and corruption: add a canonical palette audit |
| 1896 | [ ] | Verification and corruption: add a spacing-scale audit |
| 1897 | [ ] | Verification and corruption: add a type-scale audit |
| 1898 | [ ] | Verification and corruption: add a contrast audit |
| 1899 | [ ] | Verification and corruption: add an icon audit |
| 1900 | [ ] | Verification and corruption: add a focus-order audit |
| 1901 | [ ] | Verification and corruption: add a zoom-200% check |
| 1902 | [ ] | Verification and corruption: add a reduced-motion audit |
| 1903 | [ ] | Verification and corruption: add a performance budget |
| 1904 | [ ] | Verification and corruption: add a bundle-size budget |
| 1905 | [ ] | Verification and corruption: add a caching budget |
| 1906 | [ ] | Verification and corruption: add a lighthouse gate |
| 1907 | [ ] | Verification and corruption: add a playwright smoke test |
| 1908 | [ ] | Verification and corruption: add a visual-regression gate |
| 1909 | [ ] | Verification and corruption: add a design-token test |
| 1910 | [ ] | Verification and corruption: add a copy-review pass |
| 1911 | [ ] | Verification and corruption: add a tone-of-voice review |
| 1912 | [ ] | Verification and corruption: add a legal-review checklist |
| 1913 | [ ] | Verification and corruption: add a privacy-review checklist |
| 1914 | [ ] | Verification and corruption: add a security-review checklist |
| 1915 | [ ] | Verification and corruption: add an accessibility review |
| 1916 | [ ] | Verification and corruption: add a user-testing plan |
| 1917 | [ ] | Verification and corruption: add a usability test script |
| 1918 | [ ] | Verification and corruption: add a feedback loop |
| 1919 | [ ] | Throttling and DPI evasion: add a v1/v2/hybrid metadata selector |
| 1920 | [ ] | Throttling and DPI evasion: add a Merkle root display |
| 1921 | [ ] | Throttling and DPI evasion: add a per-file hash verification |
| 1922 | [ ] | Throttling and DPI evasion: add a cross-torrent dedup check |
| 1923 | [ ] | Throttling and DPI evasion: add a DHT peer-source label |
| 1924 | [ ] | Throttling and DPI evasion: add a tracker health indicator |
| 1925 | [ ] | Throttling and DPI evasion: add a peer-source breakdown (tracker/DHT/LSD) |
| 1926 | [ ] | Throttling and DPI evasion: add a swarm availability score |
| 1927 | [ ] | Throttling and DPI evasion: add an estimated completion time |
| 1928 | [ ] | Throttling and DPI evasion: add a resume-point display |
| 1929 | [ ] | Throttling and DPI evasion: add a partial-file cleanup notice |
| 1930 | [ ] | Throttling and DPI evasion: add a disk-space preflight |
| 1931 | [ ] | Throttling and DPI evasion: add a scheduler priority explainer |
| 1932 | [ ] | Throttling and DPI evasion: add a seeding-ratio goal |
| 1933 | [ ] | Throttling and DPI evasion: add a stop/start-all control |
| 1934 | [ ] | Throttling and DPI evasion: add a session health check |
| 1935 | [ ] | Throttling and DPI evasion: add a reconnect-after-restart flow |
| 1936 | [ ] | Throttling and DPI evasion: add a magnet link import |
| 1937 | [ ] | Throttling and DPI evasion: add a web-seed fallback |
| 1938 | [ ] | Throttling and DPI evasion: add a torrent-file drag/drop |
| 1939 | [ ] | Throttling and DPI evasion: add a infohash paste field |
| 1940 | [ ] | Throttling and DPI evasion: add a torrent-size estimate |
| 1941 | [ ] | Throttling and DPI evasion: add a piece-size explanation |
| 1942 | [ ] | Throttling and DPI evasion: add a block-level corruption report |
| 1943 | [ ] | Throttling and DPI evasion: add a bad-peer identification |
| 1944 | [ ] | Throttling and DPI evasion: add a rate-limit explainer |
| 1945 | [ ] | Throttling and DPI evasion: add a uTP vs TCP toggle |
| 1946 | [ ] | Throttling and DPI evasion: add an encryption-mode explainer |
| 1947 | [ ] | Throttling and DPI evasion: add a privacy notice for IP exposure |
| 1948 | [ ] | Throttling and DPI evasion: add a NAT/port-mapping status |
| 1949 | [ ] | Throttling and DPI evasion: add a DDoS/abuse report path |
| 1950 | [ ] | Throttling and DPI evasion: add a rate limit per IP |
| 1951 | [ ] | Throttling and DPI evasion: add a logging redaction policy |
| 1952 | [ ] | Throttling and DPI evasion: add a swarm status tooltip |
| 1953 | [ ] | Throttling and DPI evasion: add a loading skeleton for swarm data |
| 1954 | [ ] | Throttling and DPI evasion: add an empty state for no peers |
| 1955 | [ ] | Throttling and DPI evasion: add a partial-failure summary |
| 1956 | [ ] | Throttling and DPI evasion: add a retry with backoff |
| 1957 | [ ] | Throttling and DPI evasion: add a cache-busting refresh |
| 1958 | [ ] | Throttling and DPI evasion: add a last-updated timestamp |
| 1959 | [ ] | Throttling and DPI evasion: add a source-to-record provenance link |
| 1960 | [ ] | Throttling and DPI evasion: add a license summary block |
| 1961 | [ ] | Throttling and DPI evasion: add a source-quality score |
| 1962 | [ ] | Throttling and DPI evasion: add a duplicate-upload notice |
| 1963 | [ ] | Throttling and DPI evasion: add a quota and size preflight |
| 1964 | [ ] | Throttling and DPI evasion: add a progress label with units |
| 1965 | [ ] | Throttling and DPI evasion: add a cancel-with-confirmation |
| 1966 | [ ] | Throttling and DPI evasion: add a draft autosave |
| 1967 | [ ] | Throttling and DPI evasion: add a keyboard shortcut for start/stop |
| 1968 | [ ] | Throttling and DPI evasion: add a focus-visible state for controls |
| 1969 | [ ] | Throttling and DPI evasion: add a screen-reader announcement for status changes |
| 1970 | [ ] | Throttling and DPI evasion: add a reduced-motion variant |
| 1971 | [ ] | Throttling and DPI evasion: add a high-contrast mode |
| 1972 | [ ] | Throttling and DPI evasion: add a text-size selector |
| 1973 | [ ] | Throttling and DPI evasion: add a print stylesheet |
| 1974 | [ ] | Throttling and DPI evasion: add a shareable swarm view |
| 1975 | [ ] | Throttling and DPI evasion: add an embed widget |
| 1976 | [ ] | Throttling and DPI evasion: add a JSON status endpoint |
| 1977 | [ ] | Throttling and DPI evasion: add a webhook on state change |
| 1978 | [ ] | Throttling and DPI evasion: add a CLI for channel control |
| 1979 | [ ] | Throttling and DPI evasion: add a systemd unit |
| 1980 | [ ] | Throttling and DPI evasion: add a healthcheck endpoint |
| 1981 | [ ] | Throttling and DPI evasion: add a backup/restore for session metadata |
| 1982 | [ ] | Throttling and DPI evasion: add a dependency pin and lockfile |
| 1983 | [ ] | Throttling and DPI evasion: add a CI test for metadata roundtrip |
| 1984 | [ ] | Throttling and DPI evasion: add a fuzz test for torrent parsers |
| 1985 | [ ] | Throttling and DPI evasion: add a stress test for many peers |
| 1986 | [ ] | Throttling and DPI evasion: add a load test for large files |
| 1987 | [ ] | Throttling and DPI evasion: add a benchmark harness |
| 1988 | [ ] | Throttling and DPI evasion: add a cost model for bandwidth |
| 1989 | [ ] | Throttling and DPI evasion: add a caching policy for torrent metadata |
| 1990 | [ ] | Throttling and DPI evasion: add a CDN-friendly static path |
| 1991 | [ ] | Throttling and DPI evasion: add a rate limit for API writes |
| 1992 | [ ] | Throttling and DPI evasion: add a CSRF review |
| 1993 | [ ] | Throttling and DPI evasion: add an auth review for admin |
| 1994 | [ ] | Throttling and DPI evasion: add a token rotation plan |
| 1995 | [ ] | Throttling and DPI evasion: add a secrets-scanning step |
| 1996 | [ ] | Throttling and DPI evasion: add a dependency-audit step |
| 1997 | [ ] | Throttling and DPI evasion: add a license-scan step |
| 1998 | [ ] | Throttling and DPI evasion: add a privacy-policy template |
| 1999 | [ ] | Throttling and DPI evasion: add a cookie/consent flow |
| 2000 | [ ] | Throttling and DPI evasion: add a data-retention policy |
| 2001 | [ ] | Throttling and DPI evasion: add a deletion flow |
| 2002 | [ ] | Throttling and DPI evasion: add an export-your-data flow |
| 2003 | [ ] | Throttling and DPI evasion: add a takedown workflow |
| 2004 | [ ] | Throttling and DPI evasion: add a moderation queue |
| 2005 | [ ] | Throttling and DPI evasion: add a reputation score |
| 2006 | [ ] | Throttling and DPI evasion: add a trust badge logic |
| 2007 | [ ] | Throttling and DPI evasion: add a provenance timeline |
| 2008 | [ ] | Throttling and DPI evasion: add a source-linking rule |
| 2009 | [ ] | Throttling and DPI evasion: add a model-card template |
| 2010 | [ ] | Throttling and DPI evasion: add a license-citation helper |
| 2011 | [ ] | Throttling and DPI evasion: add a download-count privacy note |
| 2012 | [ ] | Throttling and DPI evasion: add a waitlist or invite rule |
| 2013 | [ ] | Throttling and DPI evasion: add a beta-feedback channel |
| 2014 | [ ] | Throttling and DPI evasion: add a changelog |
| 2015 | [ ] | Throttling and DPI evasion: add a roadmap |
| 2016 | [ ] | Throttling and DPI evasion: add a docs index |
| 2017 | [ ] | Throttling and DPI evasion: add a troubleshooting guide |
| 2018 | [ ] | Throttling and DPI evasion: add a status page |
| 2019 | [ ] | Throttling and DPI evasion: add a support contact |
| 2020 | [ ] | Throttling and DPI evasion: add a bug-report template |
| 2021 | [ ] | Throttling and DPI evasion: add a feature-request template |
| 2022 | [ ] | Throttling and DPI evasion: add a localization pass |
| 2023 | [ ] | Throttling and DPI evasion: add a right-to-left layout check |
| 2024 | [ ] | Throttling and DPI evasion: add a mobile-first layout |
| 2025 | [ ] | Throttling and DPI evasion: add a tablet layout check |
| 2026 | [ ] | Throttling and DPI evasion: add a low-end device test |
| 2027 | [ ] | Throttling and DPI evasion: add a slow-3G test |
| 2028 | [ ] | Throttling and DPI evasion: add a no-JS fallback |
| 2029 | [ ] | Throttling and DPI evasion: add a reduced-feature mode |
| 2030 | [ ] | Throttling and DPI evasion: add a print/download view |
| 2031 | [ ] | Throttling and DPI evasion: add a dark/light toggle |
| 2032 | [ ] | Throttling and DPI evasion: add a canonical palette audit |
| 2033 | [ ] | Throttling and DPI evasion: add a spacing-scale audit |
| 2034 | [ ] | Throttling and DPI evasion: add a type-scale audit |
| 2035 | [ ] | Throttling and DPI evasion: add a contrast audit |
| 2036 | [ ] | Throttling and DPI evasion: add an icon audit |
| 2037 | [ ] | Throttling and DPI evasion: add a focus-order audit |
| 2038 | [ ] | Throttling and DPI evasion: add a zoom-200% check |
| 2039 | [ ] | Throttling and DPI evasion: add a reduced-motion audit |
| 2040 | [ ] | Throttling and DPI evasion: add a performance budget |
| 2041 | [ ] | Throttling and DPI evasion: add a bundle-size budget |
| 2042 | [ ] | Throttling and DPI evasion: add a caching budget |
| 2043 | [ ] | Throttling and DPI evasion: add a lighthouse gate |
| 2044 | [ ] | Throttling and DPI evasion: add a playwright smoke test |
| 2045 | [ ] | Throttling and DPI evasion: add a visual-regression gate |
| 2046 | [ ] | Throttling and DPI evasion: add a design-token test |
| 2047 | [ ] | Throttling and DPI evasion: add a copy-review pass |
| 2048 | [ ] | Throttling and DPI evasion: add a tone-of-voice review |
| 2049 | [ ] | Throttling and DPI evasion: add a legal-review checklist |
| 2050 | [ ] | Throttling and DPI evasion: add a privacy-review checklist |
| 2051 | [ ] | Throttling and DPI evasion: add a security-review checklist |
| 2052 | [ ] | Throttling and DPI evasion: add an accessibility review |
| 2053 | [ ] | Throttling and DPI evasion: add a user-testing plan |
| 2054 | [ ] | Throttling and DPI evasion: add a usability test script |
| 2055 | [ ] | Throttling and DPI evasion: add a feedback loop |
| 2056 | [ ] | Security abuse and DRDoS: add a v1/v2/hybrid metadata selector |
| 2057 | [ ] | Security abuse and DRDoS: add a Merkle root display |
| 2058 | [ ] | Security abuse and DRDoS: add a per-file hash verification |
| 2059 | [ ] | Security abuse and DRDoS: add a cross-torrent dedup check |
| 2060 | [ ] | Security abuse and DRDoS: add a DHT peer-source label |
| 2061 | [ ] | Security abuse and DRDoS: add a tracker health indicator |
| 2062 | [ ] | Security abuse and DRDoS: add a peer-source breakdown (tracker/DHT/LSD) |
| 2063 | [ ] | Security abuse and DRDoS: add a swarm availability score |
| 2064 | [ ] | Security abuse and DRDoS: add an estimated completion time |
| 2065 | [ ] | Security abuse and DRDoS: add a resume-point display |
| 2066 | [ ] | Security abuse and DRDoS: add a partial-file cleanup notice |
| 2067 | [ ] | Security abuse and DRDoS: add a disk-space preflight |
| 2068 | [ ] | Security abuse and DRDoS: add a scheduler priority explainer |
| 2069 | [ ] | Security abuse and DRDoS: add a seeding-ratio goal |
| 2070 | [ ] | Security abuse and DRDoS: add a stop/start-all control |
| 2071 | [ ] | Security abuse and DRDoS: add a session health check |
| 2072 | [ ] | Security abuse and DRDoS: add a reconnect-after-restart flow |
| 2073 | [ ] | Security abuse and DRDoS: add a magnet link import |
| 2074 | [ ] | Security abuse and DRDoS: add a web-seed fallback |
| 2075 | [ ] | Security abuse and DRDoS: add a torrent-file drag/drop |
| 2076 | [ ] | Security abuse and DRDoS: add a infohash paste field |
| 2077 | [ ] | Security abuse and DRDoS: add a torrent-size estimate |
| 2078 | [ ] | Security abuse and DRDoS: add a piece-size explanation |
| 2079 | [ ] | Security abuse and DRDoS: add a block-level corruption report |
| 2080 | [ ] | Security abuse and DRDoS: add a bad-peer identification |
| 2081 | [ ] | Security abuse and DRDoS: add a rate-limit explainer |
| 2082 | [ ] | Security abuse and DRDoS: add a uTP vs TCP toggle |
| 2083 | [ ] | Security abuse and DRDoS: add an encryption-mode explainer |
| 2084 | [ ] | Security abuse and DRDoS: add a privacy notice for IP exposure |
| 2085 | [ ] | Security abuse and DRDoS: add a NAT/port-mapping status |
| 2086 | [ ] | Security abuse and DRDoS: add a DDoS/abuse report path |
| 2087 | [ ] | Security abuse and DRDoS: add a rate limit per IP |
| 2088 | [ ] | Security abuse and DRDoS: add a logging redaction policy |
| 2089 | [ ] | Security abuse and DRDoS: add a swarm status tooltip |
| 2090 | [ ] | Security abuse and DRDoS: add a loading skeleton for swarm data |
| 2091 | [ ] | Security abuse and DRDoS: add an empty state for no peers |
| 2092 | [ ] | Security abuse and DRDoS: add a partial-failure summary |
| 2093 | [ ] | Security abuse and DRDoS: add a retry with backoff |
| 2094 | [ ] | Security abuse and DRDoS: add a cache-busting refresh |
| 2095 | [ ] | Security abuse and DRDoS: add a last-updated timestamp |
| 2096 | [ ] | Security abuse and DRDoS: add a source-to-record provenance link |
| 2097 | [ ] | Security abuse and DRDoS: add a license summary block |
| 2098 | [ ] | Security abuse and DRDoS: add a source-quality score |
| 2099 | [ ] | Security abuse and DRDoS: add a duplicate-upload notice |
| 2100 | [ ] | Security abuse and DRDoS: add a quota and size preflight |
| 2101 | [ ] | Security abuse and DRDoS: add a progress label with units |
| 2102 | [ ] | Security abuse and DRDoS: add a cancel-with-confirmation |
| 2103 | [ ] | Security abuse and DRDoS: add a draft autosave |
| 2104 | [ ] | Security abuse and DRDoS: add a keyboard shortcut for start/stop |
| 2105 | [ ] | Security abuse and DRDoS: add a focus-visible state for controls |
| 2106 | [ ] | Security abuse and DRDoS: add a screen-reader announcement for status changes |
| 2107 | [ ] | Security abuse and DRDoS: add a reduced-motion variant |
| 2108 | [ ] | Security abuse and DRDoS: add a high-contrast mode |
| 2109 | [ ] | Security abuse and DRDoS: add a text-size selector |
| 2110 | [ ] | Security abuse and DRDoS: add a print stylesheet |
| 2111 | [ ] | Security abuse and DRDoS: add a shareable swarm view |
| 2112 | [ ] | Security abuse and DRDoS: add an embed widget |
| 2113 | [ ] | Security abuse and DRDoS: add a JSON status endpoint |
| 2114 | [ ] | Security abuse and DRDoS: add a webhook on state change |
| 2115 | [ ] | Security abuse and DRDoS: add a CLI for channel control |
| 2116 | [ ] | Security abuse and DRDoS: add a systemd unit |
| 2117 | [ ] | Security abuse and DRDoS: add a healthcheck endpoint |
| 2118 | [ ] | Security abuse and DRDoS: add a backup/restore for session metadata |
| 2119 | [ ] | Security abuse and DRDoS: add a dependency pin and lockfile |
| 2120 | [ ] | Security abuse and DRDoS: add a CI test for metadata roundtrip |
| 2121 | [ ] | Security abuse and DRDoS: add a fuzz test for torrent parsers |
| 2122 | [ ] | Security abuse and DRDoS: add a stress test for many peers |
| 2123 | [ ] | Security abuse and DRDoS: add a load test for large files |
| 2124 | [ ] | Security abuse and DRDoS: add a benchmark harness |
| 2125 | [ ] | Security abuse and DRDoS: add a cost model for bandwidth |
| 2126 | [ ] | Security abuse and DRDoS: add a caching policy for torrent metadata |
| 2127 | [ ] | Security abuse and DRDoS: add a CDN-friendly static path |
| 2128 | [ ] | Security abuse and DRDoS: add a rate limit for API writes |
| 2129 | [ ] | Security abuse and DRDoS: add a CSRF review |
| 2130 | [ ] | Security abuse and DRDoS: add an auth review for admin |
| 2131 | [ ] | Security abuse and DRDoS: add a token rotation plan |
| 2132 | [ ] | Security abuse and DRDoS: add a secrets-scanning step |
| 2133 | [ ] | Security abuse and DRDoS: add a dependency-audit step |
| 2134 | [ ] | Security abuse and DRDoS: add a license-scan step |
| 2135 | [ ] | Security abuse and DRDoS: add a privacy-policy template |
| 2136 | [ ] | Security abuse and DRDoS: add a cookie/consent flow |
| 2137 | [ ] | Security abuse and DRDoS: add a data-retention policy |
| 2138 | [ ] | Security abuse and DRDoS: add a deletion flow |
| 2139 | [ ] | Security abuse and DRDoS: add an export-your-data flow |
| 2140 | [ ] | Security abuse and DRDoS: add a takedown workflow |
| 2141 | [ ] | Security abuse and DRDoS: add a moderation queue |
| 2142 | [ ] | Security abuse and DRDoS: add a reputation score |
| 2143 | [ ] | Security abuse and DRDoS: add a trust badge logic |
| 2144 | [ ] | Security abuse and DRDoS: add a provenance timeline |
| 2145 | [ ] | Security abuse and DRDoS: add a source-linking rule |
| 2146 | [ ] | Security abuse and DRDoS: add a model-card template |
| 2147 | [ ] | Security abuse and DRDoS: add a license-citation helper |
| 2148 | [ ] | Security abuse and DRDoS: add a download-count privacy note |
| 2149 | [ ] | Security abuse and DRDoS: add a waitlist or invite rule |
| 2150 | [ ] | Security abuse and DRDoS: add a beta-feedback channel |
| 2151 | [ ] | Security abuse and DRDoS: add a changelog |
| 2152 | [ ] | Security abuse and DRDoS: add a roadmap |
| 2153 | [ ] | Security abuse and DRDoS: add a docs index |
| 2154 | [ ] | Security abuse and DRDoS: add a troubleshooting guide |
| 2155 | [ ] | Security abuse and DRDoS: add a status page |
| 2156 | [ ] | Security abuse and DRDoS: add a support contact |
| 2157 | [ ] | Security abuse and DRDoS: add a bug-report template |
| 2158 | [ ] | Security abuse and DRDoS: add a feature-request template |
| 2159 | [ ] | Security abuse and DRDoS: add a localization pass |
| 2160 | [ ] | Security abuse and DRDoS: add a right-to-left layout check |
| 2161 | [ ] | Security abuse and DRDoS: add a mobile-first layout |
| 2162 | [ ] | Security abuse and DRDoS: add a tablet layout check |
| 2163 | [ ] | Security abuse and DRDoS: add a low-end device test |
| 2164 | [ ] | Security abuse and DRDoS: add a slow-3G test |
| 2165 | [ ] | Security abuse and DRDoS: add a no-JS fallback |
| 2166 | [ ] | Security abuse and DRDoS: add a reduced-feature mode |
| 2167 | [ ] | Security abuse and DRDoS: add a print/download view |
| 2168 | [ ] | Security abuse and DRDoS: add a dark/light toggle |
| 2169 | [ ] | Security abuse and DRDoS: add a canonical palette audit |
| 2170 | [ ] | Security abuse and DRDoS: add a spacing-scale audit |
| 2171 | [ ] | Security abuse and DRDoS: add a type-scale audit |
| 2172 | [ ] | Security abuse and DRDoS: add a contrast audit |
| 2173 | [ ] | Security abuse and DRDoS: add an icon audit |
| 2174 | [ ] | Security abuse and DRDoS: add a focus-order audit |
| 2175 | [ ] | Security abuse and DRDoS: add a zoom-200% check |
| 2176 | [ ] | Security abuse and DRDoS: add a reduced-motion audit |
| 2177 | [ ] | Security abuse and DRDoS: add a performance budget |
| 2178 | [ ] | Security abuse and DRDoS: add a bundle-size budget |
| 2179 | [ ] | Security abuse and DRDoS: add a caching budget |
| 2180 | [ ] | Security abuse and DRDoS: add a lighthouse gate |
| 2181 | [ ] | Security abuse and DRDoS: add a playwright smoke test |
| 2182 | [ ] | Security abuse and DRDoS: add a visual-regression gate |
| 2183 | [ ] | Security abuse and DRDoS: add a design-token test |
| 2184 | [ ] | Security abuse and DRDoS: add a copy-review pass |
| 2185 | [ ] | Security abuse and DRDoS: add a tone-of-voice review |
| 2186 | [ ] | Security abuse and DRDoS: add a legal-review checklist |
| 2187 | [ ] | Security abuse and DRDoS: add a privacy-review checklist |
| 2188 | [ ] | Security abuse and DRDoS: add a security-review checklist |
| 2189 | [ ] | Security abuse and DRDoS: add an accessibility review |
| 2190 | [ ] | Security abuse and DRDoS: add a user-testing plan |
| 2191 | [ ] | Security abuse and DRDoS: add a usability test script |
| 2192 | [ ] | Security abuse and DRDoS: add a feedback loop |
| 2193 | [ ] | Privacy and IP exposure: add a v1/v2/hybrid metadata selector |
| 2194 | [ ] | Privacy and IP exposure: add a Merkle root display |
| 2195 | [ ] | Privacy and IP exposure: add a per-file hash verification |
| 2196 | [ ] | Privacy and IP exposure: add a cross-torrent dedup check |
| 2197 | [ ] | Privacy and IP exposure: add a DHT peer-source label |
| 2198 | [ ] | Privacy and IP exposure: add a tracker health indicator |
| 2199 | [ ] | Privacy and IP exposure: add a peer-source breakdown (tracker/DHT/LSD) |
| 2200 | [ ] | Privacy and IP exposure: add a swarm availability score |
| 2201 | [ ] | Privacy and IP exposure: add an estimated completion time |
| 2202 | [ ] | Privacy and IP exposure: add a resume-point display |
| 2203 | [ ] | Privacy and IP exposure: add a partial-file cleanup notice |
| 2204 | [ ] | Privacy and IP exposure: add a disk-space preflight |
| 2205 | [ ] | Privacy and IP exposure: add a scheduler priority explainer |
| 2206 | [ ] | Privacy and IP exposure: add a seeding-ratio goal |
| 2207 | [ ] | Privacy and IP exposure: add a stop/start-all control |
| 2208 | [ ] | Privacy and IP exposure: add a session health check |
| 2209 | [ ] | Privacy and IP exposure: add a reconnect-after-restart flow |
| 2210 | [ ] | Privacy and IP exposure: add a magnet link import |
| 2211 | [ ] | Privacy and IP exposure: add a web-seed fallback |
| 2212 | [ ] | Privacy and IP exposure: add a torrent-file drag/drop |
| 2213 | [ ] | Privacy and IP exposure: add a infohash paste field |
| 2214 | [ ] | Privacy and IP exposure: add a torrent-size estimate |
| 2215 | [ ] | Privacy and IP exposure: add a piece-size explanation |
| 2216 | [ ] | Privacy and IP exposure: add a block-level corruption report |
| 2217 | [ ] | Privacy and IP exposure: add a bad-peer identification |
| 2218 | [ ] | Privacy and IP exposure: add a rate-limit explainer |
| 2219 | [ ] | Privacy and IP exposure: add a uTP vs TCP toggle |
| 2220 | [ ] | Privacy and IP exposure: add an encryption-mode explainer |
| 2221 | [ ] | Privacy and IP exposure: add a privacy notice for IP exposure |
| 2222 | [ ] | Privacy and IP exposure: add a NAT/port-mapping status |
| 2223 | [ ] | Privacy and IP exposure: add a DDoS/abuse report path |
| 2224 | [ ] | Privacy and IP exposure: add a rate limit per IP |
| 2225 | [ ] | Privacy and IP exposure: add a logging redaction policy |
| 2226 | [ ] | Privacy and IP exposure: add a swarm status tooltip |
| 2227 | [ ] | Privacy and IP exposure: add a loading skeleton for swarm data |
| 2228 | [ ] | Privacy and IP exposure: add an empty state for no peers |
| 2229 | [ ] | Privacy and IP exposure: add a partial-failure summary |
| 2230 | [ ] | Privacy and IP exposure: add a retry with backoff |
| 2231 | [ ] | Privacy and IP exposure: add a cache-busting refresh |
| 2232 | [ ] | Privacy and IP exposure: add a last-updated timestamp |
| 2233 | [ ] | Privacy and IP exposure: add a source-to-record provenance link |
| 2234 | [ ] | Privacy and IP exposure: add a license summary block |
| 2235 | [ ] | Privacy and IP exposure: add a source-quality score |
| 2236 | [ ] | Privacy and IP exposure: add a duplicate-upload notice |
| 2237 | [ ] | Privacy and IP exposure: add a quota and size preflight |
| 2238 | [ ] | Privacy and IP exposure: add a progress label with units |
| 2239 | [ ] | Privacy and IP exposure: add a cancel-with-confirmation |
| 2240 | [ ] | Privacy and IP exposure: add a draft autosave |
| 2241 | [ ] | Privacy and IP exposure: add a keyboard shortcut for start/stop |
| 2242 | [ ] | Privacy and IP exposure: add a focus-visible state for controls |
| 2243 | [ ] | Privacy and IP exposure: add a screen-reader announcement for status changes |
| 2244 | [ ] | Privacy and IP exposure: add a reduced-motion variant |
| 2245 | [ ] | Privacy and IP exposure: add a high-contrast mode |
| 2246 | [ ] | Privacy and IP exposure: add a text-size selector |
| 2247 | [ ] | Privacy and IP exposure: add a print stylesheet |
| 2248 | [ ] | Privacy and IP exposure: add a shareable swarm view |
| 2249 | [ ] | Privacy and IP exposure: add an embed widget |
| 2250 | [ ] | Privacy and IP exposure: add a JSON status endpoint |
| 2251 | [ ] | Privacy and IP exposure: add a webhook on state change |
| 2252 | [ ] | Privacy and IP exposure: add a CLI for channel control |
| 2253 | [ ] | Privacy and IP exposure: add a systemd unit |
| 2254 | [ ] | Privacy and IP exposure: add a healthcheck endpoint |
| 2255 | [ ] | Privacy and IP exposure: add a backup/restore for session metadata |
| 2256 | [ ] | Privacy and IP exposure: add a dependency pin and lockfile |
| 2257 | [ ] | Privacy and IP exposure: add a CI test for metadata roundtrip |
| 2258 | [ ] | Privacy and IP exposure: add a fuzz test for torrent parsers |
| 2259 | [ ] | Privacy and IP exposure: add a stress test for many peers |
| 2260 | [ ] | Privacy and IP exposure: add a load test for large files |
| 2261 | [ ] | Privacy and IP exposure: add a benchmark harness |
| 2262 | [ ] | Privacy and IP exposure: add a cost model for bandwidth |
| 2263 | [ ] | Privacy and IP exposure: add a caching policy for torrent metadata |
| 2264 | [ ] | Privacy and IP exposure: add a CDN-friendly static path |
| 2265 | [ ] | Privacy and IP exposure: add a rate limit for API writes |
| 2266 | [ ] | Privacy and IP exposure: add a CSRF review |
| 2267 | [ ] | Privacy and IP exposure: add an auth review for admin |
| 2268 | [ ] | Privacy and IP exposure: add a token rotation plan |
| 2269 | [ ] | Privacy and IP exposure: add a secrets-scanning step |
| 2270 | [ ] | Privacy and IP exposure: add a dependency-audit step |
| 2271 | [ ] | Privacy and IP exposure: add a license-scan step |
| 2272 | [ ] | Privacy and IP exposure: add a privacy-policy template |
| 2273 | [ ] | Privacy and IP exposure: add a cookie/consent flow |
| 2274 | [ ] | Privacy and IP exposure: add a data-retention policy |
| 2275 | [ ] | Privacy and IP exposure: add a deletion flow |
| 2276 | [ ] | Privacy and IP exposure: add an export-your-data flow |
| 2277 | [ ] | Privacy and IP exposure: add a takedown workflow |
| 2278 | [ ] | Privacy and IP exposure: add a moderation queue |
| 2279 | [ ] | Privacy and IP exposure: add a reputation score |
| 2280 | [ ] | Privacy and IP exposure: add a trust badge logic |
| 2281 | [ ] | Privacy and IP exposure: add a provenance timeline |
| 2282 | [ ] | Privacy and IP exposure: add a source-linking rule |
| 2283 | [ ] | Privacy and IP exposure: add a model-card template |
| 2284 | [ ] | Privacy and IP exposure: add a license-citation helper |
| 2285 | [ ] | Privacy and IP exposure: add a download-count privacy note |
| 2286 | [ ] | Privacy and IP exposure: add a waitlist or invite rule |
| 2287 | [ ] | Privacy and IP exposure: add a beta-feedback channel |
| 2288 | [ ] | Privacy and IP exposure: add a changelog |
| 2289 | [ ] | Privacy and IP exposure: add a roadmap |
| 2290 | [ ] | Privacy and IP exposure: add a docs index |
| 2291 | [ ] | Privacy and IP exposure: add a troubleshooting guide |
| 2292 | [ ] | Privacy and IP exposure: add a status page |
| 2293 | [ ] | Privacy and IP exposure: add a support contact |
| 2294 | [ ] | Privacy and IP exposure: add a bug-report template |
| 2295 | [ ] | Privacy and IP exposure: add a feature-request template |
| 2296 | [ ] | Privacy and IP exposure: add a localization pass |
| 2297 | [ ] | Privacy and IP exposure: add a right-to-left layout check |
| 2298 | [ ] | Privacy and IP exposure: add a mobile-first layout |
| 2299 | [ ] | Privacy and IP exposure: add a tablet layout check |
| 2300 | [ ] | Privacy and IP exposure: add a low-end device test |
| 2301 | [ ] | Privacy and IP exposure: add a slow-3G test |
| 2302 | [ ] | Privacy and IP exposure: add a no-JS fallback |
| 2303 | [ ] | Privacy and IP exposure: add a reduced-feature mode |
| 2304 | [ ] | Privacy and IP exposure: add a print/download view |
| 2305 | [ ] | Privacy and IP exposure: add a dark/light toggle |
| 2306 | [ ] | Privacy and IP exposure: add a canonical palette audit |
| 2307 | [ ] | Privacy and IP exposure: add a spacing-scale audit |
| 2308 | [ ] | Privacy and IP exposure: add a type-scale audit |
| 2309 | [ ] | Privacy and IP exposure: add a contrast audit |
| 2310 | [ ] | Privacy and IP exposure: add an icon audit |
| 2311 | [ ] | Privacy and IP exposure: add a focus-order audit |
| 2312 | [ ] | Privacy and IP exposure: add a zoom-200% check |
| 2313 | [ ] | Privacy and IP exposure: add a reduced-motion audit |
| 2314 | [ ] | Privacy and IP exposure: add a performance budget |
| 2315 | [ ] | Privacy and IP exposure: add a bundle-size budget |
| 2316 | [ ] | Privacy and IP exposure: add a caching budget |
| 2317 | [ ] | Privacy and IP exposure: add a lighthouse gate |
| 2318 | [ ] | Privacy and IP exposure: add a playwright smoke test |
| 2319 | [ ] | Privacy and IP exposure: add a visual-regression gate |
| 2320 | [ ] | Privacy and IP exposure: add a design-token test |
| 2321 | [ ] | Privacy and IP exposure: add a copy-review pass |
| 2322 | [ ] | Privacy and IP exposure: add a tone-of-voice review |
| 2323 | [ ] | Privacy and IP exposure: add a legal-review checklist |
| 2324 | [ ] | Privacy and IP exposure: add a privacy-review checklist |
| 2325 | [ ] | Privacy and IP exposure: add a security-review checklist |
| 2326 | [ ] | Privacy and IP exposure: add an accessibility review |
| 2327 | [ ] | Privacy and IP exposure: add a user-testing plan |
| 2328 | [ ] | Privacy and IP exposure: add a usability test script |
| 2329 | [ ] | Privacy and IP exposure: add a feedback loop |
| 2330 | [ ] | Network performance and benchmarking: add a v1/v2/hybrid metadata selector |
| 2331 | [ ] | Network performance and benchmarking: add a Merkle root display |
| 2332 | [ ] | Network performance and benchmarking: add a per-file hash verification |
| 2333 | [ ] | Network performance and benchmarking: add a cross-torrent dedup check |
| 2334 | [ ] | Network performance and benchmarking: add a DHT peer-source label |
| 2335 | [ ] | Network performance and benchmarking: add a tracker health indicator |
| 2336 | [ ] | Network performance and benchmarking: add a peer-source breakdown (tracker/DHT/LSD) |
| 2337 | [ ] | Network performance and benchmarking: add a swarm availability score |
| 2338 | [ ] | Network performance and benchmarking: add an estimated completion time |
| 2339 | [ ] | Network performance and benchmarking: add a resume-point display |
| 2340 | [ ] | Network performance and benchmarking: add a partial-file cleanup notice |
| 2341 | [ ] | Network performance and benchmarking: add a disk-space preflight |
| 2342 | [ ] | Network performance and benchmarking: add a scheduler priority explainer |
| 2343 | [ ] | Network performance and benchmarking: add a seeding-ratio goal |
| 2344 | [ ] | Network performance and benchmarking: add a stop/start-all control |
| 2345 | [ ] | Network performance and benchmarking: add a session health check |
| 2346 | [ ] | Network performance and benchmarking: add a reconnect-after-restart flow |
| 2347 | [ ] | Network performance and benchmarking: add a magnet link import |
| 2348 | [ ] | Network performance and benchmarking: add a web-seed fallback |
| 2349 | [ ] | Network performance and benchmarking: add a torrent-file drag/drop |
| 2350 | [ ] | Network performance and benchmarking: add a infohash paste field |
| 2351 | [ ] | Network performance and benchmarking: add a torrent-size estimate |
| 2352 | [ ] | Network performance and benchmarking: add a piece-size explanation |
| 2353 | [ ] | Network performance and benchmarking: add a block-level corruption report |
| 2354 | [ ] | Network performance and benchmarking: add a bad-peer identification |
| 2355 | [ ] | Network performance and benchmarking: add a rate-limit explainer |
| 2356 | [ ] | Network performance and benchmarking: add a uTP vs TCP toggle |
| 2357 | [ ] | Network performance and benchmarking: add an encryption-mode explainer |
| 2358 | [ ] | Network performance and benchmarking: add a privacy notice for IP exposure |
| 2359 | [ ] | Network performance and benchmarking: add a NAT/port-mapping status |
| 2360 | [ ] | Network performance and benchmarking: add a DDoS/abuse report path |
| 2361 | [ ] | Network performance and benchmarking: add a rate limit per IP |
| 2362 | [ ] | Network performance and benchmarking: add a logging redaction policy |
| 2363 | [ ] | Network performance and benchmarking: add a swarm status tooltip |
| 2364 | [ ] | Network performance and benchmarking: add a loading skeleton for swarm data |
| 2365 | [ ] | Network performance and benchmarking: add an empty state for no peers |
| 2366 | [ ] | Network performance and benchmarking: add a partial-failure summary |
| 2367 | [ ] | Network performance and benchmarking: add a retry with backoff |
| 2368 | [ ] | Network performance and benchmarking: add a cache-busting refresh |
| 2369 | [ ] | Network performance and benchmarking: add a last-updated timestamp |
| 2370 | [ ] | Network performance and benchmarking: add a source-to-record provenance link |
| 2371 | [ ] | Network performance and benchmarking: add a license summary block |
| 2372 | [ ] | Network performance and benchmarking: add a source-quality score |
| 2373 | [ ] | Network performance and benchmarking: add a duplicate-upload notice |
| 2374 | [ ] | Network performance and benchmarking: add a quota and size preflight |
| 2375 | [ ] | Network performance and benchmarking: add a progress label with units |
| 2376 | [ ] | Network performance and benchmarking: add a cancel-with-confirmation |
| 2377 | [ ] | Network performance and benchmarking: add a draft autosave |
| 2378 | [ ] | Network performance and benchmarking: add a keyboard shortcut for start/stop |
| 2379 | [ ] | Network performance and benchmarking: add a focus-visible state for controls |
| 2380 | [ ] | Network performance and benchmarking: add a screen-reader announcement for status changes |
| 2381 | [ ] | Network performance and benchmarking: add a reduced-motion variant |
| 2382 | [ ] | Network performance and benchmarking: add a high-contrast mode |
| 2383 | [ ] | Network performance and benchmarking: add a text-size selector |
| 2384 | [ ] | Network performance and benchmarking: add a print stylesheet |
| 2385 | [ ] | Network performance and benchmarking: add a shareable swarm view |
| 2386 | [ ] | Network performance and benchmarking: add an embed widget |
| 2387 | [ ] | Network performance and benchmarking: add a JSON status endpoint |
| 2388 | [ ] | Network performance and benchmarking: add a webhook on state change |
| 2389 | [ ] | Network performance and benchmarking: add a CLI for channel control |
| 2390 | [ ] | Network performance and benchmarking: add a systemd unit |
| 2391 | [ ] | Network performance and benchmarking: add a healthcheck endpoint |
| 2392 | [ ] | Network performance and benchmarking: add a backup/restore for session metadata |
| 2393 | [ ] | Network performance and benchmarking: add a dependency pin and lockfile |
| 2394 | [ ] | Network performance and benchmarking: add a CI test for metadata roundtrip |
| 2395 | [ ] | Network performance and benchmarking: add a fuzz test for torrent parsers |
| 2396 | [ ] | Network performance and benchmarking: add a stress test for many peers |
| 2397 | [ ] | Network performance and benchmarking: add a load test for large files |
| 2398 | [ ] | Network performance and benchmarking: add a benchmark harness |
| 2399 | [ ] | Network performance and benchmarking: add a cost model for bandwidth |
| 2400 | [ ] | Network performance and benchmarking: add a caching policy for torrent metadata |
| 2401 | [ ] | Network performance and benchmarking: add a CDN-friendly static path |
| 2402 | [ ] | Network performance and benchmarking: add a rate limit for API writes |
| 2403 | [ ] | Network performance and benchmarking: add a CSRF review |
| 2404 | [ ] | Network performance and benchmarking: add an auth review for admin |
| 2405 | [ ] | Network performance and benchmarking: add a token rotation plan |
| 2406 | [ ] | Network performance and benchmarking: add a secrets-scanning step |
| 2407 | [ ] | Network performance and benchmarking: add a dependency-audit step |
| 2408 | [ ] | Network performance and benchmarking: add a license-scan step |
| 2409 | [ ] | Network performance and benchmarking: add a privacy-policy template |
| 2410 | [ ] | Network performance and benchmarking: add a cookie/consent flow |
| 2411 | [ ] | Network performance and benchmarking: add a data-retention policy |
| 2412 | [ ] | Network performance and benchmarking: add a deletion flow |
| 2413 | [ ] | Network performance and benchmarking: add an export-your-data flow |
| 2414 | [ ] | Network performance and benchmarking: add a takedown workflow |
| 2415 | [ ] | Network performance and benchmarking: add a moderation queue |
| 2416 | [ ] | Network performance and benchmarking: add a reputation score |
| 2417 | [ ] | Network performance and benchmarking: add a trust badge logic |
| 2418 | [ ] | Network performance and benchmarking: add a provenance timeline |
| 2419 | [ ] | Network performance and benchmarking: add a source-linking rule |
| 2420 | [ ] | Network performance and benchmarking: add a model-card template |
| 2421 | [ ] | Network performance and benchmarking: add a license-citation helper |
| 2422 | [ ] | Network performance and benchmarking: add a download-count privacy note |
| 2423 | [ ] | Network performance and benchmarking: add a waitlist or invite rule |
| 2424 | [ ] | Network performance and benchmarking: add a beta-feedback channel |
| 2425 | [ ] | Network performance and benchmarking: add a changelog |
| 2426 | [ ] | Network performance and benchmarking: add a roadmap |
| 2427 | [ ] | Network performance and benchmarking: add a docs index |
| 2428 | [ ] | Network performance and benchmarking: add a troubleshooting guide |
| 2429 | [ ] | Network performance and benchmarking: add a status page |
| 2430 | [ ] | Network performance and benchmarking: add a support contact |
| 2431 | [ ] | Network performance and benchmarking: add a bug-report template |
| 2432 | [ ] | Network performance and benchmarking: add a feature-request template |
| 2433 | [ ] | Network performance and benchmarking: add a localization pass |
| 2434 | [ ] | Network performance and benchmarking: add a right-to-left layout check |
| 2435 | [ ] | Network performance and benchmarking: add a mobile-first layout |
| 2436 | [ ] | Network performance and benchmarking: add a tablet layout check |
| 2437 | [ ] | Network performance and benchmarking: add a low-end device test |
| 2438 | [ ] | Network performance and benchmarking: add a slow-3G test |
| 2439 | [ ] | Network performance and benchmarking: add a no-JS fallback |
| 2440 | [ ] | Network performance and benchmarking: add a reduced-feature mode |
| 2441 | [ ] | Network performance and benchmarking: add a print/download view |
| 2442 | [ ] | Network performance and benchmarking: add a dark/light toggle |
| 2443 | [ ] | Network performance and benchmarking: add a canonical palette audit |
| 2444 | [ ] | Network performance and benchmarking: add a spacing-scale audit |
| 2445 | [ ] | Network performance and benchmarking: add a type-scale audit |
| 2446 | [ ] | Network performance and benchmarking: add a contrast audit |
| 2447 | [ ] | Network performance and benchmarking: add an icon audit |
| 2448 | [ ] | Network performance and benchmarking: add a focus-order audit |
| 2449 | [ ] | Network performance and benchmarking: add a zoom-200% check |
| 2450 | [ ] | Network performance and benchmarking: add a reduced-motion audit |
| 2451 | [ ] | Network performance and benchmarking: add a performance budget |
| 2452 | [ ] | Network performance and benchmarking: add a bundle-size budget |
| 2453 | [ ] | Network performance and benchmarking: add a caching budget |
| 2454 | [ ] | Network performance and benchmarking: add a lighthouse gate |
| 2455 | [ ] | Network performance and benchmarking: add a playwright smoke test |
| 2456 | [ ] | Network performance and benchmarking: add a visual-regression gate |
| 2457 | [ ] | Network performance and benchmarking: add a design-token test |
| 2458 | [ ] | Network performance and benchmarking: add a copy-review pass |
| 2459 | [ ] | Network performance and benchmarking: add a tone-of-voice review |
| 2460 | [ ] | Network performance and benchmarking: add a legal-review checklist |
| 2461 | [ ] | Network performance and benchmarking: add a privacy-review checklist |
| 2462 | [ ] | Network performance and benchmarking: add a security-review checklist |
| 2463 | [ ] | Network performance and benchmarking: add an accessibility review |
| 2464 | [ ] | Network performance and benchmarking: add a user-testing plan |
| 2465 | [ ] | Network performance and benchmarking: add a usability test script |
| 2466 | [ ] | Network performance and benchmarking: add a feedback loop |
| 2467 | [ ] | Deployment and infrastructure: add a v1/v2/hybrid metadata selector |
| 2468 | [ ] | Deployment and infrastructure: add a Merkle root display |
| 2469 | [ ] | Deployment and infrastructure: add a per-file hash verification |
| 2470 | [ ] | Deployment and infrastructure: add a cross-torrent dedup check |
| 2471 | [ ] | Deployment and infrastructure: add a DHT peer-source label |
| 2472 | [ ] | Deployment and infrastructure: add a tracker health indicator |
| 2473 | [ ] | Deployment and infrastructure: add a peer-source breakdown (tracker/DHT/LSD) |
| 2474 | [ ] | Deployment and infrastructure: add a swarm availability score |
| 2475 | [ ] | Deployment and infrastructure: add an estimated completion time |
| 2476 | [ ] | Deployment and infrastructure: add a resume-point display |
| 2477 | [ ] | Deployment and infrastructure: add a partial-file cleanup notice |
| 2478 | [ ] | Deployment and infrastructure: add a disk-space preflight |
| 2479 | [ ] | Deployment and infrastructure: add a scheduler priority explainer |
| 2480 | [ ] | Deployment and infrastructure: add a seeding-ratio goal |
| 2481 | [ ] | Deployment and infrastructure: add a stop/start-all control |
| 2482 | [ ] | Deployment and infrastructure: add a session health check |
| 2483 | [ ] | Deployment and infrastructure: add a reconnect-after-restart flow |
| 2484 | [ ] | Deployment and infrastructure: add a magnet link import |
| 2485 | [ ] | Deployment and infrastructure: add a web-seed fallback |
| 2486 | [ ] | Deployment and infrastructure: add a torrent-file drag/drop |
| 2487 | [ ] | Deployment and infrastructure: add a infohash paste field |
| 2488 | [ ] | Deployment and infrastructure: add a torrent-size estimate |
| 2489 | [ ] | Deployment and infrastructure: add a piece-size explanation |
| 2490 | [ ] | Deployment and infrastructure: add a block-level corruption report |
| 2491 | [ ] | Deployment and infrastructure: add a bad-peer identification |
| 2492 | [ ] | Deployment and infrastructure: add a rate-limit explainer |
| 2493 | [ ] | Deployment and infrastructure: add a uTP vs TCP toggle |
| 2494 | [ ] | Deployment and infrastructure: add an encryption-mode explainer |
| 2495 | [ ] | Deployment and infrastructure: add a privacy notice for IP exposure |
| 2496 | [ ] | Deployment and infrastructure: add a NAT/port-mapping status |
| 2497 | [ ] | Deployment and infrastructure: add a DDoS/abuse report path |
| 2498 | [ ] | Deployment and infrastructure: add a rate limit per IP |
| 2499 | [ ] | Deployment and infrastructure: add a logging redaction policy |
| 2500 | [ ] | Deployment and infrastructure: add a swarm status tooltip |
| 2501 | [ ] | Deployment and infrastructure: add a loading skeleton for swarm data |
| 2502 | [ ] | Deployment and infrastructure: add an empty state for no peers |
| 2503 | [ ] | Deployment and infrastructure: add a partial-failure summary |
| 2504 | [ ] | Deployment and infrastructure: add a retry with backoff |
| 2505 | [ ] | Deployment and infrastructure: add a cache-busting refresh |
| 2506 | [ ] | Deployment and infrastructure: add a last-updated timestamp |
| 2507 | [ ] | Deployment and infrastructure: add a source-to-record provenance link |
| 2508 | [ ] | Deployment and infrastructure: add a license summary block |
| 2509 | [ ] | Deployment and infrastructure: add a source-quality score |
| 2510 | [ ] | Deployment and infrastructure: add a duplicate-upload notice |
| 2511 | [ ] | Deployment and infrastructure: add a quota and size preflight |
| 2512 | [ ] | Deployment and infrastructure: add a progress label with units |
| 2513 | [ ] | Deployment and infrastructure: add a cancel-with-confirmation |
| 2514 | [ ] | Deployment and infrastructure: add a draft autosave |
| 2515 | [ ] | Deployment and infrastructure: add a keyboard shortcut for start/stop |
| 2516 | [ ] | Deployment and infrastructure: add a focus-visible state for controls |
| 2517 | [ ] | Deployment and infrastructure: add a screen-reader announcement for status changes |
| 2518 | [ ] | Deployment and infrastructure: add a reduced-motion variant |
| 2519 | [ ] | Deployment and infrastructure: add a high-contrast mode |
| 2520 | [ ] | Deployment and infrastructure: add a text-size selector |
| 2521 | [ ] | Deployment and infrastructure: add a print stylesheet |
| 2522 | [ ] | Deployment and infrastructure: add a shareable swarm view |
| 2523 | [ ] | Deployment and infrastructure: add an embed widget |
| 2524 | [ ] | Deployment and infrastructure: add a JSON status endpoint |
| 2525 | [ ] | Deployment and infrastructure: add a webhook on state change |
| 2526 | [ ] | Deployment and infrastructure: add a CLI for channel control |
| 2527 | [ ] | Deployment and infrastructure: add a systemd unit |
| 2528 | [ ] | Deployment and infrastructure: add a healthcheck endpoint |
| 2529 | [ ] | Deployment and infrastructure: add a backup/restore for session metadata |
| 2530 | [ ] | Deployment and infrastructure: add a dependency pin and lockfile |
| 2531 | [ ] | Deployment and infrastructure: add a CI test for metadata roundtrip |
| 2532 | [ ] | Deployment and infrastructure: add a fuzz test for torrent parsers |
| 2533 | [ ] | Deployment and infrastructure: add a stress test for many peers |
| 2534 | [ ] | Deployment and infrastructure: add a load test for large files |
| 2535 | [ ] | Deployment and infrastructure: add a benchmark harness |
| 2536 | [ ] | Deployment and infrastructure: add a cost model for bandwidth |
| 2537 | [ ] | Deployment and infrastructure: add a caching policy for torrent metadata |
| 2538 | [ ] | Deployment and infrastructure: add a CDN-friendly static path |
| 2539 | [ ] | Deployment and infrastructure: add a rate limit for API writes |
| 2540 | [ ] | Deployment and infrastructure: add a CSRF review |
| 2541 | [ ] | Deployment and infrastructure: add an auth review for admin |
| 2542 | [ ] | Deployment and infrastructure: add a token rotation plan |
| 2543 | [ ] | Deployment and infrastructure: add a secrets-scanning step |
| 2544 | [ ] | Deployment and infrastructure: add a dependency-audit step |
| 2545 | [ ] | Deployment and infrastructure: add a license-scan step |
| 2546 | [ ] | Deployment and infrastructure: add a privacy-policy template |
| 2547 | [ ] | Deployment and infrastructure: add a cookie/consent flow |
| 2548 | [ ] | Deployment and infrastructure: add a data-retention policy |
| 2549 | [ ] | Deployment and infrastructure: add a deletion flow |
| 2550 | [ ] | Deployment and infrastructure: add an export-your-data flow |
| 2551 | [ ] | Deployment and infrastructure: add a takedown workflow |
| 2552 | [ ] | Deployment and infrastructure: add a moderation queue |
| 2553 | [ ] | Deployment and infrastructure: add a reputation score |
| 2554 | [ ] | Deployment and infrastructure: add a trust badge logic |
| 2555 | [ ] | Deployment and infrastructure: add a provenance timeline |
| 2556 | [ ] | Deployment and infrastructure: add a source-linking rule |
| 2557 | [ ] | Deployment and infrastructure: add a model-card template |
| 2558 | [ ] | Deployment and infrastructure: add a license-citation helper |
| 2559 | [ ] | Deployment and infrastructure: add a download-count privacy note |
| 2560 | [ ] | Deployment and infrastructure: add a waitlist or invite rule |
| 2561 | [ ] | Deployment and infrastructure: add a beta-feedback channel |
| 2562 | [ ] | Deployment and infrastructure: add a changelog |
| 2563 | [ ] | Deployment and infrastructure: add a roadmap |
| 2564 | [ ] | Deployment and infrastructure: add a docs index |
| 2565 | [ ] | Deployment and infrastructure: add a troubleshooting guide |
| 2566 | [ ] | Deployment and infrastructure: add a status page |
| 2567 | [ ] | Deployment and infrastructure: add a support contact |
| 2568 | [ ] | Deployment and infrastructure: add a bug-report template |
| 2569 | [ ] | Deployment and infrastructure: add a feature-request template |
| 2570 | [ ] | Deployment and infrastructure: add a localization pass |
| 2571 | [ ] | Deployment and infrastructure: add a right-to-left layout check |
| 2572 | [ ] | Deployment and infrastructure: add a mobile-first layout |
| 2573 | [ ] | Deployment and infrastructure: add a tablet layout check |
| 2574 | [ ] | Deployment and infrastructure: add a low-end device test |
| 2575 | [ ] | Deployment and infrastructure: add a slow-3G test |
| 2576 | [ ] | Deployment and infrastructure: add a no-JS fallback |
| 2577 | [ ] | Deployment and infrastructure: add a reduced-feature mode |
| 2578 | [ ] | Deployment and infrastructure: add a print/download view |
| 2579 | [ ] | Deployment and infrastructure: add a dark/light toggle |
| 2580 | [ ] | Deployment and infrastructure: add a canonical palette audit |
| 2581 | [ ] | Deployment and infrastructure: add a spacing-scale audit |
| 2582 | [ ] | Deployment and infrastructure: add a type-scale audit |
| 2583 | [ ] | Deployment and infrastructure: add a contrast audit |
| 2584 | [ ] | Deployment and infrastructure: add an icon audit |
| 2585 | [ ] | Deployment and infrastructure: add a focus-order audit |
| 2586 | [ ] | Deployment and infrastructure: add a zoom-200% check |
| 2587 | [ ] | Deployment and infrastructure: add a reduced-motion audit |
| 2588 | [ ] | Deployment and infrastructure: add a performance budget |
| 2589 | [ ] | Deployment and infrastructure: add a bundle-size budget |
| 2590 | [ ] | Deployment and infrastructure: add a caching budget |
| 2591 | [ ] | Deployment and infrastructure: add a lighthouse gate |
| 2592 | [ ] | Deployment and infrastructure: add a playwright smoke test |
| 2593 | [ ] | Deployment and infrastructure: add a visual-regression gate |
| 2594 | [ ] | Deployment and infrastructure: add a design-token test |
| 2595 | [ ] | Deployment and infrastructure: add a copy-review pass |
| 2596 | [ ] | Deployment and infrastructure: add a tone-of-voice review |
| 2597 | [ ] | Deployment and infrastructure: add a legal-review checklist |
| 2598 | [ ] | Deployment and infrastructure: add a privacy-review checklist |
| 2599 | [ ] | Deployment and infrastructure: add a security-review checklist |
| 2600 | [ ] | Deployment and infrastructure: add an accessibility review |
| 2601 | [ ] | Deployment and infrastructure: add a user-testing plan |
| 2602 | [ ] | Deployment and infrastructure: add a usability test script |
| 2603 | [ ] | Deployment and infrastructure: add a feedback loop |
| 2604 | [ ] | Tracking and analytics: add a v1/v2/hybrid metadata selector |
| 2605 | [ ] | Tracking and analytics: add a Merkle root display |
| 2606 | [ ] | Tracking and analytics: add a per-file hash verification |
| 2607 | [ ] | Tracking and analytics: add a cross-torrent dedup check |
| 2608 | [ ] | Tracking and analytics: add a DHT peer-source label |
| 2609 | [ ] | Tracking and analytics: add a tracker health indicator |
| 2610 | [ ] | Tracking and analytics: add a peer-source breakdown (tracker/DHT/LSD) |
| 2611 | [ ] | Tracking and analytics: add a swarm availability score |
| 2612 | [ ] | Tracking and analytics: add an estimated completion time |
| 2613 | [ ] | Tracking and analytics: add a resume-point display |
| 2614 | [ ] | Tracking and analytics: add a partial-file cleanup notice |
| 2615 | [ ] | Tracking and analytics: add a disk-space preflight |
| 2616 | [ ] | Tracking and analytics: add a scheduler priority explainer |
| 2617 | [ ] | Tracking and analytics: add a seeding-ratio goal |
| 2618 | [ ] | Tracking and analytics: add a stop/start-all control |
| 2619 | [ ] | Tracking and analytics: add a session health check |
| 2620 | [ ] | Tracking and analytics: add a reconnect-after-restart flow |
| 2621 | [ ] | Tracking and analytics: add a magnet link import |
| 2622 | [ ] | Tracking and analytics: add a web-seed fallback |
| 2623 | [ ] | Tracking and analytics: add a torrent-file drag/drop |
| 2624 | [ ] | Tracking and analytics: add a infohash paste field |
| 2625 | [ ] | Tracking and analytics: add a torrent-size estimate |
| 2626 | [ ] | Tracking and analytics: add a piece-size explanation |
| 2627 | [ ] | Tracking and analytics: add a block-level corruption report |
| 2628 | [ ] | Tracking and analytics: add a bad-peer identification |
| 2629 | [ ] | Tracking and analytics: add a rate-limit explainer |
| 2630 | [ ] | Tracking and analytics: add a uTP vs TCP toggle |
| 2631 | [ ] | Tracking and analytics: add an encryption-mode explainer |
| 2632 | [ ] | Tracking and analytics: add a privacy notice for IP exposure |
| 2633 | [ ] | Tracking and analytics: add a NAT/port-mapping status |
| 2634 | [ ] | Tracking and analytics: add a DDoS/abuse report path |
| 2635 | [ ] | Tracking and analytics: add a rate limit per IP |
| 2636 | [ ] | Tracking and analytics: add a logging redaction policy |
| 2637 | [ ] | Tracking and analytics: add a swarm status tooltip |
| 2638 | [ ] | Tracking and analytics: add a loading skeleton for swarm data |
| 2639 | [ ] | Tracking and analytics: add an empty state for no peers |
| 2640 | [ ] | Tracking and analytics: add a partial-failure summary |
| 2641 | [ ] | Tracking and analytics: add a retry with backoff |
| 2642 | [ ] | Tracking and analytics: add a cache-busting refresh |
| 2643 | [ ] | Tracking and analytics: add a last-updated timestamp |
| 2644 | [ ] | Tracking and analytics: add a source-to-record provenance link |
| 2645 | [ ] | Tracking and analytics: add a license summary block |
| 2646 | [ ] | Tracking and analytics: add a source-quality score |
| 2647 | [ ] | Tracking and analytics: add a duplicate-upload notice |
| 2648 | [ ] | Tracking and analytics: add a quota and size preflight |
| 2649 | [ ] | Tracking and analytics: add a progress label with units |
| 2650 | [ ] | Tracking and analytics: add a cancel-with-confirmation |
| 2651 | [ ] | Tracking and analytics: add a draft autosave |
| 2652 | [ ] | Tracking and analytics: add a keyboard shortcut for start/stop |
| 2653 | [ ] | Tracking and analytics: add a focus-visible state for controls |
| 2654 | [ ] | Tracking and analytics: add a screen-reader announcement for status changes |
| 2655 | [ ] | Tracking and analytics: add a reduced-motion variant |
| 2656 | [ ] | Tracking and analytics: add a high-contrast mode |
| 2657 | [ ] | Tracking and analytics: add a text-size selector |
| 2658 | [ ] | Tracking and analytics: add a print stylesheet |
| 2659 | [ ] | Tracking and analytics: add a shareable swarm view |
| 2660 | [ ] | Tracking and analytics: add an embed widget |
| 2661 | [ ] | Tracking and analytics: add a JSON status endpoint |
| 2662 | [ ] | Tracking and analytics: add a webhook on state change |
| 2663 | [ ] | Tracking and analytics: add a CLI for channel control |
| 2664 | [ ] | Tracking and analytics: add a systemd unit |
| 2665 | [ ] | Tracking and analytics: add a healthcheck endpoint |
| 2666 | [ ] | Tracking and analytics: add a backup/restore for session metadata |
| 2667 | [ ] | Tracking and analytics: add a dependency pin and lockfile |
| 2668 | [ ] | Tracking and analytics: add a CI test for metadata roundtrip |
| 2669 | [ ] | Tracking and analytics: add a fuzz test for torrent parsers |
| 2670 | [ ] | Tracking and analytics: add a stress test for many peers |
| 2671 | [ ] | Tracking and analytics: add a load test for large files |
| 2672 | [ ] | Tracking and analytics: add a benchmark harness |
| 2673 | [ ] | Tracking and analytics: add a cost model for bandwidth |
| 2674 | [ ] | Tracking and analytics: add a caching policy for torrent metadata |
| 2675 | [ ] | Tracking and analytics: add a CDN-friendly static path |
| 2676 | [ ] | Tracking and analytics: add a rate limit for API writes |
| 2677 | [ ] | Tracking and analytics: add a CSRF review |
| 2678 | [ ] | Tracking and analytics: add an auth review for admin |
| 2679 | [ ] | Tracking and analytics: add a token rotation plan |
| 2680 | [ ] | Tracking and analytics: add a secrets-scanning step |
| 2681 | [ ] | Tracking and analytics: add a dependency-audit step |
| 2682 | [ ] | Tracking and analytics: add a license-scan step |
| 2683 | [ ] | Tracking and analytics: add a privacy-policy template |
| 2684 | [ ] | Tracking and analytics: add a cookie/consent flow |
| 2685 | [ ] | Tracking and analytics: add a data-retention policy |
| 2686 | [ ] | Tracking and analytics: add a deletion flow |
| 2687 | [ ] | Tracking and analytics: add an export-your-data flow |
| 2688 | [ ] | Tracking and analytics: add a takedown workflow |
| 2689 | [ ] | Tracking and analytics: add a moderation queue |
| 2690 | [ ] | Tracking and analytics: add a reputation score |
| 2691 | [ ] | Tracking and analytics: add a trust badge logic |
| 2692 | [ ] | Tracking and analytics: add a provenance timeline |
| 2693 | [ ] | Tracking and analytics: add a source-linking rule |
| 2694 | [ ] | Tracking and analytics: add a model-card template |
| 2695 | [ ] | Tracking and analytics: add a license-citation helper |
| 2696 | [ ] | Tracking and analytics: add a download-count privacy note |
| 2697 | [ ] | Tracking and analytics: add a waitlist or invite rule |
| 2698 | [ ] | Tracking and analytics: add a beta-feedback channel |
| 2699 | [ ] | Tracking and analytics: add a changelog |
| 2700 | [ ] | Tracking and analytics: add a roadmap |
| 2701 | [ ] | Tracking and analytics: add a docs index |
| 2702 | [ ] | Tracking and analytics: add a troubleshooting guide |
| 2703 | [ ] | Tracking and analytics: add a status page |
| 2704 | [ ] | Tracking and analytics: add a support contact |
| 2705 | [ ] | Tracking and analytics: add a bug-report template |
| 2706 | [ ] | Tracking and analytics: add a feature-request template |
| 2707 | [ ] | Tracking and analytics: add a localization pass |
| 2708 | [ ] | Tracking and analytics: add a right-to-left layout check |
| 2709 | [ ] | Tracking and analytics: add a mobile-first layout |
| 2710 | [ ] | Tracking and analytics: add a tablet layout check |
| 2711 | [ ] | Tracking and analytics: add a low-end device test |
| 2712 | [ ] | Tracking and analytics: add a slow-3G test |
| 2713 | [ ] | Tracking and analytics: add a no-JS fallback |
| 2714 | [ ] | Tracking and analytics: add a reduced-feature mode |
| 2715 | [ ] | Tracking and analytics: add a print/download view |
| 2716 | [ ] | Tracking and analytics: add a dark/light toggle |
| 2717 | [ ] | Tracking and analytics: add a canonical palette audit |
| 2718 | [ ] | Tracking and analytics: add a spacing-scale audit |
| 2719 | [ ] | Tracking and analytics: add a type-scale audit |
| 2720 | [ ] | Tracking and analytics: add a contrast audit |
| 2721 | [ ] | Tracking and analytics: add an icon audit |
| 2722 | [ ] | Tracking and analytics: add a focus-order audit |
| 2723 | [ ] | Tracking and analytics: add a zoom-200% check |
| 2724 | [ ] | Tracking and analytics: add a reduced-motion audit |
| 2725 | [ ] | Tracking and analytics: add a performance budget |
| 2726 | [ ] | Tracking and analytics: add a bundle-size budget |
| 2727 | [ ] | Tracking and analytics: add a caching budget |
| 2728 | [ ] | Tracking and analytics: add a lighthouse gate |
| 2729 | [ ] | Tracking and analytics: add a playwright smoke test |
| 2730 | [ ] | Tracking and analytics: add a visual-regression gate |
| 2731 | [ ] | Tracking and analytics: add a design-token test |
| 2732 | [ ] | Tracking and analytics: add a copy-review pass |
| 2733 | [ ] | Tracking and analytics: add a tone-of-voice review |
| 2734 | [ ] | Tracking and analytics: add a legal-review checklist |
| 2735 | [ ] | Tracking and analytics: add a privacy-review checklist |
| 2736 | [ ] | Tracking and analytics: add a security-review checklist |
| 2737 | [ ] | Tracking and analytics: add an accessibility review |
| 2738 | [ ] | Tracking and analytics: add a user-testing plan |
| 2739 | [ ] | Tracking and analytics: add a usability test script |
| 2740 | [ ] | Tracking and analytics: add a feedback loop |
| 2741 | [ ] | Product/UX of swarm status: add a v1/v2/hybrid metadata selector |
| 2742 | [ ] | Product/UX of swarm status: add a Merkle root display |
| 2743 | [ ] | Product/UX of swarm status: add a per-file hash verification |
| 2744 | [ ] | Product/UX of swarm status: add a cross-torrent dedup check |
| 2745 | [ ] | Product/UX of swarm status: add a DHT peer-source label |
| 2746 | [ ] | Product/UX of swarm status: add a tracker health indicator |
| 2747 | [ ] | Product/UX of swarm status: add a peer-source breakdown (tracker/DHT/LSD) |
| 2748 | [ ] | Product/UX of swarm status: add a swarm availability score |
| 2749 | [ ] | Product/UX of swarm status: add an estimated completion time |
| 2750 | [ ] | Product/UX of swarm status: add a resume-point display |
| 2751 | [ ] | Product/UX of swarm status: add a partial-file cleanup notice |
| 2752 | [ ] | Product/UX of swarm status: add a disk-space preflight |
| 2753 | [ ] | Product/UX of swarm status: add a scheduler priority explainer |
| 2754 | [ ] | Product/UX of swarm status: add a seeding-ratio goal |
| 2755 | [ ] | Product/UX of swarm status: add a stop/start-all control |
| 2756 | [ ] | Product/UX of swarm status: add a session health check |
| 2757 | [ ] | Product/UX of swarm status: add a reconnect-after-restart flow |
| 2758 | [ ] | Product/UX of swarm status: add a magnet link import |
| 2759 | [ ] | Product/UX of swarm status: add a web-seed fallback |
| 2760 | [ ] | Product/UX of swarm status: add a torrent-file drag/drop |
| 2761 | [ ] | Product/UX of swarm status: add a infohash paste field |
| 2762 | [ ] | Product/UX of swarm status: add a torrent-size estimate |
| 2763 | [ ] | Product/UX of swarm status: add a piece-size explanation |
| 2764 | [ ] | Product/UX of swarm status: add a block-level corruption report |
| 2765 | [ ] | Product/UX of swarm status: add a bad-peer identification |
| 2766 | [ ] | Product/UX of swarm status: add a rate-limit explainer |
| 2767 | [ ] | Product/UX of swarm status: add a uTP vs TCP toggle |
| 2768 | [ ] | Product/UX of swarm status: add an encryption-mode explainer |
| 2769 | [ ] | Product/UX of swarm status: add a privacy notice for IP exposure |
| 2770 | [ ] | Product/UX of swarm status: add a NAT/port-mapping status |
| 2771 | [ ] | Product/UX of swarm status: add a DDoS/abuse report path |
| 2772 | [ ] | Product/UX of swarm status: add a rate limit per IP |
| 2773 | [ ] | Product/UX of swarm status: add a logging redaction policy |
| 2774 | [ ] | Product/UX of swarm status: add a swarm status tooltip |
| 2775 | [ ] | Product/UX of swarm status: add a loading skeleton for swarm data |
| 2776 | [ ] | Product/UX of swarm status: add an empty state for no peers |
| 2777 | [ ] | Product/UX of swarm status: add a partial-failure summary |
| 2778 | [ ] | Product/UX of swarm status: add a retry with backoff |
| 2779 | [ ] | Product/UX of swarm status: add a cache-busting refresh |
| 2780 | [ ] | Product/UX of swarm status: add a last-updated timestamp |
| 2781 | [ ] | Product/UX of swarm status: add a source-to-record provenance link |
| 2782 | [ ] | Product/UX of swarm status: add a license summary block |
| 2783 | [ ] | Product/UX of swarm status: add a source-quality score |
| 2784 | [ ] | Product/UX of swarm status: add a duplicate-upload notice |
| 2785 | [ ] | Product/UX of swarm status: add a quota and size preflight |
| 2786 | [ ] | Product/UX of swarm status: add a progress label with units |
| 2787 | [ ] | Product/UX of swarm status: add a cancel-with-confirmation |
| 2788 | [ ] | Product/UX of swarm status: add a draft autosave |
| 2789 | [ ] | Product/UX of swarm status: add a keyboard shortcut for start/stop |
| 2790 | [ ] | Product/UX of swarm status: add a focus-visible state for controls |
| 2791 | [ ] | Product/UX of swarm status: add a screen-reader announcement for status changes |
| 2792 | [ ] | Product/UX of swarm status: add a reduced-motion variant |
| 2793 | [ ] | Product/UX of swarm status: add a high-contrast mode |
| 2794 | [ ] | Product/UX of swarm status: add a text-size selector |
| 2795 | [ ] | Product/UX of swarm status: add a print stylesheet |
| 2796 | [ ] | Product/UX of swarm status: add a shareable swarm view |
| 2797 | [ ] | Product/UX of swarm status: add an embed widget |
| 2798 | [ ] | Product/UX of swarm status: add a JSON status endpoint |
| 2799 | [ ] | Product/UX of swarm status: add a webhook on state change |
| 2800 | [ ] | Product/UX of swarm status: add a CLI for channel control |
| 2801 | [ ] | Product/UX of swarm status: add a systemd unit |
| 2802 | [ ] | Product/UX of swarm status: add a healthcheck endpoint |
| 2803 | [ ] | Product/UX of swarm status: add a backup/restore for session metadata |
| 2804 | [ ] | Product/UX of swarm status: add a dependency pin and lockfile |
| 2805 | [ ] | Product/UX of swarm status: add a CI test for metadata roundtrip |
| 2806 | [ ] | Product/UX of swarm status: add a fuzz test for torrent parsers |
| 2807 | [ ] | Product/UX of swarm status: add a stress test for many peers |
| 2808 | [ ] | Product/UX of swarm status: add a load test for large files |
| 2809 | [ ] | Product/UX of swarm status: add a benchmark harness |
| 2810 | [ ] | Product/UX of swarm status: add a cost model for bandwidth |
| 2811 | [ ] | Product/UX of swarm status: add a caching policy for torrent metadata |
| 2812 | [ ] | Product/UX of swarm status: add a CDN-friendly static path |
| 2813 | [ ] | Product/UX of swarm status: add a rate limit for API writes |
| 2814 | [ ] | Product/UX of swarm status: add a CSRF review |
| 2815 | [ ] | Product/UX of swarm status: add an auth review for admin |
| 2816 | [ ] | Product/UX of swarm status: add a token rotation plan |
| 2817 | [ ] | Product/UX of swarm status: add a secrets-scanning step |
| 2818 | [ ] | Product/UX of swarm status: add a dependency-audit step |
| 2819 | [ ] | Product/UX of swarm status: add a license-scan step |
| 2820 | [ ] | Product/UX of swarm status: add a privacy-policy template |
| 2821 | [ ] | Product/UX of swarm status: add a cookie/consent flow |
| 2822 | [ ] | Product/UX of swarm status: add a data-retention policy |
| 2823 | [ ] | Product/UX of swarm status: add a deletion flow |
| 2824 | [ ] | Product/UX of swarm status: add an export-your-data flow |
| 2825 | [ ] | Product/UX of swarm status: add a takedown workflow |
| 2826 | [ ] | Product/UX of swarm status: add a moderation queue |
| 2827 | [ ] | Product/UX of swarm status: add a reputation score |
| 2828 | [ ] | Product/UX of swarm status: add a trust badge logic |
| 2829 | [ ] | Product/UX of swarm status: add a provenance timeline |
| 2830 | [ ] | Product/UX of swarm status: add a source-linking rule |
| 2831 | [ ] | Product/UX of swarm status: add a model-card template |
| 2832 | [ ] | Product/UX of swarm status: add a license-citation helper |
| 2833 | [ ] | Product/UX of swarm status: add a download-count privacy note |
| 2834 | [ ] | Product/UX of swarm status: add a waitlist or invite rule |
| 2835 | [ ] | Product/UX of swarm status: add a beta-feedback channel |
| 2836 | [ ] | Product/UX of swarm status: add a changelog |
| 2837 | [ ] | Product/UX of swarm status: add a roadmap |
| 2838 | [ ] | Product/UX of swarm status: add a docs index |
| 2839 | [ ] | Product/UX of swarm status: add a troubleshooting guide |
| 2840 | [ ] | Product/UX of swarm status: add a status page |
| 2841 | [ ] | Product/UX of swarm status: add a support contact |
| 2842 | [ ] | Product/UX of swarm status: add a bug-report template |
| 2843 | [ ] | Product/UX of swarm status: add a feature-request template |
| 2844 | [ ] | Product/UX of swarm status: add a localization pass |
| 2845 | [ ] | Product/UX of swarm status: add a right-to-left layout check |
| 2846 | [ ] | Product/UX of swarm status: add a mobile-first layout |
| 2847 | [ ] | Product/UX of swarm status: add a tablet layout check |
| 2848 | [ ] | Product/UX of swarm status: add a low-end device test |
| 2849 | [ ] | Product/UX of swarm status: add a slow-3G test |
| 2850 | [ ] | Product/UX of swarm status: add a no-JS fallback |
| 2851 | [ ] | Product/UX of swarm status: add a reduced-feature mode |
| 2852 | [ ] | Product/UX of swarm status: add a print/download view |
| 2853 | [ ] | Product/UX of swarm status: add a dark/light toggle |
| 2854 | [ ] | Product/UX of swarm status: add a canonical palette audit |
| 2855 | [ ] | Product/UX of swarm status: add a spacing-scale audit |
| 2856 | [ ] | Product/UX of swarm status: add a type-scale audit |
| 2857 | [ ] | Product/UX of swarm status: add a contrast audit |
| 2858 | [ ] | Product/UX of swarm status: add an icon audit |
| 2859 | [ ] | Product/UX of swarm status: add a focus-order audit |
| 2860 | [ ] | Product/UX of swarm status: add a zoom-200% check |
| 2861 | [ ] | Product/UX of swarm status: add a reduced-motion audit |
| 2862 | [ ] | Product/UX of swarm status: add a performance budget |
| 2863 | [ ] | Product/UX of swarm status: add a bundle-size budget |
| 2864 | [ ] | Product/UX of swarm status: add a caching budget |
| 2865 | [ ] | Product/UX of swarm status: add a lighthouse gate |
| 2866 | [ ] | Product/UX of swarm status: add a playwright smoke test |
| 2867 | [ ] | Product/UX of swarm status: add a visual-regression gate |
| 2868 | [ ] | Product/UX of swarm status: add a design-token test |
| 2869 | [ ] | Product/UX of swarm status: add a copy-review pass |
| 2870 | [ ] | Product/UX of swarm status: add a tone-of-voice review |
| 2871 | [ ] | Product/UX of swarm status: add a legal-review checklist |
| 2872 | [ ] | Product/UX of swarm status: add a privacy-review checklist |
| 2873 | [ ] | Product/UX of swarm status: add a security-review checklist |
| 2874 | [ ] | Product/UX of swarm status: add an accessibility review |
| 2875 | [ ] | Product/UX of swarm status: add a user-testing plan |
| 2876 | [ ] | Product/UX of swarm status: add a usability test script |
| 2877 | [ ] | Product/UX of swarm status: add a feedback loop |
| 2878 | [ ] | Catalog and metadata: add a v1/v2/hybrid metadata selector |
| 2879 | [ ] | Catalog and metadata: add a Merkle root display |
| 2880 | [ ] | Catalog and metadata: add a per-file hash verification |
| 2881 | [ ] | Catalog and metadata: add a cross-torrent dedup check |
| 2882 | [ ] | Catalog and metadata: add a DHT peer-source label |
| 2883 | [ ] | Catalog and metadata: add a tracker health indicator |
| 2884 | [ ] | Catalog and metadata: add a peer-source breakdown (tracker/DHT/LSD) |
| 2885 | [ ] | Catalog and metadata: add a swarm availability score |
| 2886 | [ ] | Catalog and metadata: add an estimated completion time |
| 2887 | [ ] | Catalog and metadata: add a resume-point display |
| 2888 | [ ] | Catalog and metadata: add a partial-file cleanup notice |
| 2889 | [ ] | Catalog and metadata: add a disk-space preflight |
| 2890 | [ ] | Catalog and metadata: add a scheduler priority explainer |
| 2891 | [ ] | Catalog and metadata: add a seeding-ratio goal |
| 2892 | [ ] | Catalog and metadata: add a stop/start-all control |
| 2893 | [ ] | Catalog and metadata: add a session health check |
| 2894 | [ ] | Catalog and metadata: add a reconnect-after-restart flow |
| 2895 | [ ] | Catalog and metadata: add a magnet link import |
| 2896 | [ ] | Catalog and metadata: add a web-seed fallback |
| 2897 | [ ] | Catalog and metadata: add a torrent-file drag/drop |
| 2898 | [ ] | Catalog and metadata: add a infohash paste field |
| 2899 | [ ] | Catalog and metadata: add a torrent-size estimate |
| 2900 | [ ] | Catalog and metadata: add a piece-size explanation |
| 2901 | [ ] | Catalog and metadata: add a block-level corruption report |
| 2902 | [ ] | Catalog and metadata: add a bad-peer identification |
| 2903 | [ ] | Catalog and metadata: add a rate-limit explainer |
| 2904 | [ ] | Catalog and metadata: add a uTP vs TCP toggle |
| 2905 | [ ] | Catalog and metadata: add an encryption-mode explainer |
| 2906 | [ ] | Catalog and metadata: add a privacy notice for IP exposure |
| 2907 | [ ] | Catalog and metadata: add a NAT/port-mapping status |
| 2908 | [ ] | Catalog and metadata: add a DDoS/abuse report path |
| 2909 | [ ] | Catalog and metadata: add a rate limit per IP |
| 2910 | [ ] | Catalog and metadata: add a logging redaction policy |
| 2911 | [ ] | Catalog and metadata: add a swarm status tooltip |
| 2912 | [ ] | Catalog and metadata: add a loading skeleton for swarm data |
| 2913 | [ ] | Catalog and metadata: add an empty state for no peers |
| 2914 | [ ] | Catalog and metadata: add a partial-failure summary |
| 2915 | [ ] | Catalog and metadata: add a retry with backoff |
| 2916 | [ ] | Catalog and metadata: add a cache-busting refresh |
| 2917 | [ ] | Catalog and metadata: add a last-updated timestamp |
| 2918 | [ ] | Catalog and metadata: add a source-to-record provenance link |
| 2919 | [ ] | Catalog and metadata: add a license summary block |
| 2920 | [ ] | Catalog and metadata: add a source-quality score |
| 2921 | [ ] | Catalog and metadata: add a duplicate-upload notice |
| 2922 | [ ] | Catalog and metadata: add a quota and size preflight |
| 2923 | [ ] | Catalog and metadata: add a progress label with units |
| 2924 | [ ] | Catalog and metadata: add a cancel-with-confirmation |
| 2925 | [ ] | Catalog and metadata: add a draft autosave |
| 2926 | [ ] | Catalog and metadata: add a keyboard shortcut for start/stop |
| 2927 | [ ] | Catalog and metadata: add a focus-visible state for controls |
| 2928 | [ ] | Catalog and metadata: add a screen-reader announcement for status changes |
| 2929 | [ ] | Catalog and metadata: add a reduced-motion variant |
| 2930 | [ ] | Catalog and metadata: add a high-contrast mode |
| 2931 | [ ] | Catalog and metadata: add a text-size selector |
| 2932 | [ ] | Catalog and metadata: add a print stylesheet |
| 2933 | [ ] | Catalog and metadata: add a shareable swarm view |
| 2934 | [ ] | Catalog and metadata: add an embed widget |
| 2935 | [ ] | Catalog and metadata: add a JSON status endpoint |
| 2936 | [ ] | Catalog and metadata: add a webhook on state change |
| 2937 | [ ] | Catalog and metadata: add a CLI for channel control |
| 2938 | [ ] | Catalog and metadata: add a systemd unit |
| 2939 | [ ] | Catalog and metadata: add a healthcheck endpoint |
| 2940 | [ ] | Catalog and metadata: add a backup/restore for session metadata |
| 2941 | [ ] | Catalog and metadata: add a dependency pin and lockfile |
| 2942 | [ ] | Catalog and metadata: add a CI test for metadata roundtrip |
| 2943 | [ ] | Catalog and metadata: add a fuzz test for torrent parsers |
| 2944 | [ ] | Catalog and metadata: add a stress test for many peers |
| 2945 | [ ] | Catalog and metadata: add a load test for large files |
| 2946 | [ ] | Catalog and metadata: add a benchmark harness |
| 2947 | [ ] | Catalog and metadata: add a cost model for bandwidth |
| 2948 | [ ] | Catalog and metadata: add a caching policy for torrent metadata |
| 2949 | [ ] | Catalog and metadata: add a CDN-friendly static path |
| 2950 | [ ] | Catalog and metadata: add a rate limit for API writes |
| 2951 | [ ] | Catalog and metadata: add a CSRF review |
| 2952 | [ ] | Catalog and metadata: add an auth review for admin |
| 2953 | [ ] | Catalog and metadata: add a token rotation plan |
| 2954 | [ ] | Catalog and metadata: add a secrets-scanning step |
| 2955 | [ ] | Catalog and metadata: add a dependency-audit step |
| 2956 | [ ] | Catalog and metadata: add a license-scan step |
| 2957 | [ ] | Catalog and metadata: add a privacy-policy template |
| 2958 | [ ] | Catalog and metadata: add a cookie/consent flow |
| 2959 | [ ] | Catalog and metadata: add a data-retention policy |
| 2960 | [ ] | Catalog and metadata: add a deletion flow |
| 2961 | [ ] | Catalog and metadata: add an export-your-data flow |
| 2962 | [ ] | Catalog and metadata: add a takedown workflow |
| 2963 | [ ] | Catalog and metadata: add a moderation queue |
| 2964 | [ ] | Catalog and metadata: add a reputation score |
| 2965 | [ ] | Catalog and metadata: add a trust badge logic |
| 2966 | [ ] | Catalog and metadata: add a provenance timeline |
| 2967 | [ ] | Catalog and metadata: add a source-linking rule |
| 2968 | [ ] | Catalog and metadata: add a model-card template |
| 2969 | [ ] | Catalog and metadata: add a license-citation helper |
| 2970 | [ ] | Catalog and metadata: add a download-count privacy note |
| 2971 | [ ] | Catalog and metadata: add a waitlist or invite rule |
| 2972 | [ ] | Catalog and metadata: add a beta-feedback channel |
| 2973 | [ ] | Catalog and metadata: add a changelog |
| 2974 | [ ] | Catalog and metadata: add a roadmap |
| 2975 | [ ] | Catalog and metadata: add a docs index |
| 2976 | [ ] | Catalog and metadata: add a troubleshooting guide |
| 2977 | [ ] | Catalog and metadata: add a status page |
| 2978 | [ ] | Catalog and metadata: add a support contact |
| 2979 | [ ] | Catalog and metadata: add a bug-report template |
| 2980 | [ ] | Catalog and metadata: add a feature-request template |
| 2981 | [ ] | Catalog and metadata: add a localization pass |
| 2982 | [ ] | Catalog and metadata: add a right-to-left layout check |
| 2983 | [ ] | Catalog and metadata: add a mobile-first layout |
| 2984 | [ ] | Catalog and metadata: add a tablet layout check |
| 2985 | [ ] | Catalog and metadata: add a low-end device test |
| 2986 | [ ] | Catalog and metadata: add a slow-3G test |
| 2987 | [ ] | Catalog and metadata: add a no-JS fallback |
| 2988 | [ ] | Catalog and metadata: add a reduced-feature mode |
| 2989 | [ ] | Catalog and metadata: add a print/download view |
| 2990 | [ ] | Catalog and metadata: add a dark/light toggle |
| 2991 | [ ] | Catalog and metadata: add a canonical palette audit |
| 2992 | [ ] | Catalog and metadata: add a spacing-scale audit |
| 2993 | [ ] | Catalog and metadata: add a type-scale audit |
| 2994 | [ ] | Catalog and metadata: add a contrast audit |
| 2995 | [ ] | Catalog and metadata: add an icon audit |
| 2996 | [ ] | Catalog and metadata: add a focus-order audit |
| 2997 | [ ] | Catalog and metadata: add a zoom-200% check |
| 2998 | [ ] | Catalog and metadata: add a reduced-motion audit |
| 2999 | [ ] | Catalog and metadata: add a performance budget |
| 3000 | [ ] | Catalog and metadata: add a bundle-size budget |
| 3001 | [ ] | Catalog and metadata: add a caching budget |
| 3002 | [ ] | Catalog and metadata: add a lighthouse gate |
| 3003 | [ ] | Catalog and metadata: add a playwright smoke test |
| 3004 | [ ] | Catalog and metadata: add a visual-regression gate |
| 3005 | [ ] | Catalog and metadata: add a design-token test |
| 3006 | [ ] | Catalog and metadata: add a copy-review pass |
| 3007 | [ ] | Catalog and metadata: add a tone-of-voice review |
| 3008 | [ ] | Catalog and metadata: add a legal-review checklist |
| 3009 | [ ] | Catalog and metadata: add a privacy-review checklist |
| 3010 | [ ] | Catalog and metadata: add a security-review checklist |
| 3011 | [ ] | Catalog and metadata: add an accessibility review |
| 3012 | [ ] | Catalog and metadata: add a user-testing plan |
| 3013 | [ ] | Catalog and metadata: add a usability test script |
| 3014 | [ ] | Catalog and metadata: add a feedback loop |
| 3015 | [ ] | Uploads and downloads: add a v1/v2/hybrid metadata selector |
| 3016 | [ ] | Uploads and downloads: add a Merkle root display |
| 3017 | [ ] | Uploads and downloads: add a per-file hash verification |
| 3018 | [ ] | Uploads and downloads: add a cross-torrent dedup check |
| 3019 | [ ] | Uploads and downloads: add a DHT peer-source label |
| 3020 | [ ] | Uploads and downloads: add a tracker health indicator |
| 3021 | [ ] | Uploads and downloads: add a peer-source breakdown (tracker/DHT/LSD) |
| 3022 | [ ] | Uploads and downloads: add a swarm availability score |
| 3023 | [ ] | Uploads and downloads: add an estimated completion time |
| 3024 | [ ] | Uploads and downloads: add a resume-point display |
| 3025 | [ ] | Uploads and downloads: add a partial-file cleanup notice |
| 3026 | [ ] | Uploads and downloads: add a disk-space preflight |
| 3027 | [ ] | Uploads and downloads: add a scheduler priority explainer |
| 3028 | [ ] | Uploads and downloads: add a seeding-ratio goal |
| 3029 | [ ] | Uploads and downloads: add a stop/start-all control |
| 3030 | [ ] | Uploads and downloads: add a session health check |
| 3031 | [ ] | Uploads and downloads: add a reconnect-after-restart flow |
| 3032 | [ ] | Uploads and downloads: add a magnet link import |
| 3033 | [ ] | Uploads and downloads: add a web-seed fallback |
| 3034 | [ ] | Uploads and downloads: add a torrent-file drag/drop |
| 3035 | [ ] | Uploads and downloads: add a infohash paste field |
| 3036 | [ ] | Uploads and downloads: add a torrent-size estimate |
| 3037 | [ ] | Uploads and downloads: add a piece-size explanation |
| 3038 | [ ] | Uploads and downloads: add a block-level corruption report |
| 3039 | [ ] | Uploads and downloads: add a bad-peer identification |
| 3040 | [ ] | Uploads and downloads: add a rate-limit explainer |
| 3041 | [ ] | Uploads and downloads: add a uTP vs TCP toggle |
| 3042 | [ ] | Uploads and downloads: add an encryption-mode explainer |
| 3043 | [ ] | Uploads and downloads: add a privacy notice for IP exposure |
| 3044 | [ ] | Uploads and downloads: add a NAT/port-mapping status |
| 3045 | [ ] | Uploads and downloads: add a DDoS/abuse report path |
| 3046 | [ ] | Uploads and downloads: add a rate limit per IP |
| 3047 | [ ] | Uploads and downloads: add a logging redaction policy |
| 3048 | [ ] | Uploads and downloads: add a swarm status tooltip |
| 3049 | [ ] | Uploads and downloads: add a loading skeleton for swarm data |
| 3050 | [ ] | Uploads and downloads: add an empty state for no peers |
| 3051 | [ ] | Uploads and downloads: add a partial-failure summary |
| 3052 | [ ] | Uploads and downloads: add a retry with backoff |
| 3053 | [ ] | Uploads and downloads: add a cache-busting refresh |
| 3054 | [ ] | Uploads and downloads: add a last-updated timestamp |
| 3055 | [ ] | Uploads and downloads: add a source-to-record provenance link |
| 3056 | [ ] | Uploads and downloads: add a license summary block |
| 3057 | [ ] | Uploads and downloads: add a source-quality score |
| 3058 | [ ] | Uploads and downloads: add a duplicate-upload notice |
| 3059 | [ ] | Uploads and downloads: add a quota and size preflight |
| 3060 | [ ] | Uploads and downloads: add a progress label with units |
| 3061 | [ ] | Uploads and downloads: add a cancel-with-confirmation |
| 3062 | [ ] | Uploads and downloads: add a draft autosave |
| 3063 | [ ] | Uploads and downloads: add a keyboard shortcut for start/stop |
| 3064 | [ ] | Uploads and downloads: add a focus-visible state for controls |
| 3065 | [ ] | Uploads and downloads: add a screen-reader announcement for status changes |
| 3066 | [ ] | Uploads and downloads: add a reduced-motion variant |
| 3067 | [ ] | Uploads and downloads: add a high-contrast mode |
| 3068 | [ ] | Uploads and downloads: add a text-size selector |
| 3069 | [ ] | Uploads and downloads: add a print stylesheet |
| 3070 | [ ] | Uploads and downloads: add a shareable swarm view |
| 3071 | [ ] | Uploads and downloads: add an embed widget |
| 3072 | [ ] | Uploads and downloads: add a JSON status endpoint |
| 3073 | [ ] | Uploads and downloads: add a webhook on state change |
| 3074 | [ ] | Uploads and downloads: add a CLI for channel control |
| 3075 | [ ] | Uploads and downloads: add a systemd unit |
| 3076 | [ ] | Uploads and downloads: add a healthcheck endpoint |
| 3077 | [ ] | Uploads and downloads: add a backup/restore for session metadata |
| 3078 | [ ] | Uploads and downloads: add a dependency pin and lockfile |
| 3079 | [ ] | Uploads and downloads: add a CI test for metadata roundtrip |
| 3080 | [ ] | Uploads and downloads: add a fuzz test for torrent parsers |
| 3081 | [ ] | Uploads and downloads: add a stress test for many peers |
| 3082 | [ ] | Uploads and downloads: add a load test for large files |
| 3083 | [ ] | Uploads and downloads: add a benchmark harness |
| 3084 | [ ] | Uploads and downloads: add a cost model for bandwidth |
| 3085 | [ ] | Uploads and downloads: add a caching policy for torrent metadata |
| 3086 | [ ] | Uploads and downloads: add a CDN-friendly static path |
| 3087 | [ ] | Uploads and downloads: add a rate limit for API writes |
| 3088 | [ ] | Uploads and downloads: add a CSRF review |
| 3089 | [ ] | Uploads and downloads: add an auth review for admin |
| 3090 | [ ] | Uploads and downloads: add a token rotation plan |
| 3091 | [ ] | Uploads and downloads: add a secrets-scanning step |
| 3092 | [ ] | Uploads and downloads: add a dependency-audit step |
| 3093 | [ ] | Uploads and downloads: add a license-scan step |
| 3094 | [ ] | Uploads and downloads: add a privacy-policy template |
| 3095 | [ ] | Uploads and downloads: add a cookie/consent flow |
| 3096 | [ ] | Uploads and downloads: add a data-retention policy |
| 3097 | [ ] | Uploads and downloads: add a deletion flow |
| 3098 | [ ] | Uploads and downloads: add an export-your-data flow |
| 3099 | [ ] | Uploads and downloads: add a takedown workflow |
| 3100 | [ ] | Uploads and downloads: add a moderation queue |
| 3101 | [ ] | Uploads and downloads: add a reputation score |
| 3102 | [ ] | Uploads and downloads: add a trust badge logic |
| 3103 | [ ] | Uploads and downloads: add a provenance timeline |
| 3104 | [ ] | Uploads and downloads: add a source-linking rule |
| 3105 | [ ] | Uploads and downloads: add a model-card template |
| 3106 | [ ] | Uploads and downloads: add a license-citation helper |
| 3107 | [ ] | Uploads and downloads: add a download-count privacy note |
| 3108 | [ ] | Uploads and downloads: add a waitlist or invite rule |
| 3109 | [ ] | Uploads and downloads: add a beta-feedback channel |
| 3110 | [ ] | Uploads and downloads: add a changelog |
| 3111 | [ ] | Uploads and downloads: add a roadmap |
| 3112 | [ ] | Uploads and downloads: add a docs index |
| 3113 | [ ] | Uploads and downloads: add a troubleshooting guide |
| 3114 | [ ] | Uploads and downloads: add a status page |
| 3115 | [ ] | Uploads and downloads: add a support contact |
| 3116 | [ ] | Uploads and downloads: add a bug-report template |
| 3117 | [ ] | Uploads and downloads: add a feature-request template |
| 3118 | [ ] | Uploads and downloads: add a localization pass |
| 3119 | [ ] | Uploads and downloads: add a right-to-left layout check |
| 3120 | [ ] | Uploads and downloads: add a mobile-first layout |
| 3121 | [ ] | Uploads and downloads: add a tablet layout check |
| 3122 | [ ] | Uploads and downloads: add a low-end device test |
| 3123 | [ ] | Uploads and downloads: add a slow-3G test |
| 3124 | [ ] | Uploads and downloads: add a no-JS fallback |
| 3125 | [ ] | Uploads and downloads: add a reduced-feature mode |
| 3126 | [ ] | Uploads and downloads: add a print/download view |
| 3127 | [ ] | Uploads and downloads: add a dark/light toggle |
| 3128 | [ ] | Uploads and downloads: add a canonical palette audit |
| 3129 | [ ] | Uploads and downloads: add a spacing-scale audit |
| 3130 | [ ] | Uploads and downloads: add a type-scale audit |
| 3131 | [ ] | Uploads and downloads: add a contrast audit |
| 3132 | [ ] | Uploads and downloads: add an icon audit |
| 3133 | [ ] | Uploads and downloads: add a focus-order audit |
| 3134 | [ ] | Uploads and downloads: add a zoom-200% check |
| 3135 | [ ] | Uploads and downloads: add a reduced-motion audit |
| 3136 | [ ] | Uploads and downloads: add a performance budget |
| 3137 | [ ] | Uploads and downloads: add a bundle-size budget |
| 3138 | [ ] | Uploads and downloads: add a caching budget |
| 3139 | [ ] | Uploads and downloads: add a lighthouse gate |
| 3140 | [ ] | Uploads and downloads: add a playwright smoke test |
| 3141 | [ ] | Uploads and downloads: add a visual-regression gate |
| 3142 | [ ] | Uploads and downloads: add a design-token test |
| 3143 | [ ] | Uploads and downloads: add a copy-review pass |
| 3144 | [ ] | Uploads and downloads: add a tone-of-voice review |
| 3145 | [ ] | Uploads and downloads: add a legal-review checklist |
| 3146 | [ ] | Uploads and downloads: add a privacy-review checklist |
| 3147 | [ ] | Uploads and downloads: add a security-review checklist |
| 3148 | [ ] | Uploads and downloads: add an accessibility review |
| 3149 | [ ] | Uploads and downloads: add a user-testing plan |
| 3150 | [ ] | Uploads and downloads: add a usability test script |
| 3151 | [ ] | Uploads and downloads: add a feedback loop |
| 3152 | [ ] | Registry and wallets: add a v1/v2/hybrid metadata selector |
| 3153 | [ ] | Registry and wallets: add a Merkle root display |
| 3154 | [ ] | Registry and wallets: add a per-file hash verification |
| 3155 | [ ] | Registry and wallets: add a cross-torrent dedup check |
| 3156 | [ ] | Registry and wallets: add a DHT peer-source label |
| 3157 | [ ] | Registry and wallets: add a tracker health indicator |
| 3158 | [ ] | Registry and wallets: add a peer-source breakdown (tracker/DHT/LSD) |
| 3159 | [ ] | Registry and wallets: add a swarm availability score |
| 3160 | [ ] | Registry and wallets: add an estimated completion time |
| 3161 | [ ] | Registry and wallets: add a resume-point display |
| 3162 | [ ] | Registry and wallets: add a partial-file cleanup notice |
| 3163 | [ ] | Registry and wallets: add a disk-space preflight |
| 3164 | [ ] | Registry and wallets: add a scheduler priority explainer |
| 3165 | [ ] | Registry and wallets: add a seeding-ratio goal |
| 3166 | [ ] | Registry and wallets: add a stop/start-all control |
| 3167 | [ ] | Registry and wallets: add a session health check |
| 3168 | [ ] | Registry and wallets: add a reconnect-after-restart flow |
| 3169 | [ ] | Registry and wallets: add a magnet link import |
| 3170 | [ ] | Registry and wallets: add a web-seed fallback |
| 3171 | [ ] | Registry and wallets: add a torrent-file drag/drop |
| 3172 | [ ] | Registry and wallets: add a infohash paste field |
| 3173 | [ ] | Registry and wallets: add a torrent-size estimate |
| 3174 | [ ] | Registry and wallets: add a piece-size explanation |
| 3175 | [ ] | Registry and wallets: add a block-level corruption report |
| 3176 | [ ] | Registry and wallets: add a bad-peer identification |
| 3177 | [ ] | Registry and wallets: add a rate-limit explainer |
| 3178 | [ ] | Registry and wallets: add a uTP vs TCP toggle |
| 3179 | [ ] | Registry and wallets: add an encryption-mode explainer |
| 3180 | [ ] | Registry and wallets: add a privacy notice for IP exposure |
| 3181 | [ ] | Registry and wallets: add a NAT/port-mapping status |
| 3182 | [ ] | Registry and wallets: add a DDoS/abuse report path |
| 3183 | [ ] | Registry and wallets: add a rate limit per IP |
| 3184 | [ ] | Registry and wallets: add a logging redaction policy |
| 3185 | [ ] | Registry and wallets: add a swarm status tooltip |
| 3186 | [ ] | Registry and wallets: add a loading skeleton for swarm data |
| 3187 | [ ] | Registry and wallets: add an empty state for no peers |
| 3188 | [ ] | Registry and wallets: add a partial-failure summary |
| 3189 | [ ] | Registry and wallets: add a retry with backoff |
| 3190 | [ ] | Registry and wallets: add a cache-busting refresh |
| 3191 | [ ] | Registry and wallets: add a last-updated timestamp |
| 3192 | [ ] | Registry and wallets: add a source-to-record provenance link |
| 3193 | [ ] | Registry and wallets: add a license summary block |
| 3194 | [ ] | Registry and wallets: add a source-quality score |
| 3195 | [ ] | Registry and wallets: add a duplicate-upload notice |
| 3196 | [ ] | Registry and wallets: add a quota and size preflight |
| 3197 | [ ] | Registry and wallets: add a progress label with units |
| 3198 | [ ] | Registry and wallets: add a cancel-with-confirmation |
| 3199 | [ ] | Registry and wallets: add a draft autosave |
| 3200 | [ ] | Registry and wallets: add a keyboard shortcut for start/stop |
| 3201 | [ ] | Registry and wallets: add a focus-visible state for controls |
| 3202 | [ ] | Registry and wallets: add a screen-reader announcement for status changes |
| 3203 | [ ] | Registry and wallets: add a reduced-motion variant |
| 3204 | [ ] | Registry and wallets: add a high-contrast mode |
| 3205 | [ ] | Registry and wallets: add a text-size selector |
| 3206 | [ ] | Registry and wallets: add a print stylesheet |
| 3207 | [ ] | Registry and wallets: add a shareable swarm view |
| 3208 | [ ] | Registry and wallets: add an embed widget |
| 3209 | [ ] | Registry and wallets: add a JSON status endpoint |
| 3210 | [ ] | Registry and wallets: add a webhook on state change |
| 3211 | [ ] | Registry and wallets: add a CLI for channel control |
| 3212 | [ ] | Registry and wallets: add a systemd unit |
| 3213 | [ ] | Registry and wallets: add a healthcheck endpoint |
| 3214 | [ ] | Registry and wallets: add a backup/restore for session metadata |
| 3215 | [ ] | Registry and wallets: add a dependency pin and lockfile |
| 3216 | [ ] | Registry and wallets: add a CI test for metadata roundtrip |
| 3217 | [ ] | Registry and wallets: add a fuzz test for torrent parsers |
| 3218 | [ ] | Registry and wallets: add a stress test for many peers |
| 3219 | [ ] | Registry and wallets: add a load test for large files |
| 3220 | [ ] | Registry and wallets: add a benchmark harness |
| 3221 | [ ] | Registry and wallets: add a cost model for bandwidth |
| 3222 | [ ] | Registry and wallets: add a caching policy for torrent metadata |
| 3223 | [ ] | Registry and wallets: add a CDN-friendly static path |
| 3224 | [ ] | Registry and wallets: add a rate limit for API writes |
| 3225 | [ ] | Registry and wallets: add a CSRF review |
| 3226 | [ ] | Registry and wallets: add an auth review for admin |
| 3227 | [ ] | Registry and wallets: add a token rotation plan |
| 3228 | [ ] | Registry and wallets: add a secrets-scanning step |
| 3229 | [ ] | Registry and wallets: add a dependency-audit step |
| 3230 | [ ] | Registry and wallets: add a license-scan step |
| 3231 | [ ] | Registry and wallets: add a privacy-policy template |
| 3232 | [ ] | Registry and wallets: add a cookie/consent flow |
| 3233 | [ ] | Registry and wallets: add a data-retention policy |
| 3234 | [ ] | Registry and wallets: add a deletion flow |
| 3235 | [ ] | Registry and wallets: add an export-your-data flow |
| 3236 | [ ] | Registry and wallets: add a takedown workflow |
| 3237 | [ ] | Registry and wallets: add a moderation queue |
| 3238 | [ ] | Registry and wallets: add a reputation score |
| 3239 | [ ] | Registry and wallets: add a trust badge logic |
| 3240 | [ ] | Registry and wallets: add a provenance timeline |
| 3241 | [ ] | Registry and wallets: add a source-linking rule |
| 3242 | [ ] | Registry and wallets: add a model-card template |
| 3243 | [ ] | Registry and wallets: add a license-citation helper |
| 3244 | [ ] | Registry and wallets: add a download-count privacy note |
| 3245 | [ ] | Registry and wallets: add a waitlist or invite rule |
| 3246 | [ ] | Registry and wallets: add a beta-feedback channel |
| 3247 | [ ] | Registry and wallets: add a changelog |
| 3248 | [ ] | Registry and wallets: add a roadmap |
| 3249 | [ ] | Registry and wallets: add a docs index |
| 3250 | [ ] | Registry and wallets: add a troubleshooting guide |
| 3251 | [ ] | Registry and wallets: add a status page |
| 3252 | [ ] | Registry and wallets: add a support contact |
| 3253 | [ ] | Registry and wallets: add a bug-report template |
| 3254 | [ ] | Registry and wallets: add a feature-request template |
| 3255 | [ ] | Registry and wallets: add a localization pass |
| 3256 | [ ] | Registry and wallets: add a right-to-left layout check |
| 3257 | [ ] | Registry and wallets: add a mobile-first layout |
| 3258 | [ ] | Registry and wallets: add a tablet layout check |
| 3259 | [ ] | Registry and wallets: add a low-end device test |
| 3260 | [ ] | Registry and wallets: add a slow-3G test |
| 3261 | [ ] | Registry and wallets: add a no-JS fallback |
| 3262 | [ ] | Registry and wallets: add a reduced-feature mode |
| 3263 | [ ] | Registry and wallets: add a print/download view |
| 3264 | [ ] | Registry and wallets: add a dark/light toggle |
| 3265 | [ ] | Registry and wallets: add a canonical palette audit |
| 3266 | [ ] | Registry and wallets: add a spacing-scale audit |
| 3267 | [ ] | Registry and wallets: add a type-scale audit |
| 3268 | [ ] | Registry and wallets: add a contrast audit |
| 3269 | [ ] | Registry and wallets: add an icon audit |
| 3270 | [ ] | Registry and wallets: add a focus-order audit |
| 3271 | [ ] | Registry and wallets: add a zoom-200% check |
| 3272 | [ ] | Registry and wallets: add a reduced-motion audit |
| 3273 | [ ] | Registry and wallets: add a performance budget |
| 3274 | [ ] | Registry and wallets: add a bundle-size budget |
| 3275 | [ ] | Registry and wallets: add a caching budget |
| 3276 | [ ] | Registry and wallets: add a lighthouse gate |
| 3277 | [ ] | Registry and wallets: add a playwright smoke test |
| 3278 | [ ] | Registry and wallets: add a visual-regression gate |
| 3279 | [ ] | Registry and wallets: add a design-token test |
| 3280 | [ ] | Registry and wallets: add a copy-review pass |
| 3281 | [ ] | Registry and wallets: add a tone-of-voice review |
| 3282 | [ ] | Registry and wallets: add a legal-review checklist |
| 3283 | [ ] | Registry and wallets: add a privacy-review checklist |
| 3284 | [ ] | Registry and wallets: add a security-review checklist |
| 3285 | [ ] | Registry and wallets: add an accessibility review |
| 3286 | [ ] | Registry and wallets: add a user-testing plan |
| 3287 | [ ] | Registry and wallets: add a usability test script |
| 3288 | [ ] | Registry and wallets: add a feedback loop |
| 3289 | [ ] | Blockchain and tokens: add a v1/v2/hybrid metadata selector |
| 3290 | [ ] | Blockchain and tokens: add a Merkle root display |
| 3291 | [ ] | Blockchain and tokens: add a per-file hash verification |
| 3292 | [ ] | Blockchain and tokens: add a cross-torrent dedup check |
| 3293 | [ ] | Blockchain and tokens: add a DHT peer-source label |
| 3294 | [ ] | Blockchain and tokens: add a tracker health indicator |
| 3295 | [ ] | Blockchain and tokens: add a peer-source breakdown (tracker/DHT/LSD) |
| 3296 | [ ] | Blockchain and tokens: add a swarm availability score |
| 3297 | [ ] | Blockchain and tokens: add an estimated completion time |
| 3298 | [ ] | Blockchain and tokens: add a resume-point display |
| 3299 | [ ] | Blockchain and tokens: add a partial-file cleanup notice |
| 3300 | [ ] | Blockchain and tokens: add a disk-space preflight |
| 3301 | [ ] | Blockchain and tokens: add a scheduler priority explainer |
| 3302 | [ ] | Blockchain and tokens: add a seeding-ratio goal |
| 3303 | [ ] | Blockchain and tokens: add a stop/start-all control |
| 3304 | [ ] | Blockchain and tokens: add a session health check |
| 3305 | [ ] | Blockchain and tokens: add a reconnect-after-restart flow |
| 3306 | [ ] | Blockchain and tokens: add a magnet link import |
| 3307 | [ ] | Blockchain and tokens: add a web-seed fallback |
| 3308 | [ ] | Blockchain and tokens: add a torrent-file drag/drop |
| 3309 | [ ] | Blockchain and tokens: add a infohash paste field |
| 3310 | [ ] | Blockchain and tokens: add a torrent-size estimate |
| 3311 | [ ] | Blockchain and tokens: add a piece-size explanation |
| 3312 | [ ] | Blockchain and tokens: add a block-level corruption report |
| 3313 | [ ] | Blockchain and tokens: add a bad-peer identification |
| 3314 | [ ] | Blockchain and tokens: add a rate-limit explainer |
| 3315 | [ ] | Blockchain and tokens: add a uTP vs TCP toggle |
| 3316 | [ ] | Blockchain and tokens: add an encryption-mode explainer |
| 3317 | [ ] | Blockchain and tokens: add a privacy notice for IP exposure |
| 3318 | [ ] | Blockchain and tokens: add a NAT/port-mapping status |
| 3319 | [ ] | Blockchain and tokens: add a DDoS/abuse report path |
| 3320 | [ ] | Blockchain and tokens: add a rate limit per IP |
| 3321 | [ ] | Blockchain and tokens: add a logging redaction policy |
| 3322 | [ ] | Blockchain and tokens: add a swarm status tooltip |
| 3323 | [ ] | Blockchain and tokens: add a loading skeleton for swarm data |
| 3324 | [ ] | Blockchain and tokens: add an empty state for no peers |
| 3325 | [ ] | Blockchain and tokens: add a partial-failure summary |
| 3326 | [ ] | Blockchain and tokens: add a retry with backoff |
| 3327 | [ ] | Blockchain and tokens: add a cache-busting refresh |
| 3328 | [ ] | Blockchain and tokens: add a last-updated timestamp |
| 3329 | [ ] | Blockchain and tokens: add a source-to-record provenance link |
| 3330 | [ ] | Blockchain and tokens: add a license summary block |
| 3331 | [ ] | Blockchain and tokens: add a source-quality score |
| 3332 | [ ] | Blockchain and tokens: add a duplicate-upload notice |
| 3333 | [ ] | Blockchain and tokens: add a quota and size preflight |
| 3334 | [ ] | Blockchain and tokens: add a progress label with units |
| 3335 | [ ] | Blockchain and tokens: add a cancel-with-confirmation |
| 3336 | [ ] | Blockchain and tokens: add a draft autosave |
| 3337 | [ ] | Blockchain and tokens: add a keyboard shortcut for start/stop |
| 3338 | [ ] | Blockchain and tokens: add a focus-visible state for controls |
| 3339 | [ ] | Blockchain and tokens: add a screen-reader announcement for status changes |
| 3340 | [ ] | Blockchain and tokens: add a reduced-motion variant |
| 3341 | [ ] | Blockchain and tokens: add a high-contrast mode |
| 3342 | [ ] | Blockchain and tokens: add a text-size selector |
| 3343 | [ ] | Blockchain and tokens: add a print stylesheet |
| 3344 | [ ] | Blockchain and tokens: add a shareable swarm view |
| 3345 | [ ] | Blockchain and tokens: add an embed widget |
| 3346 | [ ] | Blockchain and tokens: add a JSON status endpoint |
| 3347 | [ ] | Blockchain and tokens: add a webhook on state change |
| 3348 | [ ] | Blockchain and tokens: add a CLI for channel control |
| 3349 | [ ] | Blockchain and tokens: add a systemd unit |
| 3350 | [ ] | Blockchain and tokens: add a healthcheck endpoint |
| 3351 | [ ] | Blockchain and tokens: add a backup/restore for session metadata |
| 3352 | [ ] | Blockchain and tokens: add a dependency pin and lockfile |
| 3353 | [ ] | Blockchain and tokens: add a CI test for metadata roundtrip |
| 3354 | [ ] | Blockchain and tokens: add a fuzz test for torrent parsers |
| 3355 | [ ] | Blockchain and tokens: add a stress test for many peers |
| 3356 | [ ] | Blockchain and tokens: add a load test for large files |
| 3357 | [ ] | Blockchain and tokens: add a benchmark harness |
| 3358 | [ ] | Blockchain and tokens: add a cost model for bandwidth |
| 3359 | [ ] | Blockchain and tokens: add a caching policy for torrent metadata |
| 3360 | [ ] | Blockchain and tokens: add a CDN-friendly static path |
| 3361 | [ ] | Blockchain and tokens: add a rate limit for API writes |
| 3362 | [ ] | Blockchain and tokens: add a CSRF review |
| 3363 | [ ] | Blockchain and tokens: add an auth review for admin |
| 3364 | [ ] | Blockchain and tokens: add a token rotation plan |
| 3365 | [ ] | Blockchain and tokens: add a secrets-scanning step |
| 3366 | [ ] | Blockchain and tokens: add a dependency-audit step |
| 3367 | [ ] | Blockchain and tokens: add a license-scan step |
| 3368 | [ ] | Blockchain and tokens: add a privacy-policy template |
| 3369 | [ ] | Blockchain and tokens: add a cookie/consent flow |
| 3370 | [ ] | Blockchain and tokens: add a data-retention policy |
| 3371 | [ ] | Blockchain and tokens: add a deletion flow |
| 3372 | [ ] | Blockchain and tokens: add an export-your-data flow |
| 3373 | [ ] | Blockchain and tokens: add a takedown workflow |
| 3374 | [ ] | Blockchain and tokens: add a moderation queue |
| 3375 | [ ] | Blockchain and tokens: add a reputation score |
| 3376 | [ ] | Blockchain and tokens: add a trust badge logic |
| 3377 | [ ] | Blockchain and tokens: add a provenance timeline |
| 3378 | [ ] | Blockchain and tokens: add a source-linking rule |
| 3379 | [ ] | Blockchain and tokens: add a model-card template |
| 3380 | [ ] | Blockchain and tokens: add a license-citation helper |
| 3381 | [ ] | Blockchain and tokens: add a download-count privacy note |
| 3382 | [ ] | Blockchain and tokens: add a waitlist or invite rule |
| 3383 | [ ] | Blockchain and tokens: add a beta-feedback channel |
| 3384 | [ ] | Blockchain and tokens: add a changelog |
| 3385 | [ ] | Blockchain and tokens: add a roadmap |
| 3386 | [ ] | Blockchain and tokens: add a docs index |
| 3387 | [ ] | Blockchain and tokens: add a troubleshooting guide |
| 3388 | [ ] | Blockchain and tokens: add a status page |
| 3389 | [ ] | Blockchain and tokens: add a support contact |
| 3390 | [ ] | Blockchain and tokens: add a bug-report template |
| 3391 | [ ] | Blockchain and tokens: add a feature-request template |
| 3392 | [ ] | Blockchain and tokens: add a localization pass |
| 3393 | [ ] | Blockchain and tokens: add a right-to-left layout check |
| 3394 | [ ] | Blockchain and tokens: add a mobile-first layout |
| 3395 | [ ] | Blockchain and tokens: add a tablet layout check |
| 3396 | [ ] | Blockchain and tokens: add a low-end device test |
| 3397 | [ ] | Blockchain and tokens: add a slow-3G test |
| 3398 | [ ] | Blockchain and tokens: add a no-JS fallback |
| 3399 | [ ] | Blockchain and tokens: add a reduced-feature mode |
| 3400 | [ ] | Blockchain and tokens: add a print/download view |
| 3401 | [ ] | Blockchain and tokens: add a dark/light toggle |
| 3402 | [ ] | Blockchain and tokens: add a canonical palette audit |
| 3403 | [ ] | Blockchain and tokens: add a spacing-scale audit |
| 3404 | [ ] | Blockchain and tokens: add a type-scale audit |
| 3405 | [ ] | Blockchain and tokens: add a contrast audit |
| 3406 | [ ] | Blockchain and tokens: add an icon audit |
| 3407 | [ ] | Blockchain and tokens: add a focus-order audit |
| 3408 | [ ] | Blockchain and tokens: add a zoom-200% check |
| 3409 | [ ] | Blockchain and tokens: add a reduced-motion audit |
| 3410 | [ ] | Blockchain and tokens: add a performance budget |
| 3411 | [ ] | Blockchain and tokens: add a bundle-size budget |
| 3412 | [ ] | Blockchain and tokens: add a caching budget |
| 3413 | [ ] | Blockchain and tokens: add a lighthouse gate |
| 3414 | [ ] | Blockchain and tokens: add a playwright smoke test |
| 3415 | [ ] | Blockchain and tokens: add a visual-regression gate |
| 3416 | [ ] | Blockchain and tokens: add a design-token test |
| 3417 | [ ] | Blockchain and tokens: add a copy-review pass |
| 3418 | [ ] | Blockchain and tokens: add a tone-of-voice review |
| 3419 | [ ] | Blockchain and tokens: add a legal-review checklist |
| 3420 | [ ] | Blockchain and tokens: add a privacy-review checklist |
| 3421 | [ ] | Blockchain and tokens: add a security-review checklist |
| 3422 | [ ] | Blockchain and tokens: add an accessibility review |
| 3423 | [ ] | Blockchain and tokens: add a user-testing plan |
| 3424 | [ ] | Blockchain and tokens: add a usability test script |
| 3425 | [ ] | Blockchain and tokens: add a feedback loop |
| 3426 | [ ] | Storage and pinning: add a v1/v2/hybrid metadata selector |
| 3427 | [ ] | Storage and pinning: add a Merkle root display |
| 3428 | [ ] | Storage and pinning: add a per-file hash verification |
| 3429 | [ ] | Storage and pinning: add a cross-torrent dedup check |
| 3430 | [ ] | Storage and pinning: add a DHT peer-source label |
| 3431 | [ ] | Storage and pinning: add a tracker health indicator |
| 3432 | [ ] | Storage and pinning: add a peer-source breakdown (tracker/DHT/LSD) |
| 3433 | [ ] | Storage and pinning: add a swarm availability score |
| 3434 | [ ] | Storage and pinning: add an estimated completion time |
| 3435 | [ ] | Storage and pinning: add a resume-point display |
| 3436 | [ ] | Storage and pinning: add a partial-file cleanup notice |
| 3437 | [ ] | Storage and pinning: add a disk-space preflight |
| 3438 | [ ] | Storage and pinning: add a scheduler priority explainer |
| 3439 | [ ] | Storage and pinning: add a seeding-ratio goal |
| 3440 | [ ] | Storage and pinning: add a stop/start-all control |
| 3441 | [ ] | Storage and pinning: add a session health check |
| 3442 | [ ] | Storage and pinning: add a reconnect-after-restart flow |
| 3443 | [ ] | Storage and pinning: add a magnet link import |
| 3444 | [ ] | Storage and pinning: add a web-seed fallback |
| 3445 | [ ] | Storage and pinning: add a torrent-file drag/drop |
| 3446 | [ ] | Storage and pinning: add a infohash paste field |
| 3447 | [ ] | Storage and pinning: add a torrent-size estimate |
| 3448 | [ ] | Storage and pinning: add a piece-size explanation |
| 3449 | [ ] | Storage and pinning: add a block-level corruption report |
| 3450 | [ ] | Storage and pinning: add a bad-peer identification |
| 3451 | [ ] | Storage and pinning: add a rate-limit explainer |
| 3452 | [ ] | Storage and pinning: add a uTP vs TCP toggle |
| 3453 | [ ] | Storage and pinning: add an encryption-mode explainer |
| 3454 | [ ] | Storage and pinning: add a privacy notice for IP exposure |
| 3455 | [ ] | Storage and pinning: add a NAT/port-mapping status |
| 3456 | [ ] | Storage and pinning: add a DDoS/abuse report path |
| 3457 | [ ] | Storage and pinning: add a rate limit per IP |
| 3458 | [ ] | Storage and pinning: add a logging redaction policy |
| 3459 | [ ] | Storage and pinning: add a swarm status tooltip |
| 3460 | [ ] | Storage and pinning: add a loading skeleton for swarm data |
| 3461 | [ ] | Storage and pinning: add an empty state for no peers |
| 3462 | [ ] | Storage and pinning: add a partial-failure summary |
| 3463 | [ ] | Storage and pinning: add a retry with backoff |
| 3464 | [ ] | Storage and pinning: add a cache-busting refresh |
| 3465 | [ ] | Storage and pinning: add a last-updated timestamp |
| 3466 | [ ] | Storage and pinning: add a source-to-record provenance link |
| 3467 | [ ] | Storage and pinning: add a license summary block |
| 3468 | [ ] | Storage and pinning: add a source-quality score |
| 3469 | [ ] | Storage and pinning: add a duplicate-upload notice |
| 3470 | [ ] | Storage and pinning: add a quota and size preflight |
| 3471 | [ ] | Storage and pinning: add a progress label with units |
| 3472 | [ ] | Storage and pinning: add a cancel-with-confirmation |
| 3473 | [ ] | Storage and pinning: add a draft autosave |
| 3474 | [ ] | Storage and pinning: add a keyboard shortcut for start/stop |
| 3475 | [ ] | Storage and pinning: add a focus-visible state for controls |
| 3476 | [ ] | Storage and pinning: add a screen-reader announcement for status changes |
| 3477 | [ ] | Storage and pinning: add a reduced-motion variant |
| 3478 | [ ] | Storage and pinning: add a high-contrast mode |
| 3479 | [ ] | Storage and pinning: add a text-size selector |
| 3480 | [ ] | Storage and pinning: add a print stylesheet |
| 3481 | [ ] | Storage and pinning: add a shareable swarm view |
| 3482 | [ ] | Storage and pinning: add an embed widget |
| 3483 | [ ] | Storage and pinning: add a JSON status endpoint |
| 3484 | [ ] | Storage and pinning: add a webhook on state change |
| 3485 | [ ] | Storage and pinning: add a CLI for channel control |
| 3486 | [ ] | Storage and pinning: add a systemd unit |
| 3487 | [ ] | Storage and pinning: add a healthcheck endpoint |
| 3488 | [ ] | Storage and pinning: add a backup/restore for session metadata |
| 3489 | [ ] | Storage and pinning: add a dependency pin and lockfile |
| 3490 | [ ] | Storage and pinning: add a CI test for metadata roundtrip |
| 3491 | [ ] | Storage and pinning: add a fuzz test for torrent parsers |
| 3492 | [ ] | Storage and pinning: add a stress test for many peers |
| 3493 | [ ] | Storage and pinning: add a load test for large files |
| 3494 | [ ] | Storage and pinning: add a benchmark harness |
| 3495 | [ ] | Storage and pinning: add a cost model for bandwidth |
| 3496 | [ ] | Storage and pinning: add a caching policy for torrent metadata |
| 3497 | [ ] | Storage and pinning: add a CDN-friendly static path |
| 3498 | [ ] | Storage and pinning: add a rate limit for API writes |
| 3499 | [ ] | Storage and pinning: add a CSRF review |
| 3500 | [ ] | Storage and pinning: add an auth review for admin |
| 3501 | [ ] | Storage and pinning: add a token rotation plan |
| 3502 | [ ] | Storage and pinning: add a secrets-scanning step |
| 3503 | [ ] | Storage and pinning: add a dependency-audit step |
| 3504 | [ ] | Storage and pinning: add a license-scan step |
| 3505 | [ ] | Storage and pinning: add a privacy-policy template |
| 3506 | [ ] | Storage and pinning: add a cookie/consent flow |
| 3507 | [ ] | Storage and pinning: add a data-retention policy |
| 3508 | [ ] | Storage and pinning: add a deletion flow |
| 3509 | [ ] | Storage and pinning: add an export-your-data flow |
| 3510 | [ ] | Storage and pinning: add a takedown workflow |
| 3511 | [ ] | Storage and pinning: add a moderation queue |
| 3512 | [ ] | Storage and pinning: add a reputation score |
| 3513 | [ ] | Storage and pinning: add a trust badge logic |
| 3514 | [ ] | Storage and pinning: add a provenance timeline |
| 3515 | [ ] | Storage and pinning: add a source-linking rule |
| 3516 | [ ] | Storage and pinning: add a model-card template |
| 3517 | [ ] | Storage and pinning: add a license-citation helper |
| 3518 | [ ] | Storage and pinning: add a download-count privacy note |
| 3519 | [ ] | Storage and pinning: add a waitlist or invite rule |
| 3520 | [ ] | Storage and pinning: add a beta-feedback channel |
| 3521 | [ ] | Storage and pinning: add a changelog |
| 3522 | [ ] | Storage and pinning: add a roadmap |
| 3523 | [ ] | Storage and pinning: add a docs index |
| 3524 | [ ] | Storage and pinning: add a troubleshooting guide |
| 3525 | [ ] | Storage and pinning: add a status page |
| 3526 | [ ] | Storage and pinning: add a support contact |
| 3527 | [ ] | Storage and pinning: add a bug-report template |
| 3528 | [ ] | Storage and pinning: add a feature-request template |
| 3529 | [ ] | Storage and pinning: add a localization pass |
| 3530 | [ ] | Storage and pinning: add a right-to-left layout check |
| 3531 | [ ] | Storage and pinning: add a mobile-first layout |
| 3532 | [ ] | Storage and pinning: add a tablet layout check |
| 3533 | [ ] | Storage and pinning: add a low-end device test |
| 3534 | [ ] | Storage and pinning: add a slow-3G test |
| 3535 | [ ] | Storage and pinning: add a no-JS fallback |
| 3536 | [ ] | Storage and pinning: add a reduced-feature mode |
| 3537 | [ ] | Storage and pinning: add a print/download view |
| 3538 | [ ] | Storage and pinning: add a dark/light toggle |
| 3539 | [ ] | Storage and pinning: add a canonical palette audit |
| 3540 | [ ] | Storage and pinning: add a spacing-scale audit |
| 3541 | [ ] | Storage and pinning: add a type-scale audit |
| 3542 | [ ] | Storage and pinning: add a contrast audit |
| 3543 | [ ] | Storage and pinning: add an icon audit |
| 3544 | [ ] | Storage and pinning: add a focus-order audit |
| 3545 | [ ] | Storage and pinning: add a zoom-200% check |
| 3546 | [ ] | Storage and pinning: add a reduced-motion audit |
| 3547 | [ ] | Storage and pinning: add a performance budget |
| 3548 | [ ] | Storage and pinning: add a bundle-size budget |
| 3549 | [ ] | Storage and pinning: add a caching budget |
| 3550 | [ ] | Storage and pinning: add a lighthouse gate |
| 3551 | [ ] | Storage and pinning: add a playwright smoke test |
| 3552 | [ ] | Storage and pinning: add a visual-regression gate |
| 3553 | [ ] | Storage and pinning: add a design-token test |
| 3554 | [ ] | Storage and pinning: add a copy-review pass |
| 3555 | [ ] | Storage and pinning: add a tone-of-voice review |
| 3556 | [ ] | Storage and pinning: add a legal-review checklist |
| 3557 | [ ] | Storage and pinning: add a privacy-review checklist |
| 3558 | [ ] | Storage and pinning: add a security-review checklist |
| 3559 | [ ] | Storage and pinning: add an accessibility review |
| 3560 | [ ] | Storage and pinning: add a user-testing plan |
| 3561 | [ ] | Storage and pinning: add a usability test script |
| 3562 | [ ] | Storage and pinning: add a feedback loop |
| 3563 | [ ] | Encryption and key management: add a v1/v2/hybrid metadata selector |
| 3564 | [ ] | Encryption and key management: add a Merkle root display |
| 3565 | [ ] | Encryption and key management: add a per-file hash verification |
| 3566 | [ ] | Encryption and key management: add a cross-torrent dedup check |
| 3567 | [ ] | Encryption and key management: add a DHT peer-source label |
| 3568 | [ ] | Encryption and key management: add a tracker health indicator |
| 3569 | [ ] | Encryption and key management: add a peer-source breakdown (tracker/DHT/LSD) |
| 3570 | [ ] | Encryption and key management: add a swarm availability score |
| 3571 | [ ] | Encryption and key management: add an estimated completion time |
| 3572 | [ ] | Encryption and key management: add a resume-point display |
| 3573 | [ ] | Encryption and key management: add a partial-file cleanup notice |
| 3574 | [ ] | Encryption and key management: add a disk-space preflight |
| 3575 | [ ] | Encryption and key management: add a scheduler priority explainer |
| 3576 | [ ] | Encryption and key management: add a seeding-ratio goal |
| 3577 | [ ] | Encryption and key management: add a stop/start-all control |
| 3578 | [ ] | Encryption and key management: add a session health check |
| 3579 | [ ] | Encryption and key management: add a reconnect-after-restart flow |
| 3580 | [ ] | Encryption and key management: add a magnet link import |
| 3581 | [ ] | Encryption and key management: add a web-seed fallback |
| 3582 | [ ] | Encryption and key management: add a torrent-file drag/drop |
| 3583 | [ ] | Encryption and key management: add a infohash paste field |
| 3584 | [ ] | Encryption and key management: add a torrent-size estimate |
| 3585 | [ ] | Encryption and key management: add a piece-size explanation |
| 3586 | [ ] | Encryption and key management: add a block-level corruption report |
| 3587 | [ ] | Encryption and key management: add a bad-peer identification |
| 3588 | [ ] | Encryption and key management: add a rate-limit explainer |
| 3589 | [ ] | Encryption and key management: add a uTP vs TCP toggle |
| 3590 | [ ] | Encryption and key management: add an encryption-mode explainer |
| 3591 | [ ] | Encryption and key management: add a privacy notice for IP exposure |
| 3592 | [ ] | Encryption and key management: add a NAT/port-mapping status |
| 3593 | [ ] | Encryption and key management: add a DDoS/abuse report path |
| 3594 | [ ] | Encryption and key management: add a rate limit per IP |
| 3595 | [ ] | Encryption and key management: add a logging redaction policy |
| 3596 | [ ] | Encryption and key management: add a swarm status tooltip |
| 3597 | [ ] | Encryption and key management: add a loading skeleton for swarm data |
| 3598 | [ ] | Encryption and key management: add an empty state for no peers |
| 3599 | [ ] | Encryption and key management: add a partial-failure summary |
| 3600 | [ ] | Encryption and key management: add a retry with backoff |
| 3601 | [ ] | Encryption and key management: add a cache-busting refresh |
| 3602 | [ ] | Encryption and key management: add a last-updated timestamp |
| 3603 | [ ] | Encryption and key management: add a source-to-record provenance link |
| 3604 | [ ] | Encryption and key management: add a license summary block |
| 3605 | [ ] | Encryption and key management: add a source-quality score |
| 3606 | [ ] | Encryption and key management: add a duplicate-upload notice |
| 3607 | [ ] | Encryption and key management: add a quota and size preflight |
| 3608 | [ ] | Encryption and key management: add a progress label with units |
| 3609 | [ ] | Encryption and key management: add a cancel-with-confirmation |
| 3610 | [ ] | Encryption and key management: add a draft autosave |
| 3611 | [ ] | Encryption and key management: add a keyboard shortcut for start/stop |
| 3612 | [ ] | Encryption and key management: add a focus-visible state for controls |
| 3613 | [ ] | Encryption and key management: add a screen-reader announcement for status changes |
| 3614 | [ ] | Encryption and key management: add a reduced-motion variant |
| 3615 | [ ] | Encryption and key management: add a high-contrast mode |
| 3616 | [ ] | Encryption and key management: add a text-size selector |
| 3617 | [ ] | Encryption and key management: add a print stylesheet |
| 3618 | [ ] | Encryption and key management: add a shareable swarm view |
| 3619 | [ ] | Encryption and key management: add an embed widget |
| 3620 | [ ] | Encryption and key management: add a JSON status endpoint |
| 3621 | [ ] | Encryption and key management: add a webhook on state change |
| 3622 | [ ] | Encryption and key management: add a CLI for channel control |
| 3623 | [ ] | Encryption and key management: add a systemd unit |
| 3624 | [ ] | Encryption and key management: add a healthcheck endpoint |
| 3625 | [ ] | Encryption and key management: add a backup/restore for session metadata |
| 3626 | [ ] | Encryption and key management: add a dependency pin and lockfile |
| 3627 | [ ] | Encryption and key management: add a CI test for metadata roundtrip |
| 3628 | [ ] | Encryption and key management: add a fuzz test for torrent parsers |
| 3629 | [ ] | Encryption and key management: add a stress test for many peers |
| 3630 | [ ] | Encryption and key management: add a load test for large files |
| 3631 | [ ] | Encryption and key management: add a benchmark harness |
| 3632 | [ ] | Encryption and key management: add a cost model for bandwidth |
| 3633 | [ ] | Encryption and key management: add a caching policy for torrent metadata |
| 3634 | [ ] | Encryption and key management: add a CDN-friendly static path |
| 3635 | [ ] | Encryption and key management: add a rate limit for API writes |
| 3636 | [ ] | Encryption and key management: add a CSRF review |
| 3637 | [ ] | Encryption and key management: add an auth review for admin |
| 3638 | [ ] | Encryption and key management: add a token rotation plan |
| 3639 | [ ] | Encryption and key management: add a secrets-scanning step |
| 3640 | [ ] | Encryption and key management: add a dependency-audit step |
| 3641 | [ ] | Encryption and key management: add a license-scan step |
| 3642 | [ ] | Encryption and key management: add a privacy-policy template |
| 3643 | [ ] | Encryption and key management: add a cookie/consent flow |
| 3644 | [ ] | Encryption and key management: add a data-retention policy |
| 3645 | [ ] | Encryption and key management: add a deletion flow |
| 3646 | [ ] | Encryption and key management: add an export-your-data flow |
| 3647 | [ ] | Encryption and key management: add a takedown workflow |
| 3648 | [ ] | Encryption and key management: add a moderation queue |
| 3649 | [ ] | Encryption and key management: add a reputation score |
| 3650 | [ ] | Encryption and key management: add a trust badge logic |
| 3651 | [ ] | Encryption and key management: add a provenance timeline |
| 3652 | [ ] | Encryption and key management: add a source-linking rule |
| 3653 | [ ] | Encryption and key management: add a model-card template |
| 3654 | [ ] | Encryption and key management: add a license-citation helper |
| 3655 | [ ] | Encryption and key management: add a download-count privacy note |
| 3656 | [ ] | Encryption and key management: add a waitlist or invite rule |
| 3657 | [ ] | Encryption and key management: add a beta-feedback channel |
| 3658 | [ ] | Encryption and key management: add a changelog |
| 3659 | [ ] | Encryption and key management: add a roadmap |
| 3660 | [ ] | Encryption and key management: add a docs index |
| 3661 | [ ] | Encryption and key management: add a troubleshooting guide |
| 3662 | [ ] | Encryption and key management: add a status page |
| 3663 | [ ] | Encryption and key management: add a support contact |
| 3664 | [ ] | Encryption and key management: add a bug-report template |
| 3665 | [ ] | Encryption and key management: add a feature-request template |
| 3666 | [ ] | Encryption and key management: add a localization pass |
| 3667 | [ ] | Encryption and key management: add a right-to-left layout check |
| 3668 | [ ] | Encryption and key management: add a mobile-first layout |
| 3669 | [ ] | Encryption and key management: add a tablet layout check |
| 3670 | [ ] | Encryption and key management: add a low-end device test |
| 3671 | [ ] | Encryption and key management: add a slow-3G test |
| 3672 | [ ] | Encryption and key management: add a no-JS fallback |
| 3673 | [ ] | Encryption and key management: add a reduced-feature mode |
| 3674 | [ ] | Encryption and key management: add a print/download view |
| 3675 | [ ] | Encryption and key management: add a dark/light toggle |
| 3676 | [ ] | Encryption and key management: add a canonical palette audit |
| 3677 | [ ] | Encryption and key management: add a spacing-scale audit |
| 3678 | [ ] | Encryption and key management: add a type-scale audit |
| 3679 | [ ] | Encryption and key management: add a contrast audit |
| 3680 | [ ] | Encryption and key management: add an icon audit |
| 3681 | [ ] | Encryption and key management: add a focus-order audit |
| 3682 | [ ] | Encryption and key management: add a zoom-200% check |
| 3683 | [ ] | Encryption and key management: add a reduced-motion audit |
| 3684 | [ ] | Encryption and key management: add a performance budget |
| 3685 | [ ] | Encryption and key management: add a bundle-size budget |
| 3686 | [ ] | Encryption and key management: add a caching budget |
| 3687 | [ ] | Encryption and key management: add a lighthouse gate |
| 3688 | [ ] | Encryption and key management: add a playwright smoke test |
| 3689 | [ ] | Encryption and key management: add a visual-regression gate |
| 3690 | [ ] | Encryption and key management: add a design-token test |
| 3691 | [ ] | Encryption and key management: add a copy-review pass |
| 3692 | [ ] | Encryption and key management: add a tone-of-voice review |
| 3693 | [ ] | Encryption and key management: add a legal-review checklist |
| 3694 | [ ] | Encryption and key management: add a privacy-review checklist |
| 3695 | [ ] | Encryption and key management: add a security-review checklist |
| 3696 | [ ] | Encryption and key management: add an accessibility review |
| 3697 | [ ] | Encryption and key management: add a user-testing plan |
| 3698 | [ ] | Encryption and key management: add a usability test script |
| 3699 | [ ] | Encryption and key management: add a feedback loop |
| 3700 | [ ] | Moderation and legal: add a v1/v2/hybrid metadata selector |
| 3701 | [ ] | Moderation and legal: add a Merkle root display |
| 3702 | [ ] | Moderation and legal: add a per-file hash verification |
| 3703 | [ ] | Moderation and legal: add a cross-torrent dedup check |
| 3704 | [ ] | Moderation and legal: add a DHT peer-source label |
| 3705 | [ ] | Moderation and legal: add a tracker health indicator |
| 3706 | [ ] | Moderation and legal: add a peer-source breakdown (tracker/DHT/LSD) |
| 3707 | [ ] | Moderation and legal: add a swarm availability score |
| 3708 | [ ] | Moderation and legal: add an estimated completion time |
| 3709 | [ ] | Moderation and legal: add a resume-point display |
| 3710 | [ ] | Moderation and legal: add a partial-file cleanup notice |
| 3711 | [ ] | Moderation and legal: add a disk-space preflight |
| 3712 | [ ] | Moderation and legal: add a scheduler priority explainer |
| 3713 | [ ] | Moderation and legal: add a seeding-ratio goal |
| 3714 | [ ] | Moderation and legal: add a stop/start-all control |
| 3715 | [ ] | Moderation and legal: add a session health check |
| 3716 | [ ] | Moderation and legal: add a reconnect-after-restart flow |
| 3717 | [ ] | Moderation and legal: add a magnet link import |
| 3718 | [ ] | Moderation and legal: add a web-seed fallback |
| 3719 | [ ] | Moderation and legal: add a torrent-file drag/drop |
| 3720 | [ ] | Moderation and legal: add a infohash paste field |
| 3721 | [ ] | Moderation and legal: add a torrent-size estimate |
| 3722 | [ ] | Moderation and legal: add a piece-size explanation |
| 3723 | [ ] | Moderation and legal: add a block-level corruption report |
| 3724 | [ ] | Moderation and legal: add a bad-peer identification |
| 3725 | [ ] | Moderation and legal: add a rate-limit explainer |
| 3726 | [ ] | Moderation and legal: add a uTP vs TCP toggle |
| 3727 | [ ] | Moderation and legal: add an encryption-mode explainer |
| 3728 | [ ] | Moderation and legal: add a privacy notice for IP exposure |
| 3729 | [ ] | Moderation and legal: add a NAT/port-mapping status |
| 3730 | [ ] | Moderation and legal: add a DDoS/abuse report path |
| 3731 | [ ] | Moderation and legal: add a rate limit per IP |
| 3732 | [ ] | Moderation and legal: add a logging redaction policy |
| 3733 | [ ] | Moderation and legal: add a swarm status tooltip |
| 3734 | [ ] | Moderation and legal: add a loading skeleton for swarm data |
| 3735 | [ ] | Moderation and legal: add an empty state for no peers |
| 3736 | [ ] | Moderation and legal: add a partial-failure summary |
| 3737 | [ ] | Moderation and legal: add a retry with backoff |
| 3738 | [ ] | Moderation and legal: add a cache-busting refresh |
| 3739 | [ ] | Moderation and legal: add a last-updated timestamp |
| 3740 | [ ] | Moderation and legal: add a source-to-record provenance link |
| 3741 | [ ] | Moderation and legal: add a license summary block |
| 3742 | [ ] | Moderation and legal: add a source-quality score |
| 3743 | [ ] | Moderation and legal: add a duplicate-upload notice |
| 3744 | [ ] | Moderation and legal: add a quota and size preflight |
| 3745 | [ ] | Moderation and legal: add a progress label with units |
| 3746 | [ ] | Moderation and legal: add a cancel-with-confirmation |
| 3747 | [ ] | Moderation and legal: add a draft autosave |
| 3748 | [ ] | Moderation and legal: add a keyboard shortcut for start/stop |
| 3749 | [ ] | Moderation and legal: add a focus-visible state for controls |
| 3750 | [ ] | Moderation and legal: add a screen-reader announcement for status changes |
| 3751 | [ ] | Moderation and legal: add a reduced-motion variant |
| 3752 | [ ] | Moderation and legal: add a high-contrast mode |
| 3753 | [ ] | Moderation and legal: add a text-size selector |
| 3754 | [ ] | Moderation and legal: add a print stylesheet |
| 3755 | [ ] | Moderation and legal: add a shareable swarm view |
| 3756 | [ ] | Moderation and legal: add an embed widget |
| 3757 | [ ] | Moderation and legal: add a JSON status endpoint |
| 3758 | [ ] | Moderation and legal: add a webhook on state change |
| 3759 | [ ] | Moderation and legal: add a CLI for channel control |
| 3760 | [ ] | Moderation and legal: add a systemd unit |
| 3761 | [ ] | Moderation and legal: add a healthcheck endpoint |
| 3762 | [ ] | Moderation and legal: add a backup/restore for session metadata |
| 3763 | [ ] | Moderation and legal: add a dependency pin and lockfile |
| 3764 | [ ] | Moderation and legal: add a CI test for metadata roundtrip |
| 3765 | [ ] | Moderation and legal: add a fuzz test for torrent parsers |
| 3766 | [ ] | Moderation and legal: add a stress test for many peers |
| 3767 | [ ] | Moderation and legal: add a load test for large files |
| 3768 | [ ] | Moderation and legal: add a benchmark harness |
| 3769 | [ ] | Moderation and legal: add a cost model for bandwidth |
| 3770 | [ ] | Moderation and legal: add a caching policy for torrent metadata |
| 3771 | [ ] | Moderation and legal: add a CDN-friendly static path |
| 3772 | [ ] | Moderation and legal: add a rate limit for API writes |
| 3773 | [ ] | Moderation and legal: add a CSRF review |
| 3774 | [ ] | Moderation and legal: add an auth review for admin |
| 3775 | [ ] | Moderation and legal: add a token rotation plan |
| 3776 | [ ] | Moderation and legal: add a secrets-scanning step |
| 3777 | [ ] | Moderation and legal: add a dependency-audit step |
| 3778 | [ ] | Moderation and legal: add a license-scan step |
| 3779 | [ ] | Moderation and legal: add a privacy-policy template |
| 3780 | [ ] | Moderation and legal: add a cookie/consent flow |
| 3781 | [ ] | Moderation and legal: add a data-retention policy |
| 3782 | [ ] | Moderation and legal: add a deletion flow |
| 3783 | [ ] | Moderation and legal: add an export-your-data flow |
| 3784 | [ ] | Moderation and legal: add a takedown workflow |
| 3785 | [ ] | Moderation and legal: add a moderation queue |
| 3786 | [ ] | Moderation and legal: add a reputation score |
| 3787 | [ ] | Moderation and legal: add a trust badge logic |
| 3788 | [ ] | Moderation and legal: add a provenance timeline |
| 3789 | [ ] | Moderation and legal: add a source-linking rule |
| 3790 | [ ] | Moderation and legal: add a model-card template |
| 3791 | [ ] | Moderation and legal: add a license-citation helper |
| 3792 | [ ] | Moderation and legal: add a download-count privacy note |
| 3793 | [ ] | Moderation and legal: add a waitlist or invite rule |
| 3794 | [ ] | Moderation and legal: add a beta-feedback channel |
| 3795 | [ ] | Moderation and legal: add a changelog |
| 3796 | [ ] | Moderation and legal: add a roadmap |
| 3797 | [ ] | Moderation and legal: add a docs index |
| 3798 | [ ] | Moderation and legal: add a troubleshooting guide |
| 3799 | [ ] | Moderation and legal: add a status page |
| 3800 | [ ] | Moderation and legal: add a support contact |
| 3801 | [ ] | Moderation and legal: add a bug-report template |
| 3802 | [ ] | Moderation and legal: add a feature-request template |
| 3803 | [ ] | Moderation and legal: add a localization pass |
| 3804 | [ ] | Moderation and legal: add a right-to-left layout check |
| 3805 | [ ] | Moderation and legal: add a mobile-first layout |
| 3806 | [ ] | Moderation and legal: add a tablet layout check |
| 3807 | [ ] | Moderation and legal: add a low-end device test |
| 3808 | [ ] | Moderation and legal: add a slow-3G test |
| 3809 | [ ] | Moderation and legal: add a no-JS fallback |
| 3810 | [ ] | Moderation and legal: add a reduced-feature mode |
| 3811 | [ ] | Moderation and legal: add a print/download view |
| 3812 | [ ] | Moderation and legal: add a dark/light toggle |
| 3813 | [ ] | Moderation and legal: add a canonical palette audit |
| 3814 | [ ] | Moderation and legal: add a spacing-scale audit |
| 3815 | [ ] | Moderation and legal: add a type-scale audit |
| 3816 | [ ] | Moderation and legal: add a contrast audit |
| 3817 | [ ] | Moderation and legal: add an icon audit |
| 3818 | [ ] | Moderation and legal: add a focus-order audit |
| 3819 | [ ] | Moderation and legal: add a zoom-200% check |
| 3820 | [ ] | Moderation and legal: add a reduced-motion audit |
| 3821 | [ ] | Moderation and legal: add a performance budget |
| 3822 | [ ] | Moderation and legal: add a bundle-size budget |
| 3823 | [ ] | Moderation and legal: add a caching budget |
| 3824 | [ ] | Moderation and legal: add a lighthouse gate |
| 3825 | [ ] | Moderation and legal: add a playwright smoke test |
| 3826 | [ ] | Moderation and legal: add a visual-regression gate |
| 3827 | [ ] | Moderation and legal: add a design-token test |
| 3828 | [ ] | Moderation and legal: add a copy-review pass |
| 3829 | [ ] | Moderation and legal: add a tone-of-voice review |
| 3830 | [ ] | Moderation and legal: add a legal-review checklist |
| 3831 | [ ] | Moderation and legal: add a privacy-review checklist |
| 3832 | [ ] | Moderation and legal: add a security-review checklist |
| 3833 | [ ] | Moderation and legal: add an accessibility review |
| 3834 | [ ] | Moderation and legal: add a user-testing plan |
| 3835 | [ ] | Moderation and legal: add a usability test script |
| 3836 | [ ] | Moderation and legal: add a feedback loop |
| 3837 | [ ] | Accessibility and inclusive design: add a v1/v2/hybrid metadata selector |
| 3838 | [ ] | Accessibility and inclusive design: add a Merkle root display |
| 3839 | [ ] | Accessibility and inclusive design: add a per-file hash verification |
| 3840 | [ ] | Accessibility and inclusive design: add a cross-torrent dedup check |
| 3841 | [ ] | Accessibility and inclusive design: add a DHT peer-source label |
| 3842 | [ ] | Accessibility and inclusive design: add a tracker health indicator |
| 3843 | [ ] | Accessibility and inclusive design: add a peer-source breakdown (tracker/DHT/LSD) |
| 3844 | [ ] | Accessibility and inclusive design: add a swarm availability score |
| 3845 | [ ] | Accessibility and inclusive design: add an estimated completion time |
| 3846 | [ ] | Accessibility and inclusive design: add a resume-point display |
| 3847 | [ ] | Accessibility and inclusive design: add a partial-file cleanup notice |
| 3848 | [ ] | Accessibility and inclusive design: add a disk-space preflight |
| 3849 | [ ] | Accessibility and inclusive design: add a scheduler priority explainer |
| 3850 | [ ] | Accessibility and inclusive design: add a seeding-ratio goal |
| 3851 | [ ] | Accessibility and inclusive design: add a stop/start-all control |
| 3852 | [ ] | Accessibility and inclusive design: add a session health check |
| 3853 | [ ] | Accessibility and inclusive design: add a reconnect-after-restart flow |
| 3854 | [ ] | Accessibility and inclusive design: add a magnet link import |
| 3855 | [ ] | Accessibility and inclusive design: add a web-seed fallback |
| 3856 | [ ] | Accessibility and inclusive design: add a torrent-file drag/drop |
| 3857 | [ ] | Accessibility and inclusive design: add a infohash paste field |
| 3858 | [ ] | Accessibility and inclusive design: add a torrent-size estimate |
| 3859 | [ ] | Accessibility and inclusive design: add a piece-size explanation |
| 3860 | [ ] | Accessibility and inclusive design: add a block-level corruption report |
| 3861 | [ ] | Accessibility and inclusive design: add a bad-peer identification |
| 3862 | [ ] | Accessibility and inclusive design: add a rate-limit explainer |
| 3863 | [ ] | Accessibility and inclusive design: add a uTP vs TCP toggle |
| 3864 | [ ] | Accessibility and inclusive design: add an encryption-mode explainer |
| 3865 | [ ] | Accessibility and inclusive design: add a privacy notice for IP exposure |
| 3866 | [ ] | Accessibility and inclusive design: add a NAT/port-mapping status |
| 3867 | [ ] | Accessibility and inclusive design: add a DDoS/abuse report path |
| 3868 | [ ] | Accessibility and inclusive design: add a rate limit per IP |
| 3869 | [ ] | Accessibility and inclusive design: add a logging redaction policy |
| 3870 | [ ] | Accessibility and inclusive design: add a swarm status tooltip |
| 3871 | [ ] | Accessibility and inclusive design: add a loading skeleton for swarm data |
| 3872 | [ ] | Accessibility and inclusive design: add an empty state for no peers |
| 3873 | [ ] | Accessibility and inclusive design: add a partial-failure summary |
| 3874 | [ ] | Accessibility and inclusive design: add a retry with backoff |
| 3875 | [ ] | Accessibility and inclusive design: add a cache-busting refresh |
| 3876 | [ ] | Accessibility and inclusive design: add a last-updated timestamp |
| 3877 | [ ] | Accessibility and inclusive design: add a source-to-record provenance link |
| 3878 | [ ] | Accessibility and inclusive design: add a license summary block |
| 3879 | [ ] | Accessibility and inclusive design: add a source-quality score |
| 3880 | [ ] | Accessibility and inclusive design: add a duplicate-upload notice |
| 3881 | [ ] | Accessibility and inclusive design: add a quota and size preflight |
| 3882 | [ ] | Accessibility and inclusive design: add a progress label with units |
| 3883 | [ ] | Accessibility and inclusive design: add a cancel-with-confirmation |
| 3884 | [ ] | Accessibility and inclusive design: add a draft autosave |
| 3885 | [ ] | Accessibility and inclusive design: add a keyboard shortcut for start/stop |
| 3886 | [ ] | Accessibility and inclusive design: add a focus-visible state for controls |
| 3887 | [ ] | Accessibility and inclusive design: add a screen-reader announcement for status changes |
| 3888 | [ ] | Accessibility and inclusive design: add a reduced-motion variant |
| 3889 | [ ] | Accessibility and inclusive design: add a high-contrast mode |
| 3890 | [ ] | Accessibility and inclusive design: add a text-size selector |
| 3891 | [ ] | Accessibility and inclusive design: add a print stylesheet |
| 3892 | [ ] | Accessibility and inclusive design: add a shareable swarm view |
| 3893 | [ ] | Accessibility and inclusive design: add an embed widget |
| 3894 | [ ] | Accessibility and inclusive design: add a JSON status endpoint |
| 3895 | [ ] | Accessibility and inclusive design: add a webhook on state change |
| 3896 | [ ] | Accessibility and inclusive design: add a CLI for channel control |
| 3897 | [ ] | Accessibility and inclusive design: add a systemd unit |
| 3898 | [ ] | Accessibility and inclusive design: add a healthcheck endpoint |
| 3899 | [ ] | Accessibility and inclusive design: add a backup/restore for session metadata |
| 3900 | [ ] | Accessibility and inclusive design: add a dependency pin and lockfile |
| 3901 | [ ] | Accessibility and inclusive design: add a CI test for metadata roundtrip |
| 3902 | [ ] | Accessibility and inclusive design: add a fuzz test for torrent parsers |
| 3903 | [ ] | Accessibility and inclusive design: add a stress test for many peers |
| 3904 | [ ] | Accessibility and inclusive design: add a load test for large files |
| 3905 | [ ] | Accessibility and inclusive design: add a benchmark harness |
| 3906 | [ ] | Accessibility and inclusive design: add a cost model for bandwidth |
| 3907 | [ ] | Accessibility and inclusive design: add a caching policy for torrent metadata |
| 3908 | [ ] | Accessibility and inclusive design: add a CDN-friendly static path |
| 3909 | [ ] | Accessibility and inclusive design: add a rate limit for API writes |
| 3910 | [ ] | Accessibility and inclusive design: add a CSRF review |
| 3911 | [ ] | Accessibility and inclusive design: add an auth review for admin |
| 3912 | [ ] | Accessibility and inclusive design: add a token rotation plan |
| 3913 | [ ] | Accessibility and inclusive design: add a secrets-scanning step |
| 3914 | [ ] | Accessibility and inclusive design: add a dependency-audit step |
| 3915 | [ ] | Accessibility and inclusive design: add a license-scan step |
| 3916 | [ ] | Accessibility and inclusive design: add a privacy-policy template |
| 3917 | [ ] | Accessibility and inclusive design: add a cookie/consent flow |
| 3918 | [ ] | Accessibility and inclusive design: add a data-retention policy |
| 3919 | [ ] | Accessibility and inclusive design: add a deletion flow |
| 3920 | [ ] | Accessibility and inclusive design: add an export-your-data flow |
| 3921 | [ ] | Accessibility and inclusive design: add a takedown workflow |
| 3922 | [ ] | Accessibility and inclusive design: add a moderation queue |
| 3923 | [ ] | Accessibility and inclusive design: add a reputation score |
| 3924 | [ ] | Accessibility and inclusive design: add a trust badge logic |
| 3925 | [ ] | Accessibility and inclusive design: add a provenance timeline |
| 3926 | [ ] | Accessibility and inclusive design: add a source-linking rule |
| 3927 | [ ] | Accessibility and inclusive design: add a model-card template |
| 3928 | [ ] | Accessibility and inclusive design: add a license-citation helper |
| 3929 | [ ] | Accessibility and inclusive design: add a download-count privacy note |
| 3930 | [ ] | Accessibility and inclusive design: add a waitlist or invite rule |
| 3931 | [ ] | Accessibility and inclusive design: add a beta-feedback channel |
| 3932 | [ ] | Accessibility and inclusive design: add a changelog |
| 3933 | [ ] | Accessibility and inclusive design: add a roadmap |
| 3934 | [ ] | Accessibility and inclusive design: add a docs index |
| 3935 | [ ] | Accessibility and inclusive design: add a troubleshooting guide |
| 3936 | [ ] | Accessibility and inclusive design: add a status page |
| 3937 | [ ] | Accessibility and inclusive design: add a support contact |
| 3938 | [ ] | Accessibility and inclusive design: add a bug-report template |
| 3939 | [ ] | Accessibility and inclusive design: add a feature-request template |
| 3940 | [ ] | Accessibility and inclusive design: add a localization pass |
| 3941 | [ ] | Accessibility and inclusive design: add a right-to-left layout check |
| 3942 | [ ] | Accessibility and inclusive design: add a mobile-first layout |
| 3943 | [ ] | Accessibility and inclusive design: add a tablet layout check |
| 3944 | [ ] | Accessibility and inclusive design: add a low-end device test |
| 3945 | [ ] | Accessibility and inclusive design: add a slow-3G test |
| 3946 | [ ] | Accessibility and inclusive design: add a no-JS fallback |
| 3947 | [ ] | Accessibility and inclusive design: add a reduced-feature mode |
| 3948 | [ ] | Accessibility and inclusive design: add a print/download view |
| 3949 | [ ] | Accessibility and inclusive design: add a dark/light toggle |
| 3950 | [ ] | Accessibility and inclusive design: add a canonical palette audit |
| 3951 | [ ] | Accessibility and inclusive design: add a spacing-scale audit |
| 3952 | [ ] | Accessibility and inclusive design: add a type-scale audit |
| 3953 | [ ] | Accessibility and inclusive design: add a contrast audit |
| 3954 | [ ] | Accessibility and inclusive design: add an icon audit |
| 3955 | [ ] | Accessibility and inclusive design: add a focus-order audit |
| 3956 | [ ] | Accessibility and inclusive design: add a zoom-200% check |
| 3957 | [ ] | Accessibility and inclusive design: add a reduced-motion audit |
| 3958 | [ ] | Accessibility and inclusive design: add a performance budget |
| 3959 | [ ] | Accessibility and inclusive design: add a bundle-size budget |
| 3960 | [ ] | Accessibility and inclusive design: add a caching budget |
| 3961 | [ ] | Accessibility and inclusive design: add a lighthouse gate |
| 3962 | [ ] | Accessibility and inclusive design: add a playwright smoke test |
| 3963 | [ ] | Accessibility and inclusive design: add a visual-regression gate |
| 3964 | [ ] | Accessibility and inclusive design: add a design-token test |
| 3965 | [ ] | Accessibility and inclusive design: add a copy-review pass |
| 3966 | [ ] | Accessibility and inclusive design: add a tone-of-voice review |
| 3967 | [ ] | Accessibility and inclusive design: add a legal-review checklist |
| 3968 | [ ] | Accessibility and inclusive design: add a privacy-review checklist |
| 3969 | [ ] | Accessibility and inclusive design: add a security-review checklist |
| 3970 | [ ] | Accessibility and inclusive design: add an accessibility review |
| 3971 | [ ] | Accessibility and inclusive design: add a user-testing plan |
| 3972 | [ ] | Accessibility and inclusive design: add a usability test script |
| 3973 | [ ] | Accessibility and inclusive design: add a feedback loop |
| 3974 | [ ] | Performance and perceived speed: add a v1/v2/hybrid metadata selector |
| 3975 | [ ] | Performance and perceived speed: add a Merkle root display |
| 3976 | [ ] | Performance and perceived speed: add a per-file hash verification |
| 3977 | [ ] | Performance and perceived speed: add a cross-torrent dedup check |
| 3978 | [ ] | Performance and perceived speed: add a DHT peer-source label |
| 3979 | [ ] | Performance and perceived speed: add a tracker health indicator |
| 3980 | [ ] | Performance and perceived speed: add a peer-source breakdown (tracker/DHT/LSD) |
| 3981 | [ ] | Performance and perceived speed: add a swarm availability score |
| 3982 | [ ] | Performance and perceived speed: add an estimated completion time |
| 3983 | [ ] | Performance and perceived speed: add a resume-point display |
| 3984 | [ ] | Performance and perceived speed: add a partial-file cleanup notice |
| 3985 | [ ] | Performance and perceived speed: add a disk-space preflight |
| 3986 | [ ] | Performance and perceived speed: add a scheduler priority explainer |
| 3987 | [ ] | Performance and perceived speed: add a seeding-ratio goal |
| 3988 | [ ] | Performance and perceived speed: add a stop/start-all control |
| 3989 | [ ] | Performance and perceived speed: add a session health check |
| 3990 | [ ] | Performance and perceived speed: add a reconnect-after-restart flow |
| 3991 | [ ] | Performance and perceived speed: add a magnet link import |
| 3992 | [ ] | Performance and perceived speed: add a web-seed fallback |
| 3993 | [ ] | Performance and perceived speed: add a torrent-file drag/drop |
| 3994 | [ ] | Performance and perceived speed: add a infohash paste field |
| 3995 | [ ] | Performance and perceived speed: add a torrent-size estimate |
| 3996 | [ ] | Performance and perceived speed: add a piece-size explanation |
| 3997 | [ ] | Performance and perceived speed: add a block-level corruption report |
| 3998 | [ ] | Performance and perceived speed: add a bad-peer identification |
| 3999 | [ ] | Performance and perceived speed: add a rate-limit explainer |
| 4000 | [ ] | Performance and perceived speed: add a uTP vs TCP toggle |
| 4001 | [ ] | Performance and perceived speed: add an encryption-mode explainer |
| 4002 | [ ] | Performance and perceived speed: add a privacy notice for IP exposure |
| 4003 | [ ] | Performance and perceived speed: add a NAT/port-mapping status |
| 4004 | [ ] | Performance and perceived speed: add a DDoS/abuse report path |
| 4005 | [ ] | Performance and perceived speed: add a rate limit per IP |
| 4006 | [ ] | Performance and perceived speed: add a logging redaction policy |
| 4007 | [ ] | Performance and perceived speed: add a swarm status tooltip |
| 4008 | [ ] | Performance and perceived speed: add a loading skeleton for swarm data |
| 4009 | [ ] | Performance and perceived speed: add an empty state for no peers |
| 4010 | [ ] | Performance and perceived speed: add a partial-failure summary |
| 4011 | [ ] | Performance and perceived speed: add a retry with backoff |
| 4012 | [ ] | Performance and perceived speed: add a cache-busting refresh |
| 4013 | [ ] | Performance and perceived speed: add a last-updated timestamp |
| 4014 | [ ] | Performance and perceived speed: add a source-to-record provenance link |
| 4015 | [ ] | Performance and perceived speed: add a license summary block |
| 4016 | [ ] | Performance and perceived speed: add a source-quality score |
| 4017 | [ ] | Performance and perceived speed: add a duplicate-upload notice |
| 4018 | [ ] | Performance and perceived speed: add a quota and size preflight |
| 4019 | [ ] | Performance and perceived speed: add a progress label with units |
| 4020 | [ ] | Performance and perceived speed: add a cancel-with-confirmation |
| 4021 | [ ] | Performance and perceived speed: add a draft autosave |
| 4022 | [ ] | Performance and perceived speed: add a keyboard shortcut for start/stop |
| 4023 | [ ] | Performance and perceived speed: add a focus-visible state for controls |
| 4024 | [ ] | Performance and perceived speed: add a screen-reader announcement for status changes |
| 4025 | [ ] | Performance and perceived speed: add a reduced-motion variant |
| 4026 | [ ] | Performance and perceived speed: add a high-contrast mode |
| 4027 | [ ] | Performance and perceived speed: add a text-size selector |
| 4028 | [ ] | Performance and perceived speed: add a print stylesheet |
| 4029 | [ ] | Performance and perceived speed: add a shareable swarm view |
| 4030 | [ ] | Performance and perceived speed: add an embed widget |
| 4031 | [ ] | Performance and perceived speed: add a JSON status endpoint |
| 4032 | [ ] | Performance and perceived speed: add a webhook on state change |
| 4033 | [ ] | Performance and perceived speed: add a CLI for channel control |
| 4034 | [ ] | Performance and perceived speed: add a systemd unit |
| 4035 | [ ] | Performance and perceived speed: add a healthcheck endpoint |
| 4036 | [ ] | Performance and perceived speed: add a backup/restore for session metadata |
| 4037 | [ ] | Performance and perceived speed: add a dependency pin and lockfile |
| 4038 | [ ] | Performance and perceived speed: add a CI test for metadata roundtrip |
| 4039 | [ ] | Performance and perceived speed: add a fuzz test for torrent parsers |
| 4040 | [ ] | Performance and perceived speed: add a stress test for many peers |
| 4041 | [ ] | Performance and perceived speed: add a load test for large files |
| 4042 | [ ] | Performance and perceived speed: add a benchmark harness |
| 4043 | [ ] | Performance and perceived speed: add a cost model for bandwidth |
| 4044 | [ ] | Performance and perceived speed: add a caching policy for torrent metadata |
| 4045 | [ ] | Performance and perceived speed: add a CDN-friendly static path |
| 4046 | [ ] | Performance and perceived speed: add a rate limit for API writes |
| 4047 | [ ] | Performance and perceived speed: add a CSRF review |
| 4048 | [ ] | Performance and perceived speed: add an auth review for admin |
| 4049 | [ ] | Performance and perceived speed: add a token rotation plan |
| 4050 | [ ] | Performance and perceived speed: add a secrets-scanning step |
| 4051 | [ ] | Performance and perceived speed: add a dependency-audit step |
| 4052 | [ ] | Performance and perceived speed: add a license-scan step |
| 4053 | [ ] | Performance and perceived speed: add a privacy-policy template |
| 4054 | [ ] | Performance and perceived speed: add a cookie/consent flow |
| 4055 | [ ] | Performance and perceived speed: add a data-retention policy |
| 4056 | [ ] | Performance and perceived speed: add a deletion flow |
| 4057 | [ ] | Performance and perceived speed: add an export-your-data flow |
| 4058 | [ ] | Performance and perceived speed: add a takedown workflow |
| 4059 | [ ] | Performance and perceived speed: add a moderation queue |
| 4060 | [ ] | Performance and perceived speed: add a reputation score |
| 4061 | [ ] | Performance and perceived speed: add a trust badge logic |
| 4062 | [ ] | Performance and perceived speed: add a provenance timeline |
| 4063 | [ ] | Performance and perceived speed: add a source-linking rule |
| 4064 | [ ] | Performance and perceived speed: add a model-card template |
| 4065 | [ ] | Performance and perceived speed: add a license-citation helper |
| 4066 | [ ] | Performance and perceived speed: add a download-count privacy note |
| 4067 | [ ] | Performance and perceived speed: add a waitlist or invite rule |
| 4068 | [ ] | Performance and perceived speed: add a beta-feedback channel |
| 4069 | [ ] | Performance and perceived speed: add a changelog |
| 4070 | [ ] | Performance and perceived speed: add a roadmap |
| 4071 | [ ] | Performance and perceived speed: add a docs index |
| 4072 | [ ] | Performance and perceived speed: add a troubleshooting guide |
| 4073 | [ ] | Performance and perceived speed: add a status page |
| 4074 | [ ] | Performance and perceived speed: add a support contact |
| 4075 | [ ] | Performance and perceived speed: add a bug-report template |
| 4076 | [ ] | Performance and perceived speed: add a feature-request template |
| 4077 | [ ] | Performance and perceived speed: add a localization pass |
| 4078 | [ ] | Performance and perceived speed: add a right-to-left layout check |
| 4079 | [ ] | Performance and perceived speed: add a mobile-first layout |
| 4080 | [ ] | Performance and perceived speed: add a tablet layout check |
| 4081 | [ ] | Performance and perceived speed: add a low-end device test |
| 4082 | [ ] | Performance and perceived speed: add a slow-3G test |
| 4083 | [ ] | Performance and perceived speed: add a no-JS fallback |
| 4084 | [ ] | Performance and perceived speed: add a reduced-feature mode |
| 4085 | [ ] | Performance and perceived speed: add a print/download view |
| 4086 | [ ] | Performance and perceived speed: add a dark/light toggle |
| 4087 | [ ] | Performance and perceived speed: add a canonical palette audit |
| 4088 | [ ] | Performance and perceived speed: add a spacing-scale audit |
| 4089 | [ ] | Performance and perceived speed: add a type-scale audit |
| 4090 | [ ] | Performance and perceived speed: add a contrast audit |
| 4091 | [ ] | Performance and perceived speed: add an icon audit |
| 4092 | [ ] | Performance and perceived speed: add a focus-order audit |
| 4093 | [ ] | Performance and perceived speed: add a zoom-200% check |
| 4094 | [ ] | Performance and perceived speed: add a reduced-motion audit |
| 4095 | [ ] | Performance and perceived speed: add a performance budget |
| 4096 | [ ] | Performance and perceived speed: add a bundle-size budget |
| 4097 | [ ] | Performance and perceived speed: add a caching budget |
| 4098 | [ ] | Performance and perceived speed: add a lighthouse gate |
| 4099 | [ ] | Performance and perceived speed: add a playwright smoke test |
| 4100 | [ ] | Performance and perceived speed: add a visual-regression gate |
| 4101 | [ ] | Performance and perceived speed: add a design-token test |
| 4102 | [ ] | Performance and perceived speed: add a copy-review pass |
| 4103 | [ ] | Performance and perceived speed: add a tone-of-voice review |
| 4104 | [ ] | Performance and perceived speed: add a legal-review checklist |
| 4105 | [ ] | Performance and perceived speed: add a privacy-review checklist |
| 4106 | [ ] | Performance and perceived speed: add a security-review checklist |
| 4107 | [ ] | Performance and perceived speed: add an accessibility review |
| 4108 | [ ] | Performance and perceived speed: add a user-testing plan |
| 4109 | [ ] | Performance and perceived speed: add a usability test script |
| 4110 | [ ] | Performance and perceived speed: add a feedback loop |
| 4111 | [ ] | Notifications and feedback: add a v1/v2/hybrid metadata selector |
| 4112 | [ ] | Notifications and feedback: add a Merkle root display |
| 4113 | [ ] | Notifications and feedback: add a per-file hash verification |
| 4114 | [ ] | Notifications and feedback: add a cross-torrent dedup check |
| 4115 | [ ] | Notifications and feedback: add a DHT peer-source label |
| 4116 | [ ] | Notifications and feedback: add a tracker health indicator |
| 4117 | [ ] | Notifications and feedback: add a peer-source breakdown (tracker/DHT/LSD) |
| 4118 | [ ] | Notifications and feedback: add a swarm availability score |
| 4119 | [ ] | Notifications and feedback: add an estimated completion time |
| 4120 | [ ] | Notifications and feedback: add a resume-point display |
| 4121 | [ ] | Notifications and feedback: add a partial-file cleanup notice |
| 4122 | [ ] | Notifications and feedback: add a disk-space preflight |
| 4123 | [ ] | Notifications and feedback: add a scheduler priority explainer |
| 4124 | [ ] | Notifications and feedback: add a seeding-ratio goal |
| 4125 | [ ] | Notifications and feedback: add a stop/start-all control |
| 4126 | [ ] | Notifications and feedback: add a session health check |
| 4127 | [ ] | Notifications and feedback: add a reconnect-after-restart flow |
| 4128 | [ ] | Notifications and feedback: add a magnet link import |
| 4129 | [ ] | Notifications and feedback: add a web-seed fallback |
| 4130 | [ ] | Notifications and feedback: add a torrent-file drag/drop |
| 4131 | [ ] | Notifications and feedback: add a infohash paste field |
| 4132 | [ ] | Notifications and feedback: add a torrent-size estimate |
| 4133 | [ ] | Notifications and feedback: add a piece-size explanation |
| 4134 | [ ] | Notifications and feedback: add a block-level corruption report |
| 4135 | [ ] | Notifications and feedback: add a bad-peer identification |
| 4136 | [ ] | Notifications and feedback: add a rate-limit explainer |
| 4137 | [ ] | Notifications and feedback: add a uTP vs TCP toggle |
| 4138 | [ ] | Notifications and feedback: add an encryption-mode explainer |
| 4139 | [ ] | Notifications and feedback: add a privacy notice for IP exposure |
| 4140 | [ ] | Notifications and feedback: add a NAT/port-mapping status |
| 4141 | [ ] | Notifications and feedback: add a DDoS/abuse report path |
| 4142 | [ ] | Notifications and feedback: add a rate limit per IP |
| 4143 | [ ] | Notifications and feedback: add a logging redaction policy |
| 4144 | [ ] | Notifications and feedback: add a swarm status tooltip |
| 4145 | [ ] | Notifications and feedback: add a loading skeleton for swarm data |
| 4146 | [ ] | Notifications and feedback: add an empty state for no peers |
| 4147 | [ ] | Notifications and feedback: add a partial-failure summary |
| 4148 | [ ] | Notifications and feedback: add a retry with backoff |
| 4149 | [ ] | Notifications and feedback: add a cache-busting refresh |
| 4150 | [ ] | Notifications and feedback: add a last-updated timestamp |
| 4151 | [ ] | Notifications and feedback: add a source-to-record provenance link |
| 4152 | [ ] | Notifications and feedback: add a license summary block |
| 4153 | [ ] | Notifications and feedback: add a source-quality score |
| 4154 | [ ] | Notifications and feedback: add a duplicate-upload notice |
| 4155 | [ ] | Notifications and feedback: add a quota and size preflight |
| 4156 | [ ] | Notifications and feedback: add a progress label with units |
| 4157 | [ ] | Notifications and feedback: add a cancel-with-confirmation |
| 4158 | [ ] | Notifications and feedback: add a draft autosave |
| 4159 | [ ] | Notifications and feedback: add a keyboard shortcut for start/stop |
| 4160 | [ ] | Notifications and feedback: add a focus-visible state for controls |
| 4161 | [ ] | Notifications and feedback: add a screen-reader announcement for status changes |
| 4162 | [ ] | Notifications and feedback: add a reduced-motion variant |
| 4163 | [ ] | Notifications and feedback: add a high-contrast mode |
| 4164 | [ ] | Notifications and feedback: add a text-size selector |
| 4165 | [ ] | Notifications and feedback: add a print stylesheet |
| 4166 | [ ] | Notifications and feedback: add a shareable swarm view |
| 4167 | [ ] | Notifications and feedback: add an embed widget |
| 4168 | [ ] | Notifications and feedback: add a JSON status endpoint |
| 4169 | [ ] | Notifications and feedback: add a webhook on state change |
| 4170 | [ ] | Notifications and feedback: add a CLI for channel control |
| 4171 | [ ] | Notifications and feedback: add a systemd unit |
| 4172 | [ ] | Notifications and feedback: add a healthcheck endpoint |
| 4173 | [ ] | Notifications and feedback: add a backup/restore for session metadata |
| 4174 | [ ] | Notifications and feedback: add a dependency pin and lockfile |
| 4175 | [ ] | Notifications and feedback: add a CI test for metadata roundtrip |
| 4176 | [ ] | Notifications and feedback: add a fuzz test for torrent parsers |
| 4177 | [ ] | Notifications and feedback: add a stress test for many peers |
| 4178 | [ ] | Notifications and feedback: add a load test for large files |
| 4179 | [ ] | Notifications and feedback: add a benchmark harness |
| 4180 | [ ] | Notifications and feedback: add a cost model for bandwidth |
| 4181 | [ ] | Notifications and feedback: add a caching policy for torrent metadata |
| 4182 | [ ] | Notifications and feedback: add a CDN-friendly static path |
| 4183 | [ ] | Notifications and feedback: add a rate limit for API writes |
| 4184 | [ ] | Notifications and feedback: add a CSRF review |
| 4185 | [ ] | Notifications and feedback: add an auth review for admin |
| 4186 | [ ] | Notifications and feedback: add a token rotation plan |
| 4187 | [ ] | Notifications and feedback: add a secrets-scanning step |
| 4188 | [ ] | Notifications and feedback: add a dependency-audit step |
| 4189 | [ ] | Notifications and feedback: add a license-scan step |
| 4190 | [ ] | Notifications and feedback: add a privacy-policy template |
| 4191 | [ ] | Notifications and feedback: add a cookie/consent flow |
| 4192 | [ ] | Notifications and feedback: add a data-retention policy |
| 4193 | [ ] | Notifications and feedback: add a deletion flow |
| 4194 | [ ] | Notifications and feedback: add an export-your-data flow |
| 4195 | [ ] | Notifications and feedback: add a takedown workflow |
| 4196 | [ ] | Notifications and feedback: add a moderation queue |
| 4197 | [ ] | Notifications and feedback: add a reputation score |
| 4198 | [ ] | Notifications and feedback: add a trust badge logic |
| 4199 | [ ] | Notifications and feedback: add a provenance timeline |
| 4200 | [ ] | Notifications and feedback: add a source-linking rule |
| 4201 | [ ] | Notifications and feedback: add a model-card template |
| 4202 | [ ] | Notifications and feedback: add a license-citation helper |
| 4203 | [ ] | Notifications and feedback: add a download-count privacy note |
| 4204 | [ ] | Notifications and feedback: add a waitlist or invite rule |
| 4205 | [ ] | Notifications and feedback: add a beta-feedback channel |
| 4206 | [ ] | Notifications and feedback: add a changelog |
| 4207 | [ ] | Notifications and feedback: add a roadmap |
| 4208 | [ ] | Notifications and feedback: add a docs index |
| 4209 | [ ] | Notifications and feedback: add a troubleshooting guide |
| 4210 | [ ] | Notifications and feedback: add a status page |
| 4211 | [ ] | Notifications and feedback: add a support contact |
| 4212 | [ ] | Notifications and feedback: add a bug-report template |
| 4213 | [ ] | Notifications and feedback: add a feature-request template |
| 4214 | [ ] | Notifications and feedback: add a localization pass |
| 4215 | [ ] | Notifications and feedback: add a right-to-left layout check |
| 4216 | [ ] | Notifications and feedback: add a mobile-first layout |
| 4217 | [ ] | Notifications and feedback: add a tablet layout check |
| 4218 | [ ] | Notifications and feedback: add a low-end device test |
| 4219 | [ ] | Notifications and feedback: add a slow-3G test |
| 4220 | [ ] | Notifications and feedback: add a no-JS fallback |
| 4221 | [ ] | Notifications and feedback: add a reduced-feature mode |
| 4222 | [ ] | Notifications and feedback: add a print/download view |
| 4223 | [ ] | Notifications and feedback: add a dark/light toggle |
| 4224 | [ ] | Notifications and feedback: add a canonical palette audit |
| 4225 | [ ] | Notifications and feedback: add a spacing-scale audit |
| 4226 | [ ] | Notifications and feedback: add a type-scale audit |
| 4227 | [ ] | Notifications and feedback: add a contrast audit |
| 4228 | [ ] | Notifications and feedback: add an icon audit |
| 4229 | [ ] | Notifications and feedback: add a focus-order audit |
| 4230 | [ ] | Notifications and feedback: add a zoom-200% check |
| 4231 | [ ] | Notifications and feedback: add a reduced-motion audit |
| 4232 | [ ] | Notifications and feedback: add a performance budget |
| 4233 | [ ] | Notifications and feedback: add a bundle-size budget |
| 4234 | [ ] | Notifications and feedback: add a caching budget |
| 4235 | [ ] | Notifications and feedback: add a lighthouse gate |
| 4236 | [ ] | Notifications and feedback: add a playwright smoke test |
| 4237 | [ ] | Notifications and feedback: add a visual-regression gate |
| 4238 | [ ] | Notifications and feedback: add a design-token test |
| 4239 | [ ] | Notifications and feedback: add a copy-review pass |
| 4240 | [ ] | Notifications and feedback: add a tone-of-voice review |
| 4241 | [ ] | Notifications and feedback: add a legal-review checklist |
| 4242 | [ ] | Notifications and feedback: add a privacy-review checklist |
| 4243 | [ ] | Notifications and feedback: add a security-review checklist |
| 4244 | [ ] | Notifications and feedback: add an accessibility review |
| 4245 | [ ] | Notifications and feedback: add a user-testing plan |
| 4246 | [ ] | Notifications and feedback: add a usability test script |
| 4247 | [ ] | Notifications and feedback: add a feedback loop |
| 4248 | [ ] | Error recovery: add a v1/v2/hybrid metadata selector |
| 4249 | [ ] | Error recovery: add a Merkle root display |
| 4250 | [ ] | Error recovery: add a per-file hash verification |
| 4251 | [ ] | Error recovery: add a cross-torrent dedup check |
| 4252 | [ ] | Error recovery: add a DHT peer-source label |
| 4253 | [ ] | Error recovery: add a tracker health indicator |
| 4254 | [ ] | Error recovery: add a peer-source breakdown (tracker/DHT/LSD) |
| 4255 | [ ] | Error recovery: add a swarm availability score |
| 4256 | [ ] | Error recovery: add an estimated completion time |
| 4257 | [ ] | Error recovery: add a resume-point display |
| 4258 | [ ] | Error recovery: add a partial-file cleanup notice |
| 4259 | [ ] | Error recovery: add a disk-space preflight |
| 4260 | [ ] | Error recovery: add a scheduler priority explainer |
| 4261 | [ ] | Error recovery: add a seeding-ratio goal |
| 4262 | [ ] | Error recovery: add a stop/start-all control |
| 4263 | [ ] | Error recovery: add a session health check |
| 4264 | [ ] | Error recovery: add a reconnect-after-restart flow |
| 4265 | [ ] | Error recovery: add a magnet link import |
| 4266 | [ ] | Error recovery: add a web-seed fallback |
| 4267 | [ ] | Error recovery: add a torrent-file drag/drop |
| 4268 | [ ] | Error recovery: add a infohash paste field |
| 4269 | [ ] | Error recovery: add a torrent-size estimate |
| 4270 | [ ] | Error recovery: add a piece-size explanation |
| 4271 | [ ] | Error recovery: add a block-level corruption report |
| 4272 | [ ] | Error recovery: add a bad-peer identification |
| 4273 | [ ] | Error recovery: add a rate-limit explainer |
| 4274 | [ ] | Error recovery: add a uTP vs TCP toggle |
| 4275 | [ ] | Error recovery: add an encryption-mode explainer |
| 4276 | [ ] | Error recovery: add a privacy notice for IP exposure |
| 4277 | [ ] | Error recovery: add a NAT/port-mapping status |
| 4278 | [ ] | Error recovery: add a DDoS/abuse report path |
| 4279 | [ ] | Error recovery: add a rate limit per IP |
| 4280 | [ ] | Error recovery: add a logging redaction policy |
| 4281 | [ ] | Error recovery: add a swarm status tooltip |
| 4282 | [ ] | Error recovery: add a loading skeleton for swarm data |
| 4283 | [ ] | Error recovery: add an empty state for no peers |
| 4284 | [ ] | Error recovery: add a partial-failure summary |
| 4285 | [ ] | Error recovery: add a retry with backoff |
| 4286 | [ ] | Error recovery: add a cache-busting refresh |
| 4287 | [ ] | Error recovery: add a last-updated timestamp |
| 4288 | [ ] | Error recovery: add a source-to-record provenance link |
| 4289 | [ ] | Error recovery: add a license summary block |
| 4290 | [ ] | Error recovery: add a source-quality score |
| 4291 | [ ] | Error recovery: add a duplicate-upload notice |
| 4292 | [ ] | Error recovery: add a quota and size preflight |
| 4293 | [ ] | Error recovery: add a progress label with units |
| 4294 | [ ] | Error recovery: add a cancel-with-confirmation |
| 4295 | [ ] | Error recovery: add a draft autosave |
| 4296 | [ ] | Error recovery: add a keyboard shortcut for start/stop |
| 4297 | [ ] | Error recovery: add a focus-visible state for controls |
| 4298 | [ ] | Error recovery: add a screen-reader announcement for status changes |
| 4299 | [ ] | Error recovery: add a reduced-motion variant |
| 4300 | [ ] | Error recovery: add a high-contrast mode |
| 4301 | [ ] | Error recovery: add a text-size selector |
| 4302 | [ ] | Error recovery: add a print stylesheet |
| 4303 | [ ] | Error recovery: add a shareable swarm view |
| 4304 | [ ] | Error recovery: add an embed widget |
| 4305 | [ ] | Error recovery: add a JSON status endpoint |
| 4306 | [ ] | Error recovery: add a webhook on state change |
| 4307 | [ ] | Error recovery: add a CLI for channel control |
| 4308 | [ ] | Error recovery: add a systemd unit |
| 4309 | [ ] | Error recovery: add a healthcheck endpoint |
| 4310 | [ ] | Error recovery: add a backup/restore for session metadata |
| 4311 | [ ] | Error recovery: add a dependency pin and lockfile |
| 4312 | [ ] | Error recovery: add a CI test for metadata roundtrip |
| 4313 | [ ] | Error recovery: add a fuzz test for torrent parsers |
| 4314 | [ ] | Error recovery: add a stress test for many peers |
| 4315 | [ ] | Error recovery: add a load test for large files |
| 4316 | [ ] | Error recovery: add a benchmark harness |
| 4317 | [ ] | Error recovery: add a cost model for bandwidth |
| 4318 | [ ] | Error recovery: add a caching policy for torrent metadata |
| 4319 | [ ] | Error recovery: add a CDN-friendly static path |
| 4320 | [ ] | Error recovery: add a rate limit for API writes |
| 4321 | [ ] | Error recovery: add a CSRF review |
| 4322 | [ ] | Error recovery: add an auth review for admin |
| 4323 | [ ] | Error recovery: add a token rotation plan |
| 4324 | [ ] | Error recovery: add a secrets-scanning step |
| 4325 | [ ] | Error recovery: add a dependency-audit step |
| 4326 | [ ] | Error recovery: add a license-scan step |
| 4327 | [ ] | Error recovery: add a privacy-policy template |
| 4328 | [ ] | Error recovery: add a cookie/consent flow |
| 4329 | [ ] | Error recovery: add a data-retention policy |
| 4330 | [ ] | Error recovery: add a deletion flow |
| 4331 | [ ] | Error recovery: add an export-your-data flow |
| 4332 | [ ] | Error recovery: add a takedown workflow |
| 4333 | [ ] | Error recovery: add a moderation queue |
| 4334 | [ ] | Error recovery: add a reputation score |
| 4335 | [ ] | Error recovery: add a trust badge logic |
| 4336 | [ ] | Error recovery: add a provenance timeline |
| 4337 | [ ] | Error recovery: add a source-linking rule |
| 4338 | [ ] | Error recovery: add a model-card template |
| 4339 | [ ] | Error recovery: add a license-citation helper |
| 4340 | [ ] | Error recovery: add a download-count privacy note |
| 4341 | [ ] | Error recovery: add a waitlist or invite rule |
| 4342 | [ ] | Error recovery: add a beta-feedback channel |
| 4343 | [ ] | Error recovery: add a changelog |
| 4344 | [ ] | Error recovery: add a roadmap |
| 4345 | [ ] | Error recovery: add a docs index |
| 4346 | [ ] | Error recovery: add a troubleshooting guide |
| 4347 | [ ] | Error recovery: add a status page |
| 4348 | [ ] | Error recovery: add a support contact |
| 4349 | [ ] | Error recovery: add a bug-report template |
| 4350 | [ ] | Error recovery: add a feature-request template |
| 4351 | [ ] | Error recovery: add a localization pass |
| 4352 | [ ] | Error recovery: add a right-to-left layout check |
| 4353 | [ ] | Error recovery: add a mobile-first layout |
| 4354 | [ ] | Error recovery: add a tablet layout check |
| 4355 | [ ] | Error recovery: add a low-end device test |
| 4356 | [ ] | Error recovery: add a slow-3G test |
| 4357 | [ ] | Error recovery: add a no-JS fallback |
| 4358 | [ ] | Error recovery: add a reduced-feature mode |
| 4359 | [ ] | Error recovery: add a print/download view |
| 4360 | [ ] | Error recovery: add a dark/light toggle |
| 4361 | [ ] | Error recovery: add a canonical palette audit |
| 4362 | [ ] | Error recovery: add a spacing-scale audit |
| 4363 | [ ] | Error recovery: add a type-scale audit |
| 4364 | [ ] | Error recovery: add a contrast audit |
| 4365 | [ ] | Error recovery: add an icon audit |
| 4366 | [ ] | Error recovery: add a focus-order audit |
| 4367 | [ ] | Error recovery: add a zoom-200% check |
| 4368 | [ ] | Error recovery: add a reduced-motion audit |
| 4369 | [ ] | Error recovery: add a performance budget |
| 4370 | [ ] | Error recovery: add a bundle-size budget |
| 4371 | [ ] | Error recovery: add a caching budget |
| 4372 | [ ] | Error recovery: add a lighthouse gate |
| 4373 | [ ] | Error recovery: add a playwright smoke test |
| 4374 | [ ] | Error recovery: add a visual-regression gate |
| 4375 | [ ] | Error recovery: add a design-token test |
| 4376 | [ ] | Error recovery: add a copy-review pass |
| 4377 | [ ] | Error recovery: add a tone-of-voice review |
| 4378 | [ ] | Error recovery: add a legal-review checklist |
| 4379 | [ ] | Error recovery: add a privacy-review checklist |
| 4380 | [ ] | Error recovery: add a security-review checklist |
| 4381 | [ ] | Error recovery: add an accessibility review |
| 4382 | [ ] | Error recovery: add a user-testing plan |
| 4383 | [ ] | Error recovery: add a usability test script |
| 4384 | [ ] | Error recovery: add a feedback loop |
| 4385 | [ ] | Onboarding: add a v1/v2/hybrid metadata selector |
| 4386 | [ ] | Onboarding: add a Merkle root display |
| 4387 | [ ] | Onboarding: add a per-file hash verification |
| 4388 | [ ] | Onboarding: add a cross-torrent dedup check |
| 4389 | [ ] | Onboarding: add a DHT peer-source label |
| 4390 | [ ] | Onboarding: add a tracker health indicator |
| 4391 | [ ] | Onboarding: add a peer-source breakdown (tracker/DHT/LSD) |
| 4392 | [ ] | Onboarding: add a swarm availability score |
| 4393 | [ ] | Onboarding: add an estimated completion time |
| 4394 | [ ] | Onboarding: add a resume-point display |
| 4395 | [ ] | Onboarding: add a partial-file cleanup notice |
| 4396 | [ ] | Onboarding: add a disk-space preflight |
| 4397 | [ ] | Onboarding: add a scheduler priority explainer |
| 4398 | [ ] | Onboarding: add a seeding-ratio goal |
| 4399 | [ ] | Onboarding: add a stop/start-all control |
| 4400 | [ ] | Onboarding: add a session health check |
| 4401 | [ ] | Onboarding: add a reconnect-after-restart flow |
| 4402 | [ ] | Onboarding: add a magnet link import |
| 4403 | [ ] | Onboarding: add a web-seed fallback |
| 4404 | [ ] | Onboarding: add a torrent-file drag/drop |
| 4405 | [ ] | Onboarding: add a infohash paste field |
| 4406 | [ ] | Onboarding: add a torrent-size estimate |
| 4407 | [ ] | Onboarding: add a piece-size explanation |
| 4408 | [ ] | Onboarding: add a block-level corruption report |
| 4409 | [ ] | Onboarding: add a bad-peer identification |
| 4410 | [ ] | Onboarding: add a rate-limit explainer |
| 4411 | [ ] | Onboarding: add a uTP vs TCP toggle |
| 4412 | [ ] | Onboarding: add an encryption-mode explainer |
| 4413 | [ ] | Onboarding: add a privacy notice for IP exposure |
| 4414 | [ ] | Onboarding: add a NAT/port-mapping status |
| 4415 | [ ] | Onboarding: add a DDoS/abuse report path |
| 4416 | [ ] | Onboarding: add a rate limit per IP |
| 4417 | [ ] | Onboarding: add a logging redaction policy |
| 4418 | [ ] | Onboarding: add a swarm status tooltip |
| 4419 | [ ] | Onboarding: add a loading skeleton for swarm data |
| 4420 | [ ] | Onboarding: add an empty state for no peers |
| 4421 | [ ] | Onboarding: add a partial-failure summary |
| 4422 | [ ] | Onboarding: add a retry with backoff |
| 4423 | [ ] | Onboarding: add a cache-busting refresh |
| 4424 | [ ] | Onboarding: add a last-updated timestamp |
| 4425 | [ ] | Onboarding: add a source-to-record provenance link |
| 4426 | [ ] | Onboarding: add a license summary block |
| 4427 | [ ] | Onboarding: add a source-quality score |
| 4428 | [ ] | Onboarding: add a duplicate-upload notice |
| 4429 | [ ] | Onboarding: add a quota and size preflight |
| 4430 | [ ] | Onboarding: add a progress label with units |
| 4431 | [ ] | Onboarding: add a cancel-with-confirmation |
| 4432 | [ ] | Onboarding: add a draft autosave |
| 4433 | [ ] | Onboarding: add a keyboard shortcut for start/stop |
| 4434 | [ ] | Onboarding: add a focus-visible state for controls |
| 4435 | [ ] | Onboarding: add a screen-reader announcement for status changes |
| 4436 | [ ] | Onboarding: add a reduced-motion variant |
| 4437 | [ ] | Onboarding: add a high-contrast mode |
| 4438 | [ ] | Onboarding: add a text-size selector |
| 4439 | [ ] | Onboarding: add a print stylesheet |
| 4440 | [ ] | Onboarding: add a shareable swarm view |
| 4441 | [ ] | Onboarding: add an embed widget |
| 4442 | [ ] | Onboarding: add a JSON status endpoint |
| 4443 | [ ] | Onboarding: add a webhook on state change |
| 4444 | [ ] | Onboarding: add a CLI for channel control |
| 4445 | [ ] | Onboarding: add a systemd unit |
| 4446 | [ ] | Onboarding: add a healthcheck endpoint |
| 4447 | [ ] | Onboarding: add a backup/restore for session metadata |
| 4448 | [ ] | Onboarding: add a dependency pin and lockfile |
| 4449 | [ ] | Onboarding: add a CI test for metadata roundtrip |
| 4450 | [ ] | Onboarding: add a fuzz test for torrent parsers |
| 4451 | [ ] | Onboarding: add a stress test for many peers |
| 4452 | [ ] | Onboarding: add a load test for large files |
| 4453 | [ ] | Onboarding: add a benchmark harness |
| 4454 | [ ] | Onboarding: add a cost model for bandwidth |
| 4455 | [ ] | Onboarding: add a caching policy for torrent metadata |
| 4456 | [ ] | Onboarding: add a CDN-friendly static path |
| 4457 | [ ] | Onboarding: add a rate limit for API writes |
| 4458 | [ ] | Onboarding: add a CSRF review |
| 4459 | [ ] | Onboarding: add an auth review for admin |
| 4460 | [ ] | Onboarding: add a token rotation plan |
| 4461 | [ ] | Onboarding: add a secrets-scanning step |
| 4462 | [ ] | Onboarding: add a dependency-audit step |
| 4463 | [ ] | Onboarding: add a license-scan step |
| 4464 | [ ] | Onboarding: add a privacy-policy template |
| 4465 | [ ] | Onboarding: add a cookie/consent flow |
| 4466 | [ ] | Onboarding: add a data-retention policy |
| 4467 | [ ] | Onboarding: add a deletion flow |
| 4468 | [ ] | Onboarding: add an export-your-data flow |
| 4469 | [ ] | Onboarding: add a takedown workflow |
| 4470 | [ ] | Onboarding: add a moderation queue |
| 4471 | [ ] | Onboarding: add a reputation score |
| 4472 | [ ] | Onboarding: add a trust badge logic |
| 4473 | [ ] | Onboarding: add a provenance timeline |
| 4474 | [ ] | Onboarding: add a source-linking rule |
| 4475 | [ ] | Onboarding: add a model-card template |
| 4476 | [ ] | Onboarding: add a license-citation helper |
| 4477 | [ ] | Onboarding: add a download-count privacy note |
| 4478 | [ ] | Onboarding: add a waitlist or invite rule |
| 4479 | [ ] | Onboarding: add a beta-feedback channel |
| 4480 | [ ] | Onboarding: add a changelog |
| 4481 | [ ] | Onboarding: add a roadmap |
| 4482 | [ ] | Onboarding: add a docs index |
| 4483 | [ ] | Onboarding: add a troubleshooting guide |
| 4484 | [ ] | Onboarding: add a status page |
| 4485 | [ ] | Onboarding: add a support contact |
| 4486 | [ ] | Onboarding: add a bug-report template |
| 4487 | [ ] | Onboarding: add a feature-request template |
| 4488 | [ ] | Onboarding: add a localization pass |
| 4489 | [ ] | Onboarding: add a right-to-left layout check |
| 4490 | [ ] | Onboarding: add a mobile-first layout |
| 4491 | [ ] | Onboarding: add a tablet layout check |
| 4492 | [ ] | Onboarding: add a low-end device test |
| 4493 | [ ] | Onboarding: add a slow-3G test |
| 4494 | [ ] | Onboarding: add a no-JS fallback |
| 4495 | [ ] | Onboarding: add a reduced-feature mode |
| 4496 | [ ] | Onboarding: add a print/download view |
| 4497 | [ ] | Onboarding: add a dark/light toggle |
| 4498 | [ ] | Onboarding: add a canonical palette audit |
| 4499 | [ ] | Onboarding: add a spacing-scale audit |
| 4500 | [ ] | Onboarding: add a type-scale audit |
| 4501 | [ ] | Onboarding: add a contrast audit |
| 4502 | [ ] | Onboarding: add an icon audit |
| 4503 | [ ] | Onboarding: add a focus-order audit |
| 4504 | [ ] | Onboarding: add a zoom-200% check |
| 4505 | [ ] | Onboarding: add a reduced-motion audit |
| 4506 | [ ] | Onboarding: add a performance budget |
| 4507 | [ ] | Onboarding: add a bundle-size budget |
| 4508 | [ ] | Onboarding: add a caching budget |
| 4509 | [ ] | Onboarding: add a lighthouse gate |
| 4510 | [ ] | Onboarding: add a playwright smoke test |
| 4511 | [ ] | Onboarding: add a visual-regression gate |
| 4512 | [ ] | Onboarding: add a design-token test |
| 4513 | [ ] | Onboarding: add a copy-review pass |
| 4514 | [ ] | Onboarding: add a tone-of-voice review |
| 4515 | [ ] | Onboarding: add a legal-review checklist |
| 4516 | [ ] | Onboarding: add a privacy-review checklist |
| 4517 | [ ] | Onboarding: add a security-review checklist |
| 4518 | [ ] | Onboarding: add an accessibility review |
| 4519 | [ ] | Onboarding: add a user-testing plan |
| 4520 | [ ] | Onboarding: add a usability test script |
| 4521 | [ ] | Onboarding: add a feedback loop |
| 4522 | [ ] | Documentation: add a v1/v2/hybrid metadata selector |
| 4523 | [ ] | Documentation: add a Merkle root display |
| 4524 | [ ] | Documentation: add a per-file hash verification |
| 4525 | [ ] | Documentation: add a cross-torrent dedup check |
| 4526 | [ ] | Documentation: add a DHT peer-source label |
| 4527 | [ ] | Documentation: add a tracker health indicator |
| 4528 | [ ] | Documentation: add a peer-source breakdown (tracker/DHT/LSD) |
| 4529 | [ ] | Documentation: add a swarm availability score |
| 4530 | [ ] | Documentation: add an estimated completion time |
| 4531 | [ ] | Documentation: add a resume-point display |
| 4532 | [ ] | Documentation: add a partial-file cleanup notice |
| 4533 | [ ] | Documentation: add a disk-space preflight |
| 4534 | [ ] | Documentation: add a scheduler priority explainer |
| 4535 | [ ] | Documentation: add a seeding-ratio goal |
| 4536 | [ ] | Documentation: add a stop/start-all control |
| 4537 | [ ] | Documentation: add a session health check |
| 4538 | [ ] | Documentation: add a reconnect-after-restart flow |
| 4539 | [ ] | Documentation: add a magnet link import |
| 4540 | [ ] | Documentation: add a web-seed fallback |
| 4541 | [ ] | Documentation: add a torrent-file drag/drop |
| 4542 | [ ] | Documentation: add a infohash paste field |
| 4543 | [ ] | Documentation: add a torrent-size estimate |
| 4544 | [ ] | Documentation: add a piece-size explanation |
| 4545 | [ ] | Documentation: add a block-level corruption report |
| 4546 | [ ] | Documentation: add a bad-peer identification |
| 4547 | [ ] | Documentation: add a rate-limit explainer |
| 4548 | [ ] | Documentation: add a uTP vs TCP toggle |
| 4549 | [ ] | Documentation: add an encryption-mode explainer |
| 4550 | [ ] | Documentation: add a privacy notice for IP exposure |
| 4551 | [ ] | Documentation: add a NAT/port-mapping status |
| 4552 | [ ] | Documentation: add a DDoS/abuse report path |
| 4553 | [ ] | Documentation: add a rate limit per IP |
| 4554 | [ ] | Documentation: add a logging redaction policy |
| 4555 | [ ] | Documentation: add a swarm status tooltip |
| 4556 | [ ] | Documentation: add a loading skeleton for swarm data |
| 4557 | [ ] | Documentation: add an empty state for no peers |
| 4558 | [ ] | Documentation: add a partial-failure summary |
| 4559 | [ ] | Documentation: add a retry with backoff |
| 4560 | [ ] | Documentation: add a cache-busting refresh |
| 4561 | [ ] | Documentation: add a last-updated timestamp |
| 4562 | [ ] | Documentation: add a source-to-record provenance link |
| 4563 | [ ] | Documentation: add a license summary block |
| 4564 | [ ] | Documentation: add a source-quality score |
| 4565 | [ ] | Documentation: add a duplicate-upload notice |
| 4566 | [ ] | Documentation: add a quota and size preflight |
| 4567 | [ ] | Documentation: add a progress label with units |
| 4568 | [ ] | Documentation: add a cancel-with-confirmation |
| 4569 | [ ] | Documentation: add a draft autosave |
| 4570 | [ ] | Documentation: add a keyboard shortcut for start/stop |
| 4571 | [ ] | Documentation: add a focus-visible state for controls |
| 4572 | [ ] | Documentation: add a screen-reader announcement for status changes |
| 4573 | [ ] | Documentation: add a reduced-motion variant |
| 4574 | [ ] | Documentation: add a high-contrast mode |
| 4575 | [ ] | Documentation: add a text-size selector |
| 4576 | [ ] | Documentation: add a print stylesheet |
| 4577 | [ ] | Documentation: add a shareable swarm view |
| 4578 | [ ] | Documentation: add an embed widget |
| 4579 | [ ] | Documentation: add a JSON status endpoint |
| 4580 | [ ] | Documentation: add a webhook on state change |
| 4581 | [ ] | Documentation: add a CLI for channel control |
| 4582 | [ ] | Documentation: add a systemd unit |
| 4583 | [ ] | Documentation: add a healthcheck endpoint |
| 4584 | [ ] | Documentation: add a backup/restore for session metadata |
| 4585 | [ ] | Documentation: add a dependency pin and lockfile |
| 4586 | [ ] | Documentation: add a CI test for metadata roundtrip |
| 4587 | [ ] | Documentation: add a fuzz test for torrent parsers |
| 4588 | [ ] | Documentation: add a stress test for many peers |
| 4589 | [ ] | Documentation: add a load test for large files |
| 4590 | [ ] | Documentation: add a benchmark harness |
| 4591 | [ ] | Documentation: add a cost model for bandwidth |
| 4592 | [ ] | Documentation: add a caching policy for torrent metadata |
| 4593 | [ ] | Documentation: add a CDN-friendly static path |
| 4594 | [ ] | Documentation: add a rate limit for API writes |
| 4595 | [ ] | Documentation: add a CSRF review |
| 4596 | [ ] | Documentation: add an auth review for admin |
| 4597 | [ ] | Documentation: add a token rotation plan |
| 4598 | [ ] | Documentation: add a secrets-scanning step |
| 4599 | [ ] | Documentation: add a dependency-audit step |
| 4600 | [ ] | Documentation: add a license-scan step |
| 4601 | [ ] | Documentation: add a privacy-policy template |
| 4602 | [ ] | Documentation: add a cookie/consent flow |
| 4603 | [ ] | Documentation: add a data-retention policy |
| 4604 | [ ] | Documentation: add a deletion flow |
| 4605 | [ ] | Documentation: add an export-your-data flow |
| 4606 | [ ] | Documentation: add a takedown workflow |
| 4607 | [ ] | Documentation: add a moderation queue |
| 4608 | [ ] | Documentation: add a reputation score |
| 4609 | [ ] | Documentation: add a trust badge logic |
| 4610 | [ ] | Documentation: add a provenance timeline |
| 4611 | [ ] | Documentation: add a source-linking rule |
| 4612 | [ ] | Documentation: add a model-card template |
| 4613 | [ ] | Documentation: add a license-citation helper |
| 4614 | [ ] | Documentation: add a download-count privacy note |
| 4615 | [ ] | Documentation: add a waitlist or invite rule |
| 4616 | [ ] | Documentation: add a beta-feedback channel |
| 4617 | [ ] | Documentation: add a changelog |
| 4618 | [ ] | Documentation: add a roadmap |
| 4619 | [ ] | Documentation: add a docs index |
| 4620 | [ ] | Documentation: add a troubleshooting guide |
| 4621 | [ ] | Documentation: add a status page |
| 4622 | [ ] | Documentation: add a support contact |
| 4623 | [ ] | Documentation: add a bug-report template |
| 4624 | [ ] | Documentation: add a feature-request template |
| 4625 | [ ] | Documentation: add a localization pass |
| 4626 | [ ] | Documentation: add a right-to-left layout check |
| 4627 | [ ] | Documentation: add a mobile-first layout |
| 4628 | [ ] | Documentation: add a tablet layout check |
| 4629 | [ ] | Documentation: add a low-end device test |
| 4630 | [ ] | Documentation: add a slow-3G test |
| 4631 | [ ] | Documentation: add a no-JS fallback |
| 4632 | [ ] | Documentation: add a reduced-feature mode |
| 4633 | [ ] | Documentation: add a print/download view |
| 4634 | [ ] | Documentation: add a dark/light toggle |
| 4635 | [ ] | Documentation: add a canonical palette audit |
| 4636 | [ ] | Documentation: add a spacing-scale audit |
| 4637 | [ ] | Documentation: add a type-scale audit |
| 4638 | [ ] | Documentation: add a contrast audit |
| 4639 | [ ] | Documentation: add an icon audit |
| 4640 | [ ] | Documentation: add a focus-order audit |
| 4641 | [ ] | Documentation: add a zoom-200% check |
| 4642 | [ ] | Documentation: add a reduced-motion audit |
| 4643 | [ ] | Documentation: add a performance budget |
| 4644 | [ ] | Documentation: add a bundle-size budget |
| 4645 | [ ] | Documentation: add a caching budget |
| 4646 | [ ] | Documentation: add a lighthouse gate |
| 4647 | [ ] | Documentation: add a playwright smoke test |
| 4648 | [ ] | Documentation: add a visual-regression gate |
| 4649 | [ ] | Documentation: add a design-token test |
| 4650 | [ ] | Documentation: add a copy-review pass |
| 4651 | [ ] | Documentation: add a tone-of-voice review |
| 4652 | [ ] | Documentation: add a legal-review checklist |
| 4653 | [ ] | Documentation: add a privacy-review checklist |
| 4654 | [ ] | Documentation: add a security-review checklist |
| 4655 | [ ] | Documentation: add an accessibility review |
| 4656 | [ ] | Documentation: add a user-testing plan |
| 4657 | [ ] | Documentation: add a usability test script |
| 4658 | [ ] | Documentation: add a feedback loop |
| 4659 | [ ] | API and developer experience: add a v1/v2/hybrid metadata selector |
| 4660 | [ ] | API and developer experience: add a Merkle root display |
| 4661 | [ ] | API and developer experience: add a per-file hash verification |
| 4662 | [ ] | API and developer experience: add a cross-torrent dedup check |
| 4663 | [ ] | API and developer experience: add a DHT peer-source label |
| 4664 | [ ] | API and developer experience: add a tracker health indicator |
| 4665 | [ ] | API and developer experience: add a peer-source breakdown (tracker/DHT/LSD) |
| 4666 | [ ] | API and developer experience: add a swarm availability score |
| 4667 | [ ] | API and developer experience: add an estimated completion time |
| 4668 | [ ] | API and developer experience: add a resume-point display |
| 4669 | [ ] | API and developer experience: add a partial-file cleanup notice |
| 4670 | [ ] | API and developer experience: add a disk-space preflight |
| 4671 | [ ] | API and developer experience: add a scheduler priority explainer |
| 4672 | [ ] | API and developer experience: add a seeding-ratio goal |
| 4673 | [ ] | API and developer experience: add a stop/start-all control |
| 4674 | [ ] | API and developer experience: add a session health check |
| 4675 | [ ] | API and developer experience: add a reconnect-after-restart flow |
| 4676 | [ ] | API and developer experience: add a magnet link import |
| 4677 | [ ] | API and developer experience: add a web-seed fallback |
| 4678 | [ ] | API and developer experience: add a torrent-file drag/drop |
| 4679 | [ ] | API and developer experience: add a infohash paste field |
| 4680 | [ ] | API and developer experience: add a torrent-size estimate |
| 4681 | [ ] | API and developer experience: add a piece-size explanation |
| 4682 | [ ] | API and developer experience: add a block-level corruption report |
| 4683 | [ ] | API and developer experience: add a bad-peer identification |
| 4684 | [ ] | API and developer experience: add a rate-limit explainer |
| 4685 | [ ] | API and developer experience: add a uTP vs TCP toggle |
| 4686 | [ ] | API and developer experience: add an encryption-mode explainer |
| 4687 | [ ] | API and developer experience: add a privacy notice for IP exposure |
| 4688 | [ ] | API and developer experience: add a NAT/port-mapping status |
| 4689 | [ ] | API and developer experience: add a DDoS/abuse report path |
| 4690 | [ ] | API and developer experience: add a rate limit per IP |
| 4691 | [ ] | API and developer experience: add a logging redaction policy |
| 4692 | [ ] | API and developer experience: add a swarm status tooltip |
| 4693 | [ ] | API and developer experience: add a loading skeleton for swarm data |
| 4694 | [ ] | API and developer experience: add an empty state for no peers |
| 4695 | [ ] | API and developer experience: add a partial-failure summary |
| 4696 | [ ] | API and developer experience: add a retry with backoff |
| 4697 | [ ] | API and developer experience: add a cache-busting refresh |
| 4698 | [ ] | API and developer experience: add a last-updated timestamp |
| 4699 | [ ] | API and developer experience: add a source-to-record provenance link |
| 4700 | [ ] | API and developer experience: add a license summary block |
| 4701 | [ ] | API and developer experience: add a source-quality score |
| 4702 | [ ] | API and developer experience: add a duplicate-upload notice |
| 4703 | [ ] | API and developer experience: add a quota and size preflight |
| 4704 | [ ] | API and developer experience: add a progress label with units |
| 4705 | [ ] | API and developer experience: add a cancel-with-confirmation |
| 4706 | [ ] | API and developer experience: add a draft autosave |
| 4707 | [ ] | API and developer experience: add a keyboard shortcut for start/stop |
| 4708 | [ ] | API and developer experience: add a focus-visible state for controls |
| 4709 | [ ] | API and developer experience: add a screen-reader announcement for status changes |
| 4710 | [ ] | API and developer experience: add a reduced-motion variant |
| 4711 | [ ] | API and developer experience: add a high-contrast mode |
| 4712 | [ ] | API and developer experience: add a text-size selector |
| 4713 | [ ] | API and developer experience: add a print stylesheet |
| 4714 | [ ] | API and developer experience: add a shareable swarm view |
| 4715 | [ ] | API and developer experience: add an embed widget |
| 4716 | [ ] | API and developer experience: add a JSON status endpoint |
| 4717 | [ ] | API and developer experience: add a webhook on state change |
| 4718 | [ ] | API and developer experience: add a CLI for channel control |
| 4719 | [ ] | API and developer experience: add a systemd unit |
| 4720 | [ ] | API and developer experience: add a healthcheck endpoint |
| 4721 | [ ] | API and developer experience: add a backup/restore for session metadata |
| 4722 | [ ] | API and developer experience: add a dependency pin and lockfile |
| 4723 | [ ] | API and developer experience: add a CI test for metadata roundtrip |
| 4724 | [ ] | API and developer experience: add a fuzz test for torrent parsers |
| 4725 | [ ] | API and developer experience: add a stress test for many peers |
| 4726 | [ ] | API and developer experience: add a load test for large files |
| 4727 | [ ] | API and developer experience: add a benchmark harness |
| 4728 | [ ] | API and developer experience: add a cost model for bandwidth |
| 4729 | [ ] | API and developer experience: add a caching policy for torrent metadata |
| 4730 | [ ] | API and developer experience: add a CDN-friendly static path |
| 4731 | [ ] | API and developer experience: add a rate limit for API writes |
| 4732 | [ ] | API and developer experience: add a CSRF review |
| 4733 | [ ] | API and developer experience: add an auth review for admin |
| 4734 | [ ] | API and developer experience: add a token rotation plan |
| 4735 | [ ] | API and developer experience: add a secrets-scanning step |
| 4736 | [ ] | API and developer experience: add a dependency-audit step |
| 4737 | [ ] | API and developer experience: add a license-scan step |
| 4738 | [ ] | API and developer experience: add a privacy-policy template |
| 4739 | [ ] | API and developer experience: add a cookie/consent flow |
| 4740 | [ ] | API and developer experience: add a data-retention policy |
| 4741 | [ ] | API and developer experience: add a deletion flow |
| 4742 | [ ] | API and developer experience: add an export-your-data flow |
| 4743 | [ ] | API and developer experience: add a takedown workflow |
| 4744 | [ ] | API and developer experience: add a moderation queue |
| 4745 | [ ] | API and developer experience: add a reputation score |
| 4746 | [ ] | API and developer experience: add a trust badge logic |
| 4747 | [ ] | API and developer experience: add a provenance timeline |
| 4748 | [ ] | API and developer experience: add a source-linking rule |
| 4749 | [ ] | API and developer experience: add a model-card template |
| 4750 | [ ] | API and developer experience: add a license-citation helper |
| 4751 | [ ] | API and developer experience: add a download-count privacy note |
| 4752 | [ ] | API and developer experience: add a waitlist or invite rule |
| 4753 | [ ] | API and developer experience: add a beta-feedback channel |
| 4754 | [ ] | API and developer experience: add a changelog |
| 4755 | [ ] | API and developer experience: add a roadmap |
| 4756 | [ ] | API and developer experience: add a docs index |
| 4757 | [ ] | API and developer experience: add a troubleshooting guide |
| 4758 | [ ] | API and developer experience: add a status page |
| 4759 | [ ] | API and developer experience: add a support contact |
| 4760 | [ ] | API and developer experience: add a bug-report template |
| 4761 | [ ] | API and developer experience: add a feature-request template |
| 4762 | [ ] | API and developer experience: add a localization pass |
| 4763 | [ ] | API and developer experience: add a right-to-left layout check |
| 4764 | [ ] | API and developer experience: add a mobile-first layout |
| 4765 | [ ] | API and developer experience: add a tablet layout check |
| 4766 | [ ] | API and developer experience: add a low-end device test |
| 4767 | [ ] | API and developer experience: add a slow-3G test |
| 4768 | [ ] | API and developer experience: add a no-JS fallback |
| 4769 | [ ] | API and developer experience: add a reduced-feature mode |
| 4770 | [ ] | API and developer experience: add a print/download view |
| 4771 | [ ] | API and developer experience: add a dark/light toggle |
| 4772 | [ ] | API and developer experience: add a canonical palette audit |
| 4773 | [ ] | API and developer experience: add a spacing-scale audit |
| 4774 | [ ] | API and developer experience: add a type-scale audit |
| 4775 | [ ] | API and developer experience: add a contrast audit |
| 4776 | [ ] | API and developer experience: add an icon audit |
| 4777 | [ ] | API and developer experience: add a focus-order audit |
| 4778 | [ ] | API and developer experience: add a zoom-200% check |
| 4779 | [ ] | API and developer experience: add a reduced-motion audit |
| 4780 | [ ] | API and developer experience: add a performance budget |
| 4781 | [ ] | API and developer experience: add a bundle-size budget |
| 4782 | [ ] | API and developer experience: add a caching budget |
| 4783 | [ ] | API and developer experience: add a lighthouse gate |
| 4784 | [ ] | API and developer experience: add a playwright smoke test |
| 4785 | [ ] | API and developer experience: add a visual-regression gate |
| 4786 | [ ] | API and developer experience: add a design-token test |
| 4787 | [ ] | API and developer experience: add a copy-review pass |
| 4788 | [ ] | API and developer experience: add a tone-of-voice review |
| 4789 | [ ] | API and developer experience: add a legal-review checklist |
| 4790 | [ ] | API and developer experience: add a privacy-review checklist |
| 4791 | [ ] | API and developer experience: add a security-review checklist |
| 4792 | [ ] | API and developer experience: add an accessibility review |
| 4793 | [ ] | API and developer experience: add a user-testing plan |
| 4794 | [ ] | API and developer experience: add a usability test script |
| 4795 | [ ] | API and developer experience: add a feedback loop |
| 4796 | [ ] | Operations and observability: add a v1/v2/hybrid metadata selector |
| 4797 | [ ] | Operations and observability: add a Merkle root display |
| 4798 | [ ] | Operations and observability: add a per-file hash verification |
| 4799 | [ ] | Operations and observability: add a cross-torrent dedup check |
| 4800 | [ ] | Operations and observability: add a DHT peer-source label |
| 4801 | [ ] | Operations and observability: add a tracker health indicator |
| 4802 | [ ] | Operations and observability: add a peer-source breakdown (tracker/DHT/LSD) |
| 4803 | [ ] | Operations and observability: add a swarm availability score |
| 4804 | [ ] | Operations and observability: add an estimated completion time |
| 4805 | [ ] | Operations and observability: add a resume-point display |
| 4806 | [ ] | Operations and observability: add a partial-file cleanup notice |
| 4807 | [ ] | Operations and observability: add a disk-space preflight |
| 4808 | [ ] | Operations and observability: add a scheduler priority explainer |
| 4809 | [ ] | Operations and observability: add a seeding-ratio goal |
| 4810 | [ ] | Operations and observability: add a stop/start-all control |
| 4811 | [ ] | Operations and observability: add a session health check |
| 4812 | [ ] | Operations and observability: add a reconnect-after-restart flow |
| 4813 | [ ] | Operations and observability: add a magnet link import |
| 4814 | [ ] | Operations and observability: add a web-seed fallback |
| 4815 | [ ] | Operations and observability: add a torrent-file drag/drop |
| 4816 | [ ] | Operations and observability: add a infohash paste field |
| 4817 | [ ] | Operations and observability: add a torrent-size estimate |
| 4818 | [ ] | Operations and observability: add a piece-size explanation |
| 4819 | [ ] | Operations and observability: add a block-level corruption report |
| 4820 | [ ] | Operations and observability: add a bad-peer identification |
| 4821 | [ ] | Operations and observability: add a rate-limit explainer |
| 4822 | [ ] | Operations and observability: add a uTP vs TCP toggle |
| 4823 | [ ] | Operations and observability: add an encryption-mode explainer |
| 4824 | [ ] | Operations and observability: add a privacy notice for IP exposure |
| 4825 | [ ] | Operations and observability: add a NAT/port-mapping status |
| 4826 | [ ] | Operations and observability: add a DDoS/abuse report path |
| 4827 | [ ] | Operations and observability: add a rate limit per IP |
| 4828 | [ ] | Operations and observability: add a logging redaction policy |
| 4829 | [ ] | Operations and observability: add a swarm status tooltip |
| 4830 | [ ] | Operations and observability: add a loading skeleton for swarm data |
| 4831 | [ ] | Operations and observability: add an empty state for no peers |
| 4832 | [ ] | Operations and observability: add a partial-failure summary |
| 4833 | [ ] | Operations and observability: add a retry with backoff |
| 4834 | [ ] | Operations and observability: add a cache-busting refresh |
| 4835 | [ ] | Operations and observability: add a last-updated timestamp |
| 4836 | [ ] | Operations and observability: add a source-to-record provenance link |
| 4837 | [ ] | Operations and observability: add a license summary block |
| 4838 | [ ] | Operations and observability: add a source-quality score |
| 4839 | [ ] | Operations and observability: add a duplicate-upload notice |
| 4840 | [ ] | Operations and observability: add a quota and size preflight |
| 4841 | [ ] | Operations and observability: add a progress label with units |
| 4842 | [ ] | Operations and observability: add a cancel-with-confirmation |
| 4843 | [ ] | Operations and observability: add a draft autosave |
| 4844 | [ ] | Operations and observability: add a keyboard shortcut for start/stop |
| 4845 | [ ] | Operations and observability: add a focus-visible state for controls |
| 4846 | [ ] | Operations and observability: add a screen-reader announcement for status changes |
| 4847 | [ ] | Operations and observability: add a reduced-motion variant |
| 4848 | [ ] | Operations and observability: add a high-contrast mode |
| 4849 | [ ] | Operations and observability: add a text-size selector |
| 4850 | [ ] | Operations and observability: add a print stylesheet |
| 4851 | [ ] | Operations and observability: add a shareable swarm view |
| 4852 | [ ] | Operations and observability: add an embed widget |
| 4853 | [ ] | Operations and observability: add a JSON status endpoint |
| 4854 | [ ] | Operations and observability: add a webhook on state change |
| 4855 | [ ] | Operations and observability: add a CLI for channel control |
| 4856 | [ ] | Operations and observability: add a systemd unit |
| 4857 | [ ] | Operations and observability: add a healthcheck endpoint |
| 4858 | [ ] | Operations and observability: add a backup/restore for session metadata |
| 4859 | [ ] | Operations and observability: add a dependency pin and lockfile |
| 4860 | [ ] | Operations and observability: add a CI test for metadata roundtrip |
| 4861 | [ ] | Operations and observability: add a fuzz test for torrent parsers |
| 4862 | [ ] | Operations and observability: add a stress test for many peers |
| 4863 | [ ] | Operations and observability: add a load test for large files |
| 4864 | [ ] | Operations and observability: add a benchmark harness |
| 4865 | [ ] | Operations and observability: add a cost model for bandwidth |
| 4866 | [ ] | Operations and observability: add a caching policy for torrent metadata |
| 4867 | [ ] | Operations and observability: add a CDN-friendly static path |
| 4868 | [ ] | Operations and observability: add a rate limit for API writes |
| 4869 | [ ] | Operations and observability: add a CSRF review |
| 4870 | [ ] | Operations and observability: add an auth review for admin |
| 4871 | [ ] | Operations and observability: add a token rotation plan |
| 4872 | [ ] | Operations and observability: add a secrets-scanning step |
| 4873 | [ ] | Operations and observability: add a dependency-audit step |
| 4874 | [ ] | Operations and observability: add a license-scan step |
| 4875 | [ ] | Operations and observability: add a privacy-policy template |
| 4876 | [ ] | Operations and observability: add a cookie/consent flow |
| 4877 | [ ] | Operations and observability: add a data-retention policy |
| 4878 | [ ] | Operations and observability: add a deletion flow |
| 4879 | [ ] | Operations and observability: add an export-your-data flow |
| 4880 | [ ] | Operations and observability: add a takedown workflow |
| 4881 | [ ] | Operations and observability: add a moderation queue |
| 4882 | [ ] | Operations and observability: add a reputation score |
| 4883 | [ ] | Operations and observability: add a trust badge logic |
| 4884 | [ ] | Operations and observability: add a provenance timeline |
| 4885 | [ ] | Operations and observability: add a source-linking rule |
| 4886 | [ ] | Operations and observability: add a model-card template |
| 4887 | [ ] | Operations and observability: add a license-citation helper |
| 4888 | [ ] | Operations and observability: add a download-count privacy note |
| 4889 | [ ] | Operations and observability: add a waitlist or invite rule |
| 4890 | [ ] | Operations and observability: add a beta-feedback channel |
| 4891 | [ ] | Operations and observability: add a changelog |
| 4892 | [ ] | Operations and observability: add a roadmap |
| 4893 | [ ] | Operations and observability: add a docs index |
| 4894 | [ ] | Operations and observability: add a troubleshooting guide |
| 4895 | [ ] | Operations and observability: add a status page |
| 4896 | [ ] | Operations and observability: add a support contact |
| 4897 | [ ] | Operations and observability: add a bug-report template |
| 4898 | [ ] | Operations and observability: add a feature-request template |
| 4899 | [ ] | Operations and observability: add a localization pass |
| 4900 | [ ] | Operations and observability: add a right-to-left layout check |
| 4901 | [ ] | Operations and observability: add a mobile-first layout |
| 4902 | [ ] | Operations and observability: add a tablet layout check |
| 4903 | [ ] | Operations and observability: add a low-end device test |
| 4904 | [ ] | Operations and observability: add a slow-3G test |
| 4905 | [ ] | Operations and observability: add a no-JS fallback |
| 4906 | [ ] | Operations and observability: add a reduced-feature mode |
| 4907 | [ ] | Operations and observability: add a print/download view |
| 4908 | [ ] | Operations and observability: add a dark/light toggle |
| 4909 | [ ] | Operations and observability: add a canonical palette audit |
| 4910 | [ ] | Operations and observability: add a spacing-scale audit |
| 4911 | [ ] | Operations and observability: add a type-scale audit |
| 4912 | [ ] | Operations and observability: add a contrast audit |
| 4913 | [ ] | Operations and observability: add an icon audit |
| 4914 | [ ] | Operations and observability: add a focus-order audit |
| 4915 | [ ] | Operations and observability: add a zoom-200% check |
| 4916 | [ ] | Operations and observability: add a reduced-motion audit |
| 4917 | [ ] | Operations and observability: add a performance budget |
| 4918 | [ ] | Operations and observability: add a bundle-size budget |
| 4919 | [ ] | Operations and observability: add a caching budget |
| 4920 | [ ] | Operations and observability: add a lighthouse gate |
| 4921 | [ ] | Operations and observability: add a playwright smoke test |
| 4922 | [ ] | Operations and observability: add a visual-regression gate |
| 4923 | [ ] | Operations and observability: add a design-token test |
| 4924 | [ ] | Operations and observability: add a copy-review pass |
| 4925 | [ ] | Operations and observability: add a tone-of-voice review |
| 4926 | [ ] | Operations and observability: add a legal-review checklist |
| 4927 | [ ] | Operations and observability: add a privacy-review checklist |
| 4928 | [ ] | Operations and observability: add a security-review checklist |
| 4929 | [ ] | Operations and observability: add an accessibility review |
| 4930 | [ ] | Operations and observability: add a user-testing plan |
| 4931 | [ ] | Operations and observability: add a usability test script |
| 4932 | [ ] | Operations and observability: add a feedback loop |
| 4933 | [ ] | Cost and resource use: add a v1/v2/hybrid metadata selector |
| 4934 | [ ] | Cost and resource use: add a Merkle root display |
| 4935 | [ ] | Cost and resource use: add a per-file hash verification |
| 4936 | [ ] | Cost and resource use: add a cross-torrent dedup check |
| 4937 | [ ] | Cost and resource use: add a DHT peer-source label |
| 4938 | [ ] | Cost and resource use: add a tracker health indicator |
| 4939 | [ ] | Cost and resource use: add a peer-source breakdown (tracker/DHT/LSD) |
| 4940 | [ ] | Cost and resource use: add a swarm availability score |
| 4941 | [ ] | Cost and resource use: add an estimated completion time |
| 4942 | [ ] | Cost and resource use: add a resume-point display |
| 4943 | [ ] | Cost and resource use: add a partial-file cleanup notice |
| 4944 | [ ] | Cost and resource use: add a disk-space preflight |
| 4945 | [ ] | Cost and resource use: add a scheduler priority explainer |
| 4946 | [ ] | Cost and resource use: add a seeding-ratio goal |
| 4947 | [ ] | Cost and resource use: add a stop/start-all control |
| 4948 | [ ] | Cost and resource use: add a session health check |
| 4949 | [ ] | Cost and resource use: add a reconnect-after-restart flow |
| 4950 | [ ] | Cost and resource use: add a magnet link import |
| 4951 | [ ] | Cost and resource use: add a web-seed fallback |
| 4952 | [ ] | Cost and resource use: add a torrent-file drag/drop |
| 4953 | [ ] | Cost and resource use: add a infohash paste field |
| 4954 | [ ] | Cost and resource use: add a torrent-size estimate |
| 4955 | [ ] | Cost and resource use: add a piece-size explanation |
| 4956 | [ ] | Cost and resource use: add a block-level corruption report |
| 4957 | [ ] | Cost and resource use: add a bad-peer identification |
| 4958 | [ ] | Cost and resource use: add a rate-limit explainer |
| 4959 | [ ] | Cost and resource use: add a uTP vs TCP toggle |
| 4960 | [ ] | Cost and resource use: add an encryption-mode explainer |
| 4961 | [ ] | Cost and resource use: add a privacy notice for IP exposure |
| 4962 | [ ] | Cost and resource use: add a NAT/port-mapping status |
| 4963 | [ ] | Cost and resource use: add a DDoS/abuse report path |
| 4964 | [ ] | Cost and resource use: add a rate limit per IP |
| 4965 | [ ] | Cost and resource use: add a logging redaction policy |
| 4966 | [ ] | Cost and resource use: add a swarm status tooltip |
| 4967 | [ ] | Cost and resource use: add a loading skeleton for swarm data |
| 4968 | [ ] | Cost and resource use: add an empty state for no peers |
| 4969 | [ ] | Cost and resource use: add a partial-failure summary |
| 4970 | [ ] | Cost and resource use: add a retry with backoff |
| 4971 | [ ] | Cost and resource use: add a cache-busting refresh |
| 4972 | [ ] | Cost and resource use: add a last-updated timestamp |
| 4973 | [ ] | Cost and resource use: add a source-to-record provenance link |
| 4974 | [ ] | Cost and resource use: add a license summary block |
| 4975 | [ ] | Cost and resource use: add a source-quality score |
| 4976 | [ ] | Cost and resource use: add a duplicate-upload notice |
| 4977 | [ ] | Cost and resource use: add a quota and size preflight |
| 4978 | [ ] | Cost and resource use: add a progress label with units |
| 4979 | [ ] | Cost and resource use: add a cancel-with-confirmation |
| 4980 | [ ] | Cost and resource use: add a draft autosave |
| 4981 | [ ] | Cost and resource use: add a keyboard shortcut for start/stop |
| 4982 | [ ] | Cost and resource use: add a focus-visible state for controls |
| 4983 | [ ] | Cost and resource use: add a screen-reader announcement for status changes |
| 4984 | [ ] | Cost and resource use: add a reduced-motion variant |
| 4985 | [ ] | Cost and resource use: add a high-contrast mode |
| 4986 | [ ] | Cost and resource use: add a text-size selector |
| 4987 | [ ] | Cost and resource use: add a print stylesheet |
| 4988 | [ ] | Cost and resource use: add a shareable swarm view |
| 4989 | [ ] | Cost and resource use: add an embed widget |
| 4990 | [ ] | Cost and resource use: add a JSON status endpoint |
| 4991 | [ ] | Cost and resource use: add a webhook on state change |
| 4992 | [ ] | Cost and resource use: add a CLI for channel control |
| 4993 | [ ] | Cost and resource use: add a systemd unit |
| 4994 | [ ] | Cost and resource use: add a healthcheck endpoint |
| 4995 | [ ] | Cost and resource use: add a backup/restore for session metadata |
| 4996 | [ ] | Cost and resource use: add a dependency pin and lockfile |
| 4997 | [ ] | Cost and resource use: add a CI test for metadata roundtrip |
| 4998 | [ ] | Cost and resource use: add a fuzz test for torrent parsers |
| 4999 | [ ] | Cost and resource use: add a stress test for many peers |
| 5000 | [ ] | Cost and resource use: add a load test for large files |
