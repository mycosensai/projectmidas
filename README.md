# Project Midas — local prototype

A license-aware catalog and opt-in BitTorrent mirroring proof-of-concept.

## Run locally

Requires Node.js 20+. `npm start` starts the web app at http://127.0.0.1:8787. State is in `data/midas.sqlite.json` (JSON in this prototype); models are NOT automatically downloaded or shared.

- `/` — project explainer and node map (illustrative, browser-generated points; not live geolocation).
- `/catalog` — public listing/forum, local search and detail pages.
- `/admin` — local admin overview and operational controls. In this prototype controls affect local app settings only and are not an authentication boundary; do not expose this port to the internet.
- `/api/health`, `/api/catalog`, `/api/admin` — inspect API.

## Add a model locally

1. Copy legally redistributable model files into a directory.
2. Start the server and open `/catalog`.
3. Use **Register local model folder** to submit an absolute local path. This prototype does not accept uploads and does not download the path's contents over HTTP. It generates a v1 torrent and piece hashes for files on disk.
4. Review the license, source, and provenance fields before publishing the listing.

**Important:** this first slice does not initiate a BitTorrent transfer or publicly announce the torrent. The preceding local seed/leech experiment is in `../model-seed`; the web prototype only generates metadata. Public seeding requires a tracker/DHT-capable client, a model directory the process can read, egress/port configuration, a tested VPN kill switch, and user opt-in. No admin toggle can replace those host/network prerequisites.

## Anonymous mode

Read-only catalog browsing needs no account. Posting and changes in this prototype are local and unprotected; it is not safe to run on a public interface. Real anonymous participation would still expose network metadata to a tracker/peer unless routed correctly; do not promise anonymity. Add rate limits, moderation/abuse reporting, CSRF defenses, authentication for admin, signed manifests, backups, logs policy, and threat-model review before deployment.

## Scope

The request for "1,000 features" is converted into a small, testable first slice rather than a giant unverified feature dump. No claims of legal, anonymity, security, live map, or production readiness are made. Only list models whose licenses permit redistribution; maintain takedown/contact process and provenance. Do not list leaked or access-controlled weights.
