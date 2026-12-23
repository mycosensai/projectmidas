# Project Midas — 1,000 UI/UX/functionality improvements

Source: review of file-hosting/download pages (MediaFire, MEGA, export/download flows, large-model download patterns).

Status key: `[x]` present in the current build · `[ ]` planned. The table below is a backlog, not a shipping log.

## Already implemented in this build (not counted as 1,000)

- [x] Gold-on-black obsidian palette consolidated as canonical tokens across every surface.
- [x] Descending gold glitter canvas behind content, respects prefers-reduced-motion, pauses when hidden.
- [x] Catalog skeletons, empty states, debounced search, format/license/status filters, URL state, load-more.
- [x] Copy controls for SHA-256 and info hashes; dedupe notice with the existing record.
- [x] Upload progress bar with percentage and cancel; allowed-format and size guidance near the picker.
- [x] Admin token prompt when MIDAS_ADMIN_TOKEN is set; 401 handling with reconnect.
- [x] Custom designed 404 page; robots.txt disallowing /api/ and /admin.html.
- [x] Security headers (nosniff, frame deny, referrer policy, permissions policy, COOP) on every response.
- [x] SHA-256 dedupe, magic-byte validation, per-IP quota, atomic writes with .bak, 415/413/429/507 responses.

Implemented outside the table: 9. Table rows marked [x]: 0. Planned: 1000.

| # | Status | Improvement |
|---|---|---|
| 1 | [ ] | Catalog browsing: add a skeleton loading state |
| 2 | [ ] | Catalog browsing: add an empty state with a next action |
| 3 | [ ] | Catalog browsing: add a keyboard shortcut |
| 4 | [ ] | Catalog browsing: add a tooltip that explains the action |
| 5 | [ ] | Catalog browsing: add a filter chip |
| 6 | [ ] | Catalog browsing: add a secondary sort control |
| 7 | [ ] | Catalog browsing: add paginated loading |
| 8 | [ ] | Catalog browsing: add a copy-to-clipboard control |
| 9 | [ ] | Catalog browsing: add a shareable link |
| 10 | [ ] | Catalog browsing: check contrast for every state |
| 11 | [ ] | Catalog browsing: add a visible focus ring |
| 12 | [ ] | Catalog browsing: add an accessible name to the icon |
| 13 | [ ] | Catalog browsing: add a skeleton matching the final dimensions |
| 14 | [ ] | Catalog browsing: add a retry action that keeps user input |
| 15 | [ ] | Catalog browsing: add a cancel action |
| 16 | [ ] | Catalog browsing: add an estimated time remaining |
| 17 | [ ] | Catalog browsing: format bytes with units and precision |
| 18 | [ ] | Catalog browsing: add resume only if the transport supports it |
| 19 | [ ] | Catalog browsing: show a duplicate notice with the existing record |
| 20 | [ ] | Catalog browsing: explain quota limits before the request |
| 21 | [ ] | Catalog browsing: show allowed formats and the size cap near the picker |
| 22 | [ ] | Catalog browsing: prompt for an admin token when required |
| 23 | [ ] | Catalog browsing: write an audit event for the change |
| 24 | [ ] | Catalog browsing: keep a backup before overwriting state |
| 25 | [ ] | Catalog browsing: return 429 with a retry hint |
| 26 | [ ] | Catalog browsing: add a restrictive CSP and framing headers |
| 27 | [ ] | Catalog browsing: add an offline or cached fallback |
| 28 | [ ] | Catalog browsing: add print styles for dossiers |
| 29 | [ ] | Catalog browsing: support a light theme alongside obsidian |
| 30 | [ ] | Catalog browsing: honor prefers-reduced-motion |
| 31 | [ ] | Catalog browsing: lazy-load below-the-fold media |
| 32 | [ ] | Catalog browsing: prefetch likely next pages |
| 33 | [ ] | Catalog browsing: add an error boundary with a recovery path |
| 34 | [ ] | Catalog browsing: ask for consent before analytics |
| 35 | [ ] | Catalog browsing: show a cookie or privacy notice |
| 36 | [ ] | Catalog browsing: add a report or takedown control |
| 37 | [ ] | Catalog browsing: add a moderation review queue |
| 38 | [ ] | Catalog browsing: document the licensing and takedown path |
| 39 | [ ] | Catalog browsing: show a version or build stamp |
| 40 | [ ] | Catalog browsing: add gold glitter descending sparkles in the background behind content |
| 41 | [ ] | Catalog browsing: keep the gold-on-black obsidian palette canonical across every surface |
| 42 | [ ] | Upload flow: add a skeleton loading state |
| 43 | [ ] | Upload flow: add an empty state with a next action |
| 44 | [ ] | Upload flow: add a keyboard shortcut |
| 45 | [ ] | Upload flow: add a tooltip that explains the action |
| 46 | [ ] | Upload flow: add a filter chip |
| 47 | [ ] | Upload flow: add a secondary sort control |
| 48 | [ ] | Upload flow: add paginated loading |
| 49 | [ ] | Upload flow: add a copy-to-clipboard control |
| 50 | [ ] | Upload flow: add a shareable link |
| 51 | [ ] | Upload flow: check contrast for every state |
| 52 | [ ] | Upload flow: add a visible focus ring |
| 53 | [ ] | Upload flow: add an accessible name to the icon |
| 54 | [ ] | Upload flow: add a skeleton matching the final dimensions |
| 55 | [ ] | Upload flow: add a retry action that keeps user input |
| 56 | [ ] | Upload flow: add a cancel action |
| 57 | [ ] | Upload flow: add an estimated time remaining |
| 58 | [ ] | Upload flow: format bytes with units and precision |
| 59 | [ ] | Upload flow: add resume only if the transport supports it |
| 60 | [ ] | Upload flow: show a duplicate notice with the existing record |
| 61 | [ ] | Upload flow: explain quota limits before the request |
| 62 | [ ] | Upload flow: show allowed formats and the size cap near the picker |
| 63 | [ ] | Upload flow: prompt for an admin token when required |
| 64 | [ ] | Upload flow: write an audit event for the change |
| 65 | [ ] | Upload flow: keep a backup before overwriting state |
| 66 | [ ] | Upload flow: return 429 with a retry hint |
| 67 | [ ] | Upload flow: add a restrictive CSP and framing headers |
| 68 | [ ] | Upload flow: add an offline or cached fallback |
| 69 | [ ] | Upload flow: add print styles for dossiers |
| 70 | [ ] | Upload flow: support a light theme alongside obsidian |
| 71 | [ ] | Upload flow: honor prefers-reduced-motion |
| 72 | [ ] | Upload flow: lazy-load below-the-fold media |
| 73 | [ ] | Upload flow: prefetch likely next pages |
| 74 | [ ] | Upload flow: add an error boundary with a recovery path |
| 75 | [ ] | Upload flow: ask for consent before analytics |
| 76 | [ ] | Upload flow: show a cookie or privacy notice |
| 77 | [ ] | Upload flow: add a report or takedown control |
| 78 | [ ] | Upload flow: add a moderation review queue |
| 79 | [ ] | Upload flow: document the licensing and takedown path |
| 80 | [ ] | Upload flow: show a version or build stamp |
| 81 | [ ] | Upload flow: add gold glitter descending sparkles in the background behind content |
| 82 | [ ] | Upload flow: keep the gold-on-black obsidian palette canonical across every surface |
| 83 | [ ] | Download flow: add a skeleton loading state |
| 84 | [ ] | Download flow: add an empty state with a next action |
| 85 | [ ] | Download flow: add a keyboard shortcut |
| 86 | [ ] | Download flow: add a tooltip that explains the action |
| 87 | [ ] | Download flow: add a filter chip |
| 88 | [ ] | Download flow: add a secondary sort control |
| 89 | [ ] | Download flow: add paginated loading |
| 90 | [ ] | Download flow: add a copy-to-clipboard control |
| 91 | [ ] | Download flow: add a shareable link |
| 92 | [ ] | Download flow: check contrast for every state |
| 93 | [ ] | Download flow: add a visible focus ring |
| 94 | [ ] | Download flow: add an accessible name to the icon |
| 95 | [ ] | Download flow: add a skeleton matching the final dimensions |
| 96 | [ ] | Download flow: add a retry action that keeps user input |
| 97 | [ ] | Download flow: add a cancel action |
| 98 | [ ] | Download flow: add an estimated time remaining |
| 99 | [ ] | Download flow: format bytes with units and precision |
| 100 | [ ] | Download flow: add resume only if the transport supports it |
| 101 | [ ] | Download flow: show a duplicate notice with the existing record |
| 102 | [ ] | Download flow: explain quota limits before the request |
| 103 | [ ] | Download flow: show allowed formats and the size cap near the picker |
| 104 | [ ] | Download flow: prompt for an admin token when required |
| 105 | [ ] | Download flow: write an audit event for the change |
| 106 | [ ] | Download flow: keep a backup before overwriting state |
| 107 | [ ] | Download flow: return 429 with a retry hint |
| 108 | [ ] | Download flow: add a restrictive CSP and framing headers |
| 109 | [ ] | Download flow: add an offline or cached fallback |
| 110 | [ ] | Download flow: add print styles for dossiers |
| 111 | [ ] | Download flow: support a light theme alongside obsidian |
| 112 | [ ] | Download flow: honor prefers-reduced-motion |
| 113 | [ ] | Download flow: lazy-load below-the-fold media |
| 114 | [ ] | Download flow: prefetch likely next pages |
| 115 | [ ] | Download flow: add an error boundary with a recovery path |
| 116 | [ ] | Download flow: ask for consent before analytics |
| 117 | [ ] | Download flow: show a cookie or privacy notice |
| 118 | [ ] | Download flow: add a report or takedown control |
| 119 | [ ] | Download flow: add a moderation review queue |
| 120 | [ ] | Download flow: document the licensing and takedown path |
| 121 | [ ] | Download flow: show a version or build stamp |
| 122 | [ ] | Download flow: add gold glitter descending sparkles in the background behind content |
| 123 | [ ] | Download flow: keep the gold-on-black obsidian palette canonical across every surface |
| 124 | [ ] | Model dossiers: add a skeleton loading state |
| 125 | [ ] | Model dossiers: add an empty state with a next action |
| 126 | [ ] | Model dossiers: add a keyboard shortcut |
| 127 | [ ] | Model dossiers: add a tooltip that explains the action |
| 128 | [ ] | Model dossiers: add a filter chip |
| 129 | [ ] | Model dossiers: add a secondary sort control |
| 130 | [ ] | Model dossiers: add paginated loading |
| 131 | [ ] | Model dossiers: add a copy-to-clipboard control |
| 132 | [ ] | Model dossiers: add a shareable link |
| 133 | [ ] | Model dossiers: check contrast for every state |
| 134 | [ ] | Model dossiers: add a visible focus ring |
| 135 | [ ] | Model dossiers: add an accessible name to the icon |
| 136 | [ ] | Model dossiers: add a skeleton matching the final dimensions |
| 137 | [ ] | Model dossiers: add a retry action that keeps user input |
| 138 | [ ] | Model dossiers: add a cancel action |
| 139 | [ ] | Model dossiers: add an estimated time remaining |
| 140 | [ ] | Model dossiers: format bytes with units and precision |
| 141 | [ ] | Model dossiers: add resume only if the transport supports it |
| 142 | [ ] | Model dossiers: show a duplicate notice with the existing record |
| 143 | [ ] | Model dossiers: explain quota limits before the request |
| 144 | [ ] | Model dossiers: show allowed formats and the size cap near the picker |
| 145 | [ ] | Model dossiers: prompt for an admin token when required |
| 146 | [ ] | Model dossiers: write an audit event for the change |
| 147 | [ ] | Model dossiers: keep a backup before overwriting state |
| 148 | [ ] | Model dossiers: return 429 with a retry hint |
| 149 | [ ] | Model dossiers: add a restrictive CSP and framing headers |
| 150 | [ ] | Model dossiers: add an offline or cached fallback |
| 151 | [ ] | Model dossiers: add print styles for dossiers |
| 152 | [ ] | Model dossiers: support a light theme alongside obsidian |
| 153 | [ ] | Model dossiers: honor prefers-reduced-motion |
| 154 | [ ] | Model dossiers: lazy-load below-the-fold media |
| 155 | [ ] | Model dossiers: prefetch likely next pages |
| 156 | [ ] | Model dossiers: add an error boundary with a recovery path |
| 157 | [ ] | Model dossiers: ask for consent before analytics |
| 158 | [ ] | Model dossiers: show a cookie or privacy notice |
| 159 | [ ] | Model dossiers: add a report or takedown control |
| 160 | [ ] | Model dossiers: add a moderation review queue |
| 161 | [ ] | Model dossiers: document the licensing and takedown path |
| 162 | [ ] | Model dossiers: show a version or build stamp |
| 163 | [ ] | Model dossiers: add gold glitter descending sparkles in the background behind content |
| 164 | [ ] | Model dossiers: keep the gold-on-black obsidian palette canonical across every surface |
| 165 | [ ] | Community forum: add a skeleton loading state |
| 166 | [ ] | Community forum: add an empty state with a next action |
| 167 | [ ] | Community forum: add a keyboard shortcut |
| 168 | [ ] | Community forum: add a tooltip that explains the action |
| 169 | [ ] | Community forum: add a filter chip |
| 170 | [ ] | Community forum: add a secondary sort control |
| 171 | [ ] | Community forum: add paginated loading |
| 172 | [ ] | Community forum: add a copy-to-clipboard control |
| 173 | [ ] | Community forum: add a shareable link |
| 174 | [ ] | Community forum: check contrast for every state |
| 175 | [ ] | Community forum: add a visible focus ring |
| 176 | [ ] | Community forum: add an accessible name to the icon |
| 177 | [ ] | Community forum: add a skeleton matching the final dimensions |
| 178 | [ ] | Community forum: add a retry action that keeps user input |
| 179 | [ ] | Community forum: add a cancel action |
| 180 | [ ] | Community forum: add an estimated time remaining |
| 181 | [ ] | Community forum: format bytes with units and precision |
| 182 | [ ] | Community forum: add resume only if the transport supports it |
| 183 | [ ] | Community forum: show a duplicate notice with the existing record |
| 184 | [ ] | Community forum: explain quota limits before the request |
| 185 | [ ] | Community forum: show allowed formats and the size cap near the picker |
| 186 | [ ] | Community forum: prompt for an admin token when required |
| 187 | [ ] | Community forum: write an audit event for the change |
| 188 | [ ] | Community forum: keep a backup before overwriting state |
| 189 | [ ] | Community forum: return 429 with a retry hint |
| 190 | [ ] | Community forum: add a restrictive CSP and framing headers |
| 191 | [ ] | Community forum: add an offline or cached fallback |
| 192 | [ ] | Community forum: add print styles for dossiers |
| 193 | [ ] | Community forum: support a light theme alongside obsidian |
| 194 | [ ] | Community forum: honor prefers-reduced-motion |
| 195 | [ ] | Community forum: lazy-load below-the-fold media |
| 196 | [ ] | Community forum: prefetch likely next pages |
| 197 | [ ] | Community forum: add an error boundary with a recovery path |
| 198 | [ ] | Community forum: ask for consent before analytics |
| 199 | [ ] | Community forum: show a cookie or privacy notice |
| 200 | [ ] | Community forum: add a report or takedown control |
| 201 | [ ] | Community forum: add a moderation review queue |
| 202 | [ ] | Community forum: document the licensing and takedown path |
| 203 | [ ] | Community forum: show a version or build stamp |
| 204 | [ ] | Community forum: add gold glitter descending sparkles in the background behind content |
| 205 | [ ] | Community forum: keep the gold-on-black obsidian palette canonical across every surface |
| 206 | [ ] | Node console: add a skeleton loading state |
| 207 | [ ] | Node console: add an empty state with a next action |
| 208 | [ ] | Node console: add a keyboard shortcut |
| 209 | [ ] | Node console: add a tooltip that explains the action |
| 210 | [ ] | Node console: add a filter chip |
| 211 | [ ] | Node console: add a secondary sort control |
| 212 | [ ] | Node console: add paginated loading |
| 213 | [ ] | Node console: add a copy-to-clipboard control |
| 214 | [ ] | Node console: add a shareable link |
| 215 | [ ] | Node console: check contrast for every state |
| 216 | [ ] | Node console: add a visible focus ring |
| 217 | [ ] | Node console: add an accessible name to the icon |
| 218 | [ ] | Node console: add a skeleton matching the final dimensions |
| 219 | [ ] | Node console: add a retry action that keeps user input |
| 220 | [ ] | Node console: add a cancel action |
| 221 | [ ] | Node console: add an estimated time remaining |
| 222 | [ ] | Node console: format bytes with units and precision |
| 223 | [ ] | Node console: add resume only if the transport supports it |
| 224 | [ ] | Node console: show a duplicate notice with the existing record |
| 225 | [ ] | Node console: explain quota limits before the request |
| 226 | [ ] | Node console: show allowed formats and the size cap near the picker |
| 227 | [ ] | Node console: prompt for an admin token when required |
| 228 | [ ] | Node console: write an audit event for the change |
| 229 | [ ] | Node console: keep a backup before overwriting state |
| 230 | [ ] | Node console: return 429 with a retry hint |
| 231 | [ ] | Node console: add a restrictive CSP and framing headers |
| 232 | [ ] | Node console: add an offline or cached fallback |
| 233 | [ ] | Node console: add print styles for dossiers |
| 234 | [ ] | Node console: support a light theme alongside obsidian |
| 235 | [ ] | Node console: honor prefers-reduced-motion |
| 236 | [ ] | Node console: lazy-load below-the-fold media |
| 237 | [ ] | Node console: prefetch likely next pages |
| 238 | [ ] | Node console: add an error boundary with a recovery path |
| 239 | [ ] | Node console: ask for consent before analytics |
| 240 | [ ] | Node console: show a cookie or privacy notice |
| 241 | [ ] | Node console: add a report or takedown control |
| 242 | [ ] | Node console: add a moderation review queue |
| 243 | [ ] | Node console: document the licensing and takedown path |
| 244 | [ ] | Node console: show a version or build stamp |
| 245 | [ ] | Node console: add gold glitter descending sparkles in the background behind content |
| 246 | [ ] | Node console: keep the gold-on-black obsidian palette canonical across every surface |
| 247 | [ ] | Global navigation: add a skeleton loading state |
| 248 | [ ] | Global navigation: add an empty state with a next action |
| 249 | [ ] | Global navigation: add a keyboard shortcut |
| 250 | [ ] | Global navigation: add a tooltip that explains the action |
| 251 | [ ] | Global navigation: add a filter chip |
| 252 | [ ] | Global navigation: add a secondary sort control |
| 253 | [ ] | Global navigation: add paginated loading |
| 254 | [ ] | Global navigation: add a copy-to-clipboard control |
| 255 | [ ] | Global navigation: add a shareable link |
| 256 | [ ] | Global navigation: check contrast for every state |
| 257 | [ ] | Global navigation: add a visible focus ring |
| 258 | [ ] | Global navigation: add an accessible name to the icon |
| 259 | [ ] | Global navigation: add a skeleton matching the final dimensions |
| 260 | [ ] | Global navigation: add a retry action that keeps user input |
| 261 | [ ] | Global navigation: add a cancel action |
| 262 | [ ] | Global navigation: add an estimated time remaining |
| 263 | [ ] | Global navigation: format bytes with units and precision |
| 264 | [ ] | Global navigation: add resume only if the transport supports it |
| 265 | [ ] | Global navigation: show a duplicate notice with the existing record |
| 266 | [ ] | Global navigation: explain quota limits before the request |
| 267 | [ ] | Global navigation: show allowed formats and the size cap near the picker |
| 268 | [ ] | Global navigation: prompt for an admin token when required |
| 269 | [ ] | Global navigation: write an audit event for the change |
| 270 | [ ] | Global navigation: keep a backup before overwriting state |
| 271 | [ ] | Global navigation: return 429 with a retry hint |
| 272 | [ ] | Global navigation: add a restrictive CSP and framing headers |
| 273 | [ ] | Global navigation: add an offline or cached fallback |
| 274 | [ ] | Global navigation: add print styles for dossiers |
| 275 | [ ] | Global navigation: support a light theme alongside obsidian |
| 276 | [ ] | Global navigation: honor prefers-reduced-motion |
| 277 | [ ] | Global navigation: lazy-load below-the-fold media |
| 278 | [ ] | Global navigation: prefetch likely next pages |
| 279 | [ ] | Global navigation: add an error boundary with a recovery path |
| 280 | [ ] | Global navigation: ask for consent before analytics |
| 281 | [ ] | Global navigation: show a cookie or privacy notice |
| 282 | [ ] | Global navigation: add a report or takedown control |
| 283 | [ ] | Global navigation: add a moderation review queue |
| 284 | [ ] | Global navigation: document the licensing and takedown path |
| 285 | [ ] | Global navigation: show a version or build stamp |
| 286 | [ ] | Global navigation: add gold glitter descending sparkles in the background behind content |
| 287 | [ ] | Global navigation: keep the gold-on-black obsidian palette canonical across every surface |
| 288 | [ ] | Search experience: add a skeleton loading state |
| 289 | [ ] | Search experience: add an empty state with a next action |
| 290 | [ ] | Search experience: add a keyboard shortcut |
| 291 | [ ] | Search experience: add a tooltip that explains the action |
| 292 | [ ] | Search experience: add a filter chip |
| 293 | [ ] | Search experience: add a secondary sort control |
| 294 | [ ] | Search experience: add paginated loading |
| 295 | [ ] | Search experience: add a copy-to-clipboard control |
| 296 | [ ] | Search experience: add a shareable link |
| 297 | [ ] | Search experience: check contrast for every state |
| 298 | [ ] | Search experience: add a visible focus ring |
| 299 | [ ] | Search experience: add an accessible name to the icon |
| 300 | [ ] | Search experience: add a skeleton matching the final dimensions |
| 301 | [ ] | Search experience: add a retry action that keeps user input |
| 302 | [ ] | Search experience: add a cancel action |
| 303 | [ ] | Search experience: add an estimated time remaining |
| 304 | [ ] | Search experience: format bytes with units and precision |
| 305 | [ ] | Search experience: add resume only if the transport supports it |
| 306 | [ ] | Search experience: show a duplicate notice with the existing record |
| 307 | [ ] | Search experience: explain quota limits before the request |
| 308 | [ ] | Search experience: show allowed formats and the size cap near the picker |
| 309 | [ ] | Search experience: prompt for an admin token when required |
| 310 | [ ] | Search experience: write an audit event for the change |
| 311 | [ ] | Search experience: keep a backup before overwriting state |
| 312 | [ ] | Search experience: return 429 with a retry hint |
| 313 | [ ] | Search experience: add a restrictive CSP and framing headers |
| 314 | [ ] | Search experience: add an offline or cached fallback |
| 315 | [ ] | Search experience: add print styles for dossiers |
| 316 | [ ] | Search experience: support a light theme alongside obsidian |
| 317 | [ ] | Search experience: honor prefers-reduced-motion |
| 318 | [ ] | Search experience: lazy-load below-the-fold media |
| 319 | [ ] | Search experience: prefetch likely next pages |
| 320 | [ ] | Search experience: add an error boundary with a recovery path |
| 321 | [ ] | Search experience: ask for consent before analytics |
| 322 | [ ] | Search experience: show a cookie or privacy notice |
| 323 | [ ] | Search experience: add a report or takedown control |
| 324 | [ ] | Search experience: add a moderation review queue |
| 325 | [ ] | Search experience: document the licensing and takedown path |
| 326 | [ ] | Search experience: show a version or build stamp |
| 327 | [ ] | Search experience: add gold glitter descending sparkles in the background behind content |
| 328 | [ ] | Search experience: keep the gold-on-black obsidian palette canonical across every surface |
| 329 | [ ] | Filtering and sorting: add a skeleton loading state |
| 330 | [ ] | Filtering and sorting: add an empty state with a next action |
| 331 | [ ] | Filtering and sorting: add a keyboard shortcut |
| 332 | [ ] | Filtering and sorting: add a tooltip that explains the action |
| 333 | [ ] | Filtering and sorting: add a filter chip |
| 334 | [ ] | Filtering and sorting: add a secondary sort control |
| 335 | [ ] | Filtering and sorting: add paginated loading |
| 336 | [ ] | Filtering and sorting: add a copy-to-clipboard control |
| 337 | [ ] | Filtering and sorting: add a shareable link |
| 338 | [ ] | Filtering and sorting: check contrast for every state |
| 339 | [ ] | Filtering and sorting: add a visible focus ring |
| 340 | [ ] | Filtering and sorting: add an accessible name to the icon |
| 341 | [ ] | Filtering and sorting: add a skeleton matching the final dimensions |
| 342 | [ ] | Filtering and sorting: add a retry action that keeps user input |
| 343 | [ ] | Filtering and sorting: add a cancel action |
| 344 | [ ] | Filtering and sorting: add an estimated time remaining |
| 345 | [ ] | Filtering and sorting: format bytes with units and precision |
| 346 | [ ] | Filtering and sorting: add resume only if the transport supports it |
| 347 | [ ] | Filtering and sorting: show a duplicate notice with the existing record |
| 348 | [ ] | Filtering and sorting: explain quota limits before the request |
| 349 | [ ] | Filtering and sorting: show allowed formats and the size cap near the picker |
| 350 | [ ] | Filtering and sorting: prompt for an admin token when required |
| 351 | [ ] | Filtering and sorting: write an audit event for the change |
| 352 | [ ] | Filtering and sorting: keep a backup before overwriting state |
| 353 | [ ] | Filtering and sorting: return 429 with a retry hint |
| 354 | [ ] | Filtering and sorting: add a restrictive CSP and framing headers |
| 355 | [ ] | Filtering and sorting: add an offline or cached fallback |
| 356 | [ ] | Filtering and sorting: add print styles for dossiers |
| 357 | [ ] | Filtering and sorting: support a light theme alongside obsidian |
| 358 | [ ] | Filtering and sorting: honor prefers-reduced-motion |
| 359 | [ ] | Filtering and sorting: lazy-load below-the-fold media |
| 360 | [ ] | Filtering and sorting: prefetch likely next pages |
| 361 | [ ] | Filtering and sorting: add an error boundary with a recovery path |
| 362 | [ ] | Filtering and sorting: ask for consent before analytics |
| 363 | [ ] | Filtering and sorting: show a cookie or privacy notice |
| 364 | [ ] | Filtering and sorting: add a report or takedown control |
| 365 | [ ] | Filtering and sorting: add a moderation review queue |
| 366 | [ ] | Filtering and sorting: document the licensing and takedown path |
| 367 | [ ] | Filtering and sorting: show a version or build stamp |
| 368 | [ ] | Filtering and sorting: add gold glitter descending sparkles in the background behind content |
| 369 | [ ] | Filtering and sorting: keep the gold-on-black obsidian palette canonical across every surface |
| 370 | [ ] | Pagination and density: add a skeleton loading state |
| 371 | [ ] | Pagination and density: add an empty state with a next action |
| 372 | [ ] | Pagination and density: add a keyboard shortcut |
| 373 | [ ] | Pagination and density: add a tooltip that explains the action |
| 374 | [ ] | Pagination and density: add a filter chip |
| 375 | [ ] | Pagination and density: add a secondary sort control |
| 376 | [ ] | Pagination and density: add paginated loading |
| 377 | [ ] | Pagination and density: add a copy-to-clipboard control |
| 378 | [ ] | Pagination and density: add a shareable link |
| 379 | [ ] | Pagination and density: check contrast for every state |
| 380 | [ ] | Pagination and density: add a visible focus ring |
| 381 | [ ] | Pagination and density: add an accessible name to the icon |
| 382 | [ ] | Pagination and density: add a skeleton matching the final dimensions |
| 383 | [ ] | Pagination and density: add a retry action that keeps user input |
| 384 | [ ] | Pagination and density: add a cancel action |
| 385 | [ ] | Pagination and density: add an estimated time remaining |
| 386 | [ ] | Pagination and density: format bytes with units and precision |
| 387 | [ ] | Pagination and density: add resume only if the transport supports it |
| 388 | [ ] | Pagination and density: show a duplicate notice with the existing record |
| 389 | [ ] | Pagination and density: explain quota limits before the request |
| 390 | [ ] | Pagination and density: show allowed formats and the size cap near the picker |
| 391 | [ ] | Pagination and density: prompt for an admin token when required |
| 392 | [ ] | Pagination and density: write an audit event for the change |
| 393 | [ ] | Pagination and density: keep a backup before overwriting state |
| 394 | [ ] | Pagination and density: return 429 with a retry hint |
| 395 | [ ] | Pagination and density: add a restrictive CSP and framing headers |
| 396 | [ ] | Pagination and density: add an offline or cached fallback |
| 397 | [ ] | Pagination and density: add print styles for dossiers |
| 398 | [ ] | Pagination and density: support a light theme alongside obsidian |
| 399 | [ ] | Pagination and density: honor prefers-reduced-motion |
| 400 | [ ] | Pagination and density: lazy-load below-the-fold media |
| 401 | [ ] | Pagination and density: prefetch likely next pages |
| 402 | [ ] | Pagination and density: add an error boundary with a recovery path |
| 403 | [ ] | Pagination and density: ask for consent before analytics |
| 404 | [ ] | Pagination and density: show a cookie or privacy notice |
| 405 | [ ] | Pagination and density: add a report or takedown control |
| 406 | [ ] | Pagination and density: add a moderation review queue |
| 407 | [ ] | Pagination and density: document the licensing and takedown path |
| 408 | [ ] | Pagination and density: show a version or build stamp |
| 409 | [ ] | Pagination and density: add gold glitter descending sparkles in the background behind content |
| 410 | [ ] | Pagination and density: keep the gold-on-black obsidian palette canonical across every surface |
| 411 | [ ] | Progress and transfer states: add a skeleton loading state |
| 412 | [ ] | Progress and transfer states: add an empty state with a next action |
| 413 | [ ] | Progress and transfer states: add a keyboard shortcut |
| 414 | [ ] | Progress and transfer states: add a tooltip that explains the action |
| 415 | [ ] | Progress and transfer states: add a filter chip |
| 416 | [ ] | Progress and transfer states: add a secondary sort control |
| 417 | [ ] | Progress and transfer states: add paginated loading |
| 418 | [ ] | Progress and transfer states: add a copy-to-clipboard control |
| 419 | [ ] | Progress and transfer states: add a shareable link |
| 420 | [ ] | Progress and transfer states: check contrast for every state |
| 421 | [ ] | Progress and transfer states: add a visible focus ring |
| 422 | [ ] | Progress and transfer states: add an accessible name to the icon |
| 423 | [ ] | Progress and transfer states: add a skeleton matching the final dimensions |
| 424 | [ ] | Progress and transfer states: add a retry action that keeps user input |
| 425 | [ ] | Progress and transfer states: add a cancel action |
| 426 | [ ] | Progress and transfer states: add an estimated time remaining |
| 427 | [ ] | Progress and transfer states: format bytes with units and precision |
| 428 | [ ] | Progress and transfer states: add resume only if the transport supports it |
| 429 | [ ] | Progress and transfer states: show a duplicate notice with the existing record |
| 430 | [ ] | Progress and transfer states: explain quota limits before the request |
| 431 | [ ] | Progress and transfer states: show allowed formats and the size cap near the picker |
| 432 | [ ] | Progress and transfer states: prompt for an admin token when required |
| 433 | [ ] | Progress and transfer states: write an audit event for the change |
| 434 | [ ] | Progress and transfer states: keep a backup before overwriting state |
| 435 | [ ] | Progress and transfer states: return 429 with a retry hint |
| 436 | [ ] | Progress and transfer states: add a restrictive CSP and framing headers |
| 437 | [ ] | Progress and transfer states: add an offline or cached fallback |
| 438 | [ ] | Progress and transfer states: add print styles for dossiers |
| 439 | [ ] | Progress and transfer states: support a light theme alongside obsidian |
| 440 | [ ] | Progress and transfer states: honor prefers-reduced-motion |
| 441 | [ ] | Progress and transfer states: lazy-load below-the-fold media |
| 442 | [ ] | Progress and transfer states: prefetch likely next pages |
| 443 | [ ] | Progress and transfer states: add an error boundary with a recovery path |
| 444 | [ ] | Progress and transfer states: ask for consent before analytics |
| 445 | [ ] | Progress and transfer states: show a cookie or privacy notice |
| 446 | [ ] | Progress and transfer states: add a report or takedown control |
| 447 | [ ] | Progress and transfer states: add a moderation review queue |
| 448 | [ ] | Progress and transfer states: document the licensing and takedown path |
| 449 | [ ] | Progress and transfer states: show a version or build stamp |
| 450 | [ ] | Progress and transfer states: add gold glitter descending sparkles in the background behind content |
| 451 | [ ] | Progress and transfer states: keep the gold-on-black obsidian palette canonical across every surface |
| 452 | [ ] | Errors and recovery: add a skeleton loading state |
| 453 | [ ] | Errors and recovery: add an empty state with a next action |
| 454 | [ ] | Errors and recovery: add a keyboard shortcut |
| 455 | [ ] | Errors and recovery: add a tooltip that explains the action |
| 456 | [ ] | Errors and recovery: add a filter chip |
| 457 | [ ] | Errors and recovery: add a secondary sort control |
| 458 | [ ] | Errors and recovery: add paginated loading |
| 459 | [ ] | Errors and recovery: add a copy-to-clipboard control |
| 460 | [ ] | Errors and recovery: add a shareable link |
| 461 | [ ] | Errors and recovery: check contrast for every state |
| 462 | [ ] | Errors and recovery: add a visible focus ring |
| 463 | [ ] | Errors and recovery: add an accessible name to the icon |
| 464 | [ ] | Errors and recovery: add a skeleton matching the final dimensions |
| 465 | [ ] | Errors and recovery: add a retry action that keeps user input |
| 466 | [ ] | Errors and recovery: add a cancel action |
| 467 | [ ] | Errors and recovery: add an estimated time remaining |
| 468 | [ ] | Errors and recovery: format bytes with units and precision |
| 469 | [ ] | Errors and recovery: add resume only if the transport supports it |
| 470 | [ ] | Errors and recovery: show a duplicate notice with the existing record |
| 471 | [ ] | Errors and recovery: explain quota limits before the request |
| 472 | [ ] | Errors and recovery: show allowed formats and the size cap near the picker |
| 473 | [ ] | Errors and recovery: prompt for an admin token when required |
| 474 | [ ] | Errors and recovery: write an audit event for the change |
| 475 | [ ] | Errors and recovery: keep a backup before overwriting state |
| 476 | [ ] | Errors and recovery: return 429 with a retry hint |
| 477 | [ ] | Errors and recovery: add a restrictive CSP and framing headers |
| 478 | [ ] | Errors and recovery: add an offline or cached fallback |
| 479 | [ ] | Errors and recovery: add print styles for dossiers |
| 480 | [ ] | Errors and recovery: support a light theme alongside obsidian |
| 481 | [ ] | Errors and recovery: honor prefers-reduced-motion |
| 482 | [ ] | Errors and recovery: lazy-load below-the-fold media |
| 483 | [ ] | Errors and recovery: prefetch likely next pages |
| 484 | [ ] | Errors and recovery: add an error boundary with a recovery path |
| 485 | [ ] | Errors and recovery: ask for consent before analytics |
| 486 | [ ] | Errors and recovery: show a cookie or privacy notice |
| 487 | [ ] | Errors and recovery: add a report or takedown control |
| 488 | [ ] | Errors and recovery: add a moderation review queue |
| 489 | [ ] | Errors and recovery: document the licensing and takedown path |
| 490 | [ ] | Errors and recovery: show a version or build stamp |
| 491 | [ ] | Errors and recovery: add gold glitter descending sparkles in the background behind content |
| 492 | [ ] | Errors and recovery: keep the gold-on-black obsidian palette canonical across every surface |
| 493 | [ ] | Empty and no-result states: add a skeleton loading state |
| 494 | [ ] | Empty and no-result states: add an empty state with a next action |
| 495 | [ ] | Empty and no-result states: add a keyboard shortcut |
| 496 | [ ] | Empty and no-result states: add a tooltip that explains the action |
| 497 | [ ] | Empty and no-result states: add a filter chip |
| 498 | [ ] | Empty and no-result states: add a secondary sort control |
| 499 | [ ] | Empty and no-result states: add paginated loading |
| 500 | [ ] | Empty and no-result states: add a copy-to-clipboard control |
| 501 | [ ] | Empty and no-result states: add a shareable link |
| 502 | [ ] | Empty and no-result states: check contrast for every state |
| 503 | [ ] | Empty and no-result states: add a visible focus ring |
| 504 | [ ] | Empty and no-result states: add an accessible name to the icon |
| 505 | [ ] | Empty and no-result states: add a skeleton matching the final dimensions |
| 506 | [ ] | Empty and no-result states: add a retry action that keeps user input |
| 507 | [ ] | Empty and no-result states: add a cancel action |
| 508 | [ ] | Empty and no-result states: add an estimated time remaining |
| 509 | [ ] | Empty and no-result states: format bytes with units and precision |
| 510 | [ ] | Empty and no-result states: add resume only if the transport supports it |
| 511 | [ ] | Empty and no-result states: show a duplicate notice with the existing record |
| 512 | [ ] | Empty and no-result states: explain quota limits before the request |
| 513 | [ ] | Empty and no-result states: show allowed formats and the size cap near the picker |
| 514 | [ ] | Empty and no-result states: prompt for an admin token when required |
| 515 | [ ] | Empty and no-result states: write an audit event for the change |
| 516 | [ ] | Empty and no-result states: keep a backup before overwriting state |
| 517 | [ ] | Empty and no-result states: return 429 with a retry hint |
| 518 | [ ] | Empty and no-result states: add a restrictive CSP and framing headers |
| 519 | [ ] | Empty and no-result states: add an offline or cached fallback |
| 520 | [ ] | Empty and no-result states: add print styles for dossiers |
| 521 | [ ] | Empty and no-result states: support a light theme alongside obsidian |
| 522 | [ ] | Empty and no-result states: honor prefers-reduced-motion |
| 523 | [ ] | Empty and no-result states: lazy-load below-the-fold media |
| 524 | [ ] | Empty and no-result states: prefetch likely next pages |
| 525 | [ ] | Empty and no-result states: add an error boundary with a recovery path |
| 526 | [ ] | Empty and no-result states: ask for consent before analytics |
| 527 | [ ] | Empty and no-result states: show a cookie or privacy notice |
| 528 | [ ] | Empty and no-result states: add a report or takedown control |
| 529 | [ ] | Empty and no-result states: add a moderation review queue |
| 530 | [ ] | Empty and no-result states: document the licensing and takedown path |
| 531 | [ ] | Empty and no-result states: show a version or build stamp |
| 532 | [ ] | Empty and no-result states: add gold glitter descending sparkles in the background behind content |
| 533 | [ ] | Empty and no-result states: keep the gold-on-black obsidian palette canonical across every surface |
| 534 | [ ] | Accessibility: add a skeleton loading state |
| 535 | [ ] | Accessibility: add an empty state with a next action |
| 536 | [ ] | Accessibility: add a keyboard shortcut |
| 537 | [ ] | Accessibility: add a tooltip that explains the action |
| 538 | [ ] | Accessibility: add a filter chip |
| 539 | [ ] | Accessibility: add a secondary sort control |
| 540 | [ ] | Accessibility: add paginated loading |
| 541 | [ ] | Accessibility: add a copy-to-clipboard control |
| 542 | [ ] | Accessibility: add a shareable link |
| 543 | [ ] | Accessibility: check contrast for every state |
| 544 | [ ] | Accessibility: add a visible focus ring |
| 545 | [ ] | Accessibility: add an accessible name to the icon |
| 546 | [ ] | Accessibility: add a skeleton matching the final dimensions |
| 547 | [ ] | Accessibility: add a retry action that keeps user input |
| 548 | [ ] | Accessibility: add a cancel action |
| 549 | [ ] | Accessibility: add an estimated time remaining |
| 550 | [ ] | Accessibility: format bytes with units and precision |
| 551 | [ ] | Accessibility: add resume only if the transport supports it |
| 552 | [ ] | Accessibility: show a duplicate notice with the existing record |
| 553 | [ ] | Accessibility: explain quota limits before the request |
| 554 | [ ] | Accessibility: show allowed formats and the size cap near the picker |
| 555 | [ ] | Accessibility: prompt for an admin token when required |
| 556 | [ ] | Accessibility: write an audit event for the change |
| 557 | [ ] | Accessibility: keep a backup before overwriting state |
| 558 | [ ] | Accessibility: return 429 with a retry hint |
| 559 | [ ] | Accessibility: add a restrictive CSP and framing headers |
| 560 | [ ] | Accessibility: add an offline or cached fallback |
| 561 | [ ] | Accessibility: add print styles for dossiers |
| 562 | [ ] | Accessibility: support a light theme alongside obsidian |
| 563 | [ ] | Accessibility: honor prefers-reduced-motion |
| 564 | [ ] | Accessibility: lazy-load below-the-fold media |
| 565 | [ ] | Accessibility: prefetch likely next pages |
| 566 | [ ] | Accessibility: add an error boundary with a recovery path |
| 567 | [ ] | Accessibility: ask for consent before analytics |
| 568 | [ ] | Accessibility: show a cookie or privacy notice |
| 569 | [ ] | Accessibility: add a report or takedown control |
| 570 | [ ] | Accessibility: add a moderation review queue |
| 571 | [ ] | Accessibility: document the licensing and takedown path |
| 572 | [ ] | Accessibility: show a version or build stamp |
| 573 | [ ] | Accessibility: add gold glitter descending sparkles in the background behind content |
| 574 | [ ] | Accessibility: keep the gold-on-black obsidian palette canonical across every surface |
| 575 | [ ] | Performance and perceived speed: add a skeleton loading state |
| 576 | [ ] | Performance and perceived speed: add an empty state with a next action |
| 577 | [ ] | Performance and perceived speed: add a keyboard shortcut |
| 578 | [ ] | Performance and perceived speed: add a tooltip that explains the action |
| 579 | [ ] | Performance and perceived speed: add a filter chip |
| 580 | [ ] | Performance and perceived speed: add a secondary sort control |
| 581 | [ ] | Performance and perceived speed: add paginated loading |
| 582 | [ ] | Performance and perceived speed: add a copy-to-clipboard control |
| 583 | [ ] | Performance and perceived speed: add a shareable link |
| 584 | [ ] | Performance and perceived speed: check contrast for every state |
| 585 | [ ] | Performance and perceived speed: add a visible focus ring |
| 586 | [ ] | Performance and perceived speed: add an accessible name to the icon |
| 587 | [ ] | Performance and perceived speed: add a skeleton matching the final dimensions |
| 588 | [ ] | Performance and perceived speed: add a retry action that keeps user input |
| 589 | [ ] | Performance and perceived speed: add a cancel action |
| 590 | [ ] | Performance and perceived speed: add an estimated time remaining |
| 591 | [ ] | Performance and perceived speed: format bytes with units and precision |
| 592 | [ ] | Performance and perceived speed: add resume only if the transport supports it |
| 593 | [ ] | Performance and perceived speed: show a duplicate notice with the existing record |
| 594 | [ ] | Performance and perceived speed: explain quota limits before the request |
| 595 | [ ] | Performance and perceived speed: show allowed formats and the size cap near the picker |
| 596 | [ ] | Performance and perceived speed: prompt for an admin token when required |
| 597 | [ ] | Performance and perceived speed: write an audit event for the change |
| 598 | [ ] | Performance and perceived speed: keep a backup before overwriting state |
| 599 | [ ] | Performance and perceived speed: return 429 with a retry hint |
| 600 | [ ] | Performance and perceived speed: add a restrictive CSP and framing headers |
| 601 | [ ] | Performance and perceived speed: add an offline or cached fallback |
| 602 | [ ] | Performance and perceived speed: add print styles for dossiers |
| 603 | [ ] | Performance and perceived speed: support a light theme alongside obsidian |
| 604 | [ ] | Performance and perceived speed: honor prefers-reduced-motion |
| 605 | [ ] | Performance and perceived speed: lazy-load below-the-fold media |
| 606 | [ ] | Performance and perceived speed: prefetch likely next pages |
| 607 | [ ] | Performance and perceived speed: add an error boundary with a recovery path |
| 608 | [ ] | Performance and perceived speed: ask for consent before analytics |
| 609 | [ ] | Performance and perceived speed: show a cookie or privacy notice |
| 610 | [ ] | Performance and perceived speed: add a report or takedown control |
| 611 | [ ] | Performance and perceived speed: add a moderation review queue |
| 612 | [ ] | Performance and perceived speed: document the licensing and takedown path |
| 613 | [ ] | Performance and perceived speed: show a version or build stamp |
| 614 | [ ] | Performance and perceived speed: add gold glitter descending sparkles in the background behind content |
| 615 | [ ] | Performance and perceived speed: keep the gold-on-black obsidian palette canonical across every surface |
| 616 | [ ] | Mobile and small screens: add a skeleton loading state |
| 617 | [ ] | Mobile and small screens: add an empty state with a next action |
| 618 | [ ] | Mobile and small screens: add a keyboard shortcut |
| 619 | [ ] | Mobile and small screens: add a tooltip that explains the action |
| 620 | [ ] | Mobile and small screens: add a filter chip |
| 621 | [ ] | Mobile and small screens: add a secondary sort control |
| 622 | [ ] | Mobile and small screens: add paginated loading |
| 623 | [ ] | Mobile and small screens: add a copy-to-clipboard control |
| 624 | [ ] | Mobile and small screens: add a shareable link |
| 625 | [ ] | Mobile and small screens: check contrast for every state |
| 626 | [ ] | Mobile and small screens: add a visible focus ring |
| 627 | [ ] | Mobile and small screens: add an accessible name to the icon |
| 628 | [ ] | Mobile and small screens: add a skeleton matching the final dimensions |
| 629 | [ ] | Mobile and small screens: add a retry action that keeps user input |
| 630 | [ ] | Mobile and small screens: add a cancel action |
| 631 | [ ] | Mobile and small screens: add an estimated time remaining |
| 632 | [ ] | Mobile and small screens: format bytes with units and precision |
| 633 | [ ] | Mobile and small screens: add resume only if the transport supports it |
| 634 | [ ] | Mobile and small screens: show a duplicate notice with the existing record |
| 635 | [ ] | Mobile and small screens: explain quota limits before the request |
| 636 | [ ] | Mobile and small screens: show allowed formats and the size cap near the picker |
| 637 | [ ] | Mobile and small screens: prompt for an admin token when required |
| 638 | [ ] | Mobile and small screens: write an audit event for the change |
| 639 | [ ] | Mobile and small screens: keep a backup before overwriting state |
| 640 | [ ] | Mobile and small screens: return 429 with a retry hint |
| 641 | [ ] | Mobile and small screens: add a restrictive CSP and framing headers |
| 642 | [ ] | Mobile and small screens: add an offline or cached fallback |
| 643 | [ ] | Mobile and small screens: add print styles for dossiers |
| 644 | [ ] | Mobile and small screens: support a light theme alongside obsidian |
| 645 | [ ] | Mobile and small screens: honor prefers-reduced-motion |
| 646 | [ ] | Mobile and small screens: lazy-load below-the-fold media |
| 647 | [ ] | Mobile and small screens: prefetch likely next pages |
| 648 | [ ] | Mobile and small screens: add an error boundary with a recovery path |
| 649 | [ ] | Mobile and small screens: ask for consent before analytics |
| 650 | [ ] | Mobile and small screens: show a cookie or privacy notice |
| 651 | [ ] | Mobile and small screens: add a report or takedown control |
| 652 | [ ] | Mobile and small screens: add a moderation review queue |
| 653 | [ ] | Mobile and small screens: document the licensing and takedown path |
| 654 | [ ] | Mobile and small screens: show a version or build stamp |
| 655 | [ ] | Mobile and small screens: add gold glitter descending sparkles in the background behind content |
| 656 | [ ] | Mobile and small screens: keep the gold-on-black obsidian palette canonical across every surface |
| 657 | [ ] | Visual identity and motion: add a skeleton loading state |
| 658 | [ ] | Visual identity and motion: add an empty state with a next action |
| 659 | [ ] | Visual identity and motion: add a keyboard shortcut |
| 660 | [ ] | Visual identity and motion: add a tooltip that explains the action |
| 661 | [ ] | Visual identity and motion: add a filter chip |
| 662 | [ ] | Visual identity and motion: add a secondary sort control |
| 663 | [ ] | Visual identity and motion: add paginated loading |
| 664 | [ ] | Visual identity and motion: add a copy-to-clipboard control |
| 665 | [ ] | Visual identity and motion: add a shareable link |
| 666 | [ ] | Visual identity and motion: check contrast for every state |
| 667 | [ ] | Visual identity and motion: add a visible focus ring |
| 668 | [ ] | Visual identity and motion: add an accessible name to the icon |
| 669 | [ ] | Visual identity and motion: add a skeleton matching the final dimensions |
| 670 | [ ] | Visual identity and motion: add a retry action that keeps user input |
| 671 | [ ] | Visual identity and motion: add a cancel action |
| 672 | [ ] | Visual identity and motion: add an estimated time remaining |
| 673 | [ ] | Visual identity and motion: format bytes with units and precision |
| 674 | [ ] | Visual identity and motion: add resume only if the transport supports it |
| 675 | [ ] | Visual identity and motion: show a duplicate notice with the existing record |
| 676 | [ ] | Visual identity and motion: explain quota limits before the request |
| 677 | [ ] | Visual identity and motion: show allowed formats and the size cap near the picker |
| 678 | [ ] | Visual identity and motion: prompt for an admin token when required |
| 679 | [ ] | Visual identity and motion: write an audit event for the change |
| 680 | [ ] | Visual identity and motion: keep a backup before overwriting state |
| 681 | [ ] | Visual identity and motion: return 429 with a retry hint |
| 682 | [ ] | Visual identity and motion: add a restrictive CSP and framing headers |
| 683 | [ ] | Visual identity and motion: add an offline or cached fallback |
| 684 | [ ] | Visual identity and motion: add print styles for dossiers |
| 685 | [ ] | Visual identity and motion: support a light theme alongside obsidian |
| 686 | [ ] | Visual identity and motion: honor prefers-reduced-motion |
| 687 | [ ] | Visual identity and motion: lazy-load below-the-fold media |
| 688 | [ ] | Visual identity and motion: prefetch likely next pages |
| 689 | [ ] | Visual identity and motion: add an error boundary with a recovery path |
| 690 | [ ] | Visual identity and motion: ask for consent before analytics |
| 691 | [ ] | Visual identity and motion: show a cookie or privacy notice |
| 692 | [ ] | Visual identity and motion: add a report or takedown control |
| 693 | [ ] | Visual identity and motion: add a moderation review queue |
| 694 | [ ] | Visual identity and motion: document the licensing and takedown path |
| 695 | [ ] | Visual identity and motion: show a version or build stamp |
| 696 | [ ] | Visual identity and motion: add gold glitter descending sparkles in the background behind content |
| 697 | [ ] | Visual identity and motion: keep the gold-on-black obsidian palette canonical across every surface |
| 698 | [ ] | Notifications and feedback: add a skeleton loading state |
| 699 | [ ] | Notifications and feedback: add an empty state with a next action |
| 700 | [ ] | Notifications and feedback: add a keyboard shortcut |
| 701 | [ ] | Notifications and feedback: add a tooltip that explains the action |
| 702 | [ ] | Notifications and feedback: add a filter chip |
| 703 | [ ] | Notifications and feedback: add a secondary sort control |
| 704 | [ ] | Notifications and feedback: add paginated loading |
| 705 | [ ] | Notifications and feedback: add a copy-to-clipboard control |
| 706 | [ ] | Notifications and feedback: add a shareable link |
| 707 | [ ] | Notifications and feedback: check contrast for every state |
| 708 | [ ] | Notifications and feedback: add a visible focus ring |
| 709 | [ ] | Notifications and feedback: add an accessible name to the icon |
| 710 | [ ] | Notifications and feedback: add a skeleton matching the final dimensions |
| 711 | [ ] | Notifications and feedback: add a retry action that keeps user input |
| 712 | [ ] | Notifications and feedback: add a cancel action |
| 713 | [ ] | Notifications and feedback: add an estimated time remaining |
| 714 | [ ] | Notifications and feedback: format bytes with units and precision |
| 715 | [ ] | Notifications and feedback: add resume only if the transport supports it |
| 716 | [ ] | Notifications and feedback: show a duplicate notice with the existing record |
| 717 | [ ] | Notifications and feedback: explain quota limits before the request |
| 718 | [ ] | Notifications and feedback: show allowed formats and the size cap near the picker |
| 719 | [ ] | Notifications and feedback: prompt for an admin token when required |
| 720 | [ ] | Notifications and feedback: write an audit event for the change |
| 721 | [ ] | Notifications and feedback: keep a backup before overwriting state |
| 722 | [ ] | Notifications and feedback: return 429 with a retry hint |
| 723 | [ ] | Notifications and feedback: add a restrictive CSP and framing headers |
| 724 | [ ] | Notifications and feedback: add an offline or cached fallback |
| 725 | [ ] | Notifications and feedback: add print styles for dossiers |
| 726 | [ ] | Notifications and feedback: support a light theme alongside obsidian |
| 727 | [ ] | Notifications and feedback: honor prefers-reduced-motion |
| 728 | [ ] | Notifications and feedback: lazy-load below-the-fold media |
| 729 | [ ] | Notifications and feedback: prefetch likely next pages |
| 730 | [ ] | Notifications and feedback: add an error boundary with a recovery path |
| 731 | [ ] | Notifications and feedback: ask for consent before analytics |
| 732 | [ ] | Notifications and feedback: show a cookie or privacy notice |
| 733 | [ ] | Notifications and feedback: add a report or takedown control |
| 734 | [ ] | Notifications and feedback: add a moderation review queue |
| 735 | [ ] | Notifications and feedback: document the licensing and takedown path |
| 736 | [ ] | Notifications and feedback: show a version or build stamp |
| 737 | [ ] | Notifications and feedback: add gold glitter descending sparkles in the background behind content |
| 738 | [ ] | Notifications and feedback: keep the gold-on-black obsidian palette canonical across every surface |
| 739 | [ ] | Privacy and data handling: add a skeleton loading state |
| 740 | [ ] | Privacy and data handling: add an empty state with a next action |
| 741 | [ ] | Privacy and data handling: add a keyboard shortcut |
| 742 | [ ] | Privacy and data handling: add a tooltip that explains the action |
| 743 | [ ] | Privacy and data handling: add a filter chip |
| 744 | [ ] | Privacy and data handling: add a secondary sort control |
| 745 | [ ] | Privacy and data handling: add paginated loading |
| 746 | [ ] | Privacy and data handling: add a copy-to-clipboard control |
| 747 | [ ] | Privacy and data handling: add a shareable link |
| 748 | [ ] | Privacy and data handling: check contrast for every state |
| 749 | [ ] | Privacy and data handling: add a visible focus ring |
| 750 | [ ] | Privacy and data handling: add an accessible name to the icon |
| 751 | [ ] | Privacy and data handling: add a skeleton matching the final dimensions |
| 752 | [ ] | Privacy and data handling: add a retry action that keeps user input |
| 753 | [ ] | Privacy and data handling: add a cancel action |
| 754 | [ ] | Privacy and data handling: add an estimated time remaining |
| 755 | [ ] | Privacy and data handling: format bytes with units and precision |
| 756 | [ ] | Privacy and data handling: add resume only if the transport supports it |
| 757 | [ ] | Privacy and data handling: show a duplicate notice with the existing record |
| 758 | [ ] | Privacy and data handling: explain quota limits before the request |
| 759 | [ ] | Privacy and data handling: show allowed formats and the size cap near the picker |
| 760 | [ ] | Privacy and data handling: prompt for an admin token when required |
| 761 | [ ] | Privacy and data handling: write an audit event for the change |
| 762 | [ ] | Privacy and data handling: keep a backup before overwriting state |
| 763 | [ ] | Privacy and data handling: return 429 with a retry hint |
| 764 | [ ] | Privacy and data handling: add a restrictive CSP and framing headers |
| 765 | [ ] | Privacy and data handling: add an offline or cached fallback |
| 766 | [ ] | Privacy and data handling: add print styles for dossiers |
| 767 | [ ] | Privacy and data handling: support a light theme alongside obsidian |
| 768 | [ ] | Privacy and data handling: honor prefers-reduced-motion |
| 769 | [ ] | Privacy and data handling: lazy-load below-the-fold media |
| 770 | [ ] | Privacy and data handling: prefetch likely next pages |
| 771 | [ ] | Privacy and data handling: add an error boundary with a recovery path |
| 772 | [ ] | Privacy and data handling: ask for consent before analytics |
| 773 | [ ] | Privacy and data handling: show a cookie or privacy notice |
| 774 | [ ] | Privacy and data handling: add a report or takedown control |
| 775 | [ ] | Privacy and data handling: add a moderation review queue |
| 776 | [ ] | Privacy and data handling: document the licensing and takedown path |
| 777 | [ ] | Privacy and data handling: show a version or build stamp |
| 778 | [ ] | Privacy and data handling: add gold glitter descending sparkles in the background behind content |
| 779 | [ ] | Privacy and data handling: keep the gold-on-black obsidian palette canonical across every surface |
| 780 | [ ] | Security and abuse: add a skeleton loading state |
| 781 | [ ] | Security and abuse: add an empty state with a next action |
| 782 | [ ] | Security and abuse: add a keyboard shortcut |
| 783 | [ ] | Security and abuse: add a tooltip that explains the action |
| 784 | [ ] | Security and abuse: add a filter chip |
| 785 | [ ] | Security and abuse: add a secondary sort control |
| 786 | [ ] | Security and abuse: add paginated loading |
| 787 | [ ] | Security and abuse: add a copy-to-clipboard control |
| 788 | [ ] | Security and abuse: add a shareable link |
| 789 | [ ] | Security and abuse: check contrast for every state |
| 790 | [ ] | Security and abuse: add a visible focus ring |
| 791 | [ ] | Security and abuse: add an accessible name to the icon |
| 792 | [ ] | Security and abuse: add a skeleton matching the final dimensions |
| 793 | [ ] | Security and abuse: add a retry action that keeps user input |
| 794 | [ ] | Security and abuse: add a cancel action |
| 795 | [ ] | Security and abuse: add an estimated time remaining |
| 796 | [ ] | Security and abuse: format bytes with units and precision |
| 797 | [ ] | Security and abuse: add resume only if the transport supports it |
| 798 | [ ] | Security and abuse: show a duplicate notice with the existing record |
| 799 | [ ] | Security and abuse: explain quota limits before the request |
| 800 | [ ] | Security and abuse: show allowed formats and the size cap near the picker |
| 801 | [ ] | Security and abuse: prompt for an admin token when required |
| 802 | [ ] | Security and abuse: write an audit event for the change |
| 803 | [ ] | Security and abuse: keep a backup before overwriting state |
| 804 | [ ] | Security and abuse: return 429 with a retry hint |
| 805 | [ ] | Security and abuse: add a restrictive CSP and framing headers |
| 806 | [ ] | Security and abuse: add an offline or cached fallback |
| 807 | [ ] | Security and abuse: add print styles for dossiers |
| 808 | [ ] | Security and abuse: support a light theme alongside obsidian |
| 809 | [ ] | Security and abuse: honor prefers-reduced-motion |
| 810 | [ ] | Security and abuse: lazy-load below-the-fold media |
| 811 | [ ] | Security and abuse: prefetch likely next pages |
| 812 | [ ] | Security and abuse: add an error boundary with a recovery path |
| 813 | [ ] | Security and abuse: ask for consent before analytics |
| 814 | [ ] | Security and abuse: show a cookie or privacy notice |
| 815 | [ ] | Security and abuse: add a report or takedown control |
| 816 | [ ] | Security and abuse: add a moderation review queue |
| 817 | [ ] | Security and abuse: document the licensing and takedown path |
| 818 | [ ] | Security and abuse: show a version or build stamp |
| 819 | [ ] | Security and abuse: add gold glitter descending sparkles in the background behind content |
| 820 | [ ] | Security and abuse: keep the gold-on-black obsidian palette canonical across every surface |
| 821 | [ ] | Storage and lifecycle: add a skeleton loading state |
| 822 | [ ] | Storage and lifecycle: add an empty state with a next action |
| 823 | [ ] | Storage and lifecycle: add a keyboard shortcut |
| 824 | [ ] | Storage and lifecycle: add a tooltip that explains the action |
| 825 | [ ] | Storage and lifecycle: add a filter chip |
| 826 | [ ] | Storage and lifecycle: add a secondary sort control |
| 827 | [ ] | Storage and lifecycle: add paginated loading |
| 828 | [ ] | Storage and lifecycle: add a copy-to-clipboard control |
| 829 | [ ] | Storage and lifecycle: add a shareable link |
| 830 | [ ] | Storage and lifecycle: check contrast for every state |
| 831 | [ ] | Storage and lifecycle: add a visible focus ring |
| 832 | [ ] | Storage and lifecycle: add an accessible name to the icon |
| 833 | [ ] | Storage and lifecycle: add a skeleton matching the final dimensions |
| 834 | [ ] | Storage and lifecycle: add a retry action that keeps user input |
| 835 | [ ] | Storage and lifecycle: add a cancel action |
| 836 | [ ] | Storage and lifecycle: add an estimated time remaining |
| 837 | [ ] | Storage and lifecycle: format bytes with units and precision |
| 838 | [ ] | Storage and lifecycle: add resume only if the transport supports it |
| 839 | [ ] | Storage and lifecycle: show a duplicate notice with the existing record |
| 840 | [ ] | Storage and lifecycle: explain quota limits before the request |
| 841 | [ ] | Storage and lifecycle: show allowed formats and the size cap near the picker |
| 842 | [ ] | Storage and lifecycle: prompt for an admin token when required |
| 843 | [ ] | Storage and lifecycle: write an audit event for the change |
| 844 | [ ] | Storage and lifecycle: keep a backup before overwriting state |
| 845 | [ ] | Storage and lifecycle: return 429 with a retry hint |
| 846 | [ ] | Storage and lifecycle: add a restrictive CSP and framing headers |
| 847 | [ ] | Storage and lifecycle: add an offline or cached fallback |
| 848 | [ ] | Storage and lifecycle: add print styles for dossiers |
| 849 | [ ] | Storage and lifecycle: support a light theme alongside obsidian |
| 850 | [ ] | Storage and lifecycle: honor prefers-reduced-motion |
| 851 | [ ] | Storage and lifecycle: lazy-load below-the-fold media |
| 852 | [ ] | Storage and lifecycle: prefetch likely next pages |
| 853 | [ ] | Storage and lifecycle: add an error boundary with a recovery path |
| 854 | [ ] | Storage and lifecycle: ask for consent before analytics |
| 855 | [ ] | Storage and lifecycle: show a cookie or privacy notice |
| 856 | [ ] | Storage and lifecycle: add a report or takedown control |
| 857 | [ ] | Storage and lifecycle: add a moderation review queue |
| 858 | [ ] | Storage and lifecycle: document the licensing and takedown path |
| 859 | [ ] | Storage and lifecycle: show a version or build stamp |
| 860 | [ ] | Storage and lifecycle: add gold glitter descending sparkles in the background behind content |
| 861 | [ ] | Storage and lifecycle: keep the gold-on-black obsidian palette canonical across every surface |
| 862 | [ ] | BitTorrent metadata: add a skeleton loading state |
| 863 | [ ] | BitTorrent metadata: add an empty state with a next action |
| 864 | [ ] | BitTorrent metadata: add a keyboard shortcut |
| 865 | [ ] | BitTorrent metadata: add a tooltip that explains the action |
| 866 | [ ] | BitTorrent metadata: add a filter chip |
| 867 | [ ] | BitTorrent metadata: add a secondary sort control |
| 868 | [ ] | BitTorrent metadata: add paginated loading |
| 869 | [ ] | BitTorrent metadata: add a copy-to-clipboard control |
| 870 | [ ] | BitTorrent metadata: add a shareable link |
| 871 | [ ] | BitTorrent metadata: check contrast for every state |
| 872 | [ ] | BitTorrent metadata: add a visible focus ring |
| 873 | [ ] | BitTorrent metadata: add an accessible name to the icon |
| 874 | [ ] | BitTorrent metadata: add a skeleton matching the final dimensions |
| 875 | [ ] | BitTorrent metadata: add a retry action that keeps user input |
| 876 | [ ] | BitTorrent metadata: add a cancel action |
| 877 | [ ] | BitTorrent metadata: add an estimated time remaining |
| 878 | [ ] | BitTorrent metadata: format bytes with units and precision |
| 879 | [ ] | BitTorrent metadata: add resume only if the transport supports it |
| 880 | [ ] | BitTorrent metadata: show a duplicate notice with the existing record |
| 881 | [ ] | BitTorrent metadata: explain quota limits before the request |
| 882 | [ ] | BitTorrent metadata: show allowed formats and the size cap near the picker |
| 883 | [ ] | BitTorrent metadata: prompt for an admin token when required |
| 884 | [ ] | BitTorrent metadata: write an audit event for the change |
| 885 | [ ] | BitTorrent metadata: keep a backup before overwriting state |
| 886 | [ ] | BitTorrent metadata: return 429 with a retry hint |
| 887 | [ ] | BitTorrent metadata: add a restrictive CSP and framing headers |
| 888 | [ ] | BitTorrent metadata: add an offline or cached fallback |
| 889 | [ ] | BitTorrent metadata: add print styles for dossiers |
| 890 | [ ] | BitTorrent metadata: support a light theme alongside obsidian |
| 891 | [ ] | BitTorrent metadata: honor prefers-reduced-motion |
| 892 | [ ] | BitTorrent metadata: lazy-load below-the-fold media |
| 893 | [ ] | BitTorrent metadata: prefetch likely next pages |
| 894 | [ ] | BitTorrent metadata: add an error boundary with a recovery path |
| 895 | [ ] | BitTorrent metadata: ask for consent before analytics |
| 896 | [ ] | BitTorrent metadata: show a cookie or privacy notice |
| 897 | [ ] | BitTorrent metadata: add a report or takedown control |
| 898 | [ ] | BitTorrent metadata: add a moderation review queue |
| 899 | [ ] | BitTorrent metadata: document the licensing and takedown path |
| 900 | [ ] | BitTorrent metadata: show a version or build stamp |
| 901 | [ ] | BitTorrent metadata: add gold glitter descending sparkles in the background behind content |
| 902 | [ ] | BitTorrent metadata: keep the gold-on-black obsidian palette canonical across every surface |
| 903 | [ ] | API and developer experience: add a skeleton loading state |
| 904 | [ ] | API and developer experience: add an empty state with a next action |
| 905 | [ ] | API and developer experience: add a keyboard shortcut |
| 906 | [ ] | API and developer experience: add a tooltip that explains the action |
| 907 | [ ] | API and developer experience: add a filter chip |
| 908 | [ ] | API and developer experience: add a secondary sort control |
| 909 | [ ] | API and developer experience: add paginated loading |
| 910 | [ ] | API and developer experience: add a copy-to-clipboard control |
| 911 | [ ] | API and developer experience: add a shareable link |
| 912 | [ ] | API and developer experience: check contrast for every state |
| 913 | [ ] | API and developer experience: add a visible focus ring |
| 914 | [ ] | API and developer experience: add an accessible name to the icon |
| 915 | [ ] | API and developer experience: add a skeleton matching the final dimensions |
| 916 | [ ] | API and developer experience: add a retry action that keeps user input |
| 917 | [ ] | API and developer experience: add a cancel action |
| 918 | [ ] | API and developer experience: add an estimated time remaining |
| 919 | [ ] | API and developer experience: format bytes with units and precision |
| 920 | [ ] | API and developer experience: add resume only if the transport supports it |
| 921 | [ ] | API and developer experience: show a duplicate notice with the existing record |
| 922 | [ ] | API and developer experience: explain quota limits before the request |
| 923 | [ ] | API and developer experience: show allowed formats and the size cap near the picker |
| 924 | [ ] | API and developer experience: prompt for an admin token when required |
| 925 | [ ] | API and developer experience: write an audit event for the change |
| 926 | [ ] | API and developer experience: keep a backup before overwriting state |
| 927 | [ ] | API and developer experience: return 429 with a retry hint |
| 928 | [ ] | API and developer experience: add a restrictive CSP and framing headers |
| 929 | [ ] | API and developer experience: add an offline or cached fallback |
| 930 | [ ] | API and developer experience: add print styles for dossiers |
| 931 | [ ] | API and developer experience: support a light theme alongside obsidian |
| 932 | [ ] | API and developer experience: honor prefers-reduced-motion |
| 933 | [ ] | API and developer experience: lazy-load below-the-fold media |
| 934 | [ ] | API and developer experience: prefetch likely next pages |
| 935 | [ ] | API and developer experience: add an error boundary with a recovery path |
| 936 | [ ] | API and developer experience: ask for consent before analytics |
| 937 | [ ] | API and developer experience: show a cookie or privacy notice |
| 938 | [ ] | API and developer experience: add a report or takedown control |
| 939 | [ ] | API and developer experience: add a moderation review queue |
| 940 | [ ] | API and developer experience: document the licensing and takedown path |
| 941 | [ ] | API and developer experience: show a version or build stamp |
| 942 | [ ] | API and developer experience: add gold glitter descending sparkles in the background behind content |
| 943 | [ ] | API and developer experience: keep the gold-on-black obsidian palette canonical across every surface |
| 944 | [ ] | Onboarding and documentation: add a skeleton loading state |
| 945 | [ ] | Onboarding and documentation: add an empty state with a next action |
| 946 | [ ] | Onboarding and documentation: add a keyboard shortcut |
| 947 | [ ] | Onboarding and documentation: add a tooltip that explains the action |
| 948 | [ ] | Onboarding and documentation: add a filter chip |
| 949 | [ ] | Onboarding and documentation: add a secondary sort control |
| 950 | [ ] | Onboarding and documentation: add paginated loading |
| 951 | [ ] | Onboarding and documentation: add a copy-to-clipboard control |
| 952 | [ ] | Onboarding and documentation: add a shareable link |
| 953 | [ ] | Onboarding and documentation: check contrast for every state |
| 954 | [ ] | Onboarding and documentation: add a visible focus ring |
| 955 | [ ] | Onboarding and documentation: add an accessible name to the icon |
| 956 | [ ] | Onboarding and documentation: add a skeleton matching the final dimensions |
| 957 | [ ] | Onboarding and documentation: add a retry action that keeps user input |
| 958 | [ ] | Onboarding and documentation: add a cancel action |
| 959 | [ ] | Onboarding and documentation: add an estimated time remaining |
| 960 | [ ] | Onboarding and documentation: format bytes with units and precision |
| 961 | [ ] | Onboarding and documentation: add resume only if the transport supports it |
| 962 | [ ] | Onboarding and documentation: show a duplicate notice with the existing record |
| 963 | [ ] | Onboarding and documentation: explain quota limits before the request |
| 964 | [ ] | Onboarding and documentation: show allowed formats and the size cap near the picker |
| 965 | [ ] | Onboarding and documentation: prompt for an admin token when required |
| 966 | [ ] | Onboarding and documentation: write an audit event for the change |
| 967 | [ ] | Onboarding and documentation: keep a backup before overwriting state |
| 968 | [ ] | Onboarding and documentation: return 429 with a retry hint |
| 969 | [ ] | Onboarding and documentation: add a restrictive CSP and framing headers |
| 970 | [ ] | Onboarding and documentation: add an offline or cached fallback |
| 971 | [ ] | Onboarding and documentation: add print styles for dossiers |
| 972 | [ ] | Onboarding and documentation: support a light theme alongside obsidian |
| 973 | [ ] | Onboarding and documentation: honor prefers-reduced-motion |
| 974 | [ ] | Onboarding and documentation: lazy-load below-the-fold media |
| 975 | [ ] | Onboarding and documentation: prefetch likely next pages |
| 976 | [ ] | Onboarding and documentation: add an error boundary with a recovery path |
| 977 | [ ] | Onboarding and documentation: ask for consent before analytics |
| 978 | [ ] | Onboarding and documentation: show a cookie or privacy notice |
| 979 | [ ] | Onboarding and documentation: add a report or takedown control |
| 980 | [ ] | Onboarding and documentation: add a moderation review queue |
| 981 | [ ] | Onboarding and documentation: document the licensing and takedown path |
| 982 | [ ] | Onboarding and documentation: show a version or build stamp |
| 983 | [ ] | Onboarding and documentation: add gold glitter descending sparkles in the background behind content |
| 984 | [ ] | Onboarding and documentation: keep the gold-on-black obsidian palette canonical across every surface |
| 985 | [ ] | Trust, provenance, and moderation: add a skeleton loading state |
| 986 | [ ] | Trust, provenance, and moderation: add an empty state with a next action |
| 987 | [ ] | Trust, provenance, and moderation: add a keyboard shortcut |
| 988 | [ ] | Trust, provenance, and moderation: add a tooltip that explains the action |
| 989 | [ ] | Trust, provenance, and moderation: add a filter chip |
| 990 | [ ] | Trust, provenance, and moderation: add a secondary sort control |
| 991 | [ ] | Trust, provenance, and moderation: add paginated loading |
| 992 | [ ] | Trust, provenance, and moderation: add a copy-to-clipboard control |
| 993 | [ ] | Trust, provenance, and moderation: add a shareable link |
| 994 | [ ] | Trust, provenance, and moderation: check contrast for every state |
| 995 | [ ] | Trust, provenance, and moderation: add a visible focus ring |
| 996 | [ ] | Trust, provenance, and moderation: add an accessible name to the icon |
| 997 | [ ] | Trust, provenance, and moderation: add a skeleton matching the final dimensions |
| 998 | [ ] | Trust, provenance, and moderation: add a retry action that keeps user input |
| 999 | [ ] | Trust, provenance, and moderation: add a cancel action |
| 1000 | [ ] | Trust, provenance, and moderation: add an estimated time remaining |
