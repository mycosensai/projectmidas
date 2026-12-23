# Project Midas — 100-point improvement backlog

Status key: `[x]` implemented and verified locally · `[ ]` planned / not built.

## Interface (1–35)

1. [x] Responsive gold/obsidian layout with mobile menu.
2. [x] Consistent type scale and mono labels across pages.
3. [x] Skeleton loaders while the catalog syncs.
4. [x] Empty states for no results, offline API, and missing records.
5. [x] Toast notifications for actions and errors.
6. [x] Visible focus rings and keyboard-accessible controls.
7. [x] `prefers-reduced-motion` support.
8. [x] Custom 404 page instead of a bare server error.
9. [x] Favicon and `robots.txt` (disables indexing of API/admin).
10. [x] Result counter and pagination/load-more.
11. [x] Filters for format, license, and status.
12. [x] Debounced search and shareable URL query state.
13. [x] New-upload badge and uploader/date/file metadata on dossiers.
14. [x] Copy-to-clipboard for SHA-256 and info hashes.
15. [x] Admin token prompt when the server requires one.
16. [x] Upload progress bar with percentage and cancel control.
17. [x] Client-side type/size checks before upload.
18. [x] Deduplication feedback ("already in catalog").
19. [x] Draft metadata persistence in `localStorage`.
20. [x] Drag-and-drop dropzone with focus and visual state.
21. [x] Stats strip on the overview page.
22. [x] Clear "no weights attached" messaging for demo records.
23. [ ] Light/dark theme switch (currently fixed obsidian).
24. [ ] Command palette / quick search (Ctrl+K).
25. [ ] Comparison view for two model records.
26. [ ] Saved searches and recent filters.
27. [ ] Accessible data tables for the admin event log.
28. [ ] Print-friendly dossier stylesheet.
29. [ ] Image/icons inlined to avoid third-party requests.
30. [ ] Skeleton variants for dossier and admin loading.
31. [ ] Breadcrumbs and clearer page titles per view.
32. [ ] Hover/focus states on every interactive element.
33. [ ] Error boundaries with retry actions instead of bare text.
34. [ ] Onboarding tooltip for first-time uploaders.
35. [ ] Performance pass: defer non-critical scripts and inline critical CSS.

## Functionality (36–70)

36. [x] Streaming uploads with per-file size cap.
37. [x] SHA-256 computed during the upload stream.
38. [x] BitTorrent v1 descriptor generation for uploads.
39. [x] Direct attachment download with correct filename.
40. [x] Deduplication by SHA-256 (re-upload returns the original record).
41. [x] Format allowlist with pickle-based checkpoint refusal.
42. [x] Magic-byte validation for GGUF, safetensors, NPY, and NPZ.
43. [x] `/api/model/<id>` single-record endpoint.
44. [x] `/api/stats` aggregate endpoint.
45. [x] `/api/search` with filters, limit, and offset.
46. [x] Per-IP upload rate limit (429).
47. [x] Admin token protection for `/api/admin` and settings updates.
48. [x] Atomic state writes with a `.bak` backup.
49. [x] Orphan cleanup when a duplicate upload is detected.
50. [ ] Chunked/resumable uploads for very large files.
51. [ ] Parallel chunk uploads with retry.
52. [ ] Presigned direct-to-storage uploads (when moved off-disk).
53. [ ] Virus/malware scanning hook with quarantine state.
54. [ ] License metadata validation against a known-license list.
55. [ ] Source URL reachability check (manual or background).
56. [ ] Automatic format/architecture detection from headers.
57. [ ] Model file inspection (tensor count, size, dtype summary) for safetensors/GGUF.
58. [ ] Torrent creation with configurable piece size and comment.
59. [ ] Real seeding/leeching integration with a BitTorrent client.
60. [ ] Peer/swarm counters and health signals (aggregate only).
61. [ ] Forum reporting/moderation actions.
62. [ ] Rate limiting for forum posts and registration.
63. [ ] Email/takedown notification workflow.
64. [ ] Audit log with actor, action, and immutable timestamps.
65. [ ] Backup/restore command for the JSON state.
66. [ ] Data migration/versioning for schema changes.
67. [ ] Config file support (`midas.toml`) alongside env vars.
68. [ ] Systemd/launchd service unit and healthcheck endpoint.
69. [ ] Reverse-proxy examples (Caddy/nginx) with TLS notes.
70. [ ] Optional VPN egress check and kill-switch status panel.

## Robustness / security (71–90)

71. [x] Security headers: nosniff, frame deny, referrer policy, permissions policy, COOP.
72. [x] Path traversal guard for static files and model folders.
73. [x] Filename sanitization and extension allowlist on upload.
74. [x] Request size limits and JSON body cap.
75. [x] Proper 400/401/403/404/413/429 responses with JSON errors.
76. [x] No secrets in the repository; documented token via env var.
77. [x] Cached-state writes protected by locks.
78. [ ] CSRF/CSRF-token review for cookie-based sessions.
79. [ ] Authentication for catalog writes beyond the current local-only model.
80. [ ] Per-user quotas and abuse detection.
81. [ ] Content disarm and sandboxing for uploaded archives (if ever accepted).
82. [ ] Dependency scanning and pinned lockfiles for Python/Node/Rust/Java.
83. [ ] Structured logs with rotation and redaction.
84. [ ] Panic/error handling that never leaves partial `.part` files.
85. [ ] Crash recovery for interrupted uploads.
86. [ ] Stress test with concurrent uploads and dedupe races.
87. [ ] Fuzz the bencode/torrent writer and parser.
88. [ ] TLS and HSTS guidance for any public deployment.
89. [ ] Privacy policy/cookie disclosure for real hosting.
90. [ ] Threat model document covering anonymity and IP exposure.

## Docs / ops (91–100)

91. [x] README run instructions and upload API contract.
92. [x] This backlog with implemented vs planned status.
93. [ ] Architecture diagram (C4-style) in docs/.
94. [ ] Screenshots/GIF of the upload flow.
95. [ ] Troubleshooting guide for port, quota, and permission errors.
96. [ ] Changelog and versioning scheme.
97. [ ] Test matrix for Python/Java/Rust/CI.
98. [ ] GitHub Actions workflow: lint, test, build Java/Rust.
99. [ ] Release notes and migration steps for the JSON state format.
100. [ ] Explicit deployment checklist (auth, TLS, VPN, backups, moderation) before any public exposure.
