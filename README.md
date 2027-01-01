# Midas Mesh v1.0.0

Open AI Model BitTorrent Network: a Pirate Bay style index and peer-to-peer distribution network exclusively for openly licensed, redistributable AI models (LLMs, embeddings, speech, vision, adapters). Strictly zero copyright infringement or piracy.

## Architecture

- `worker/`: Cloudflare Worker + D1 catalog + R2 `.torrent` storage + Durable Object BitTorrent tracker (`/announce` BEP 3 HTTP, `/scrape` BEP 48 HTTP, `/ws` WebTorrent WebSocket tracker) + Gold-on-Obsidian TPB-style web app UI.
- `android/`: Native Android app (`com.ratchetkrewelabs.midasmesh`, v1.0.0) with a native Java BitTorrent v1/v2 hybrid engine (HTTP announce/scrape, TCP peer wire leecher + `ServerSocket` seeder, BEP 19 HTTP web seed fallback, SHA-1/SHA-256 piece verification, pause/resume, bandwidth limits, target seed ratio, local model library) and the Midas Mesh Gold-on-Obsidian UI.
- `scripts/seed-catalog.mjs`: Seeds 20 openly licensed models with real Hugging Face SHA-256 manifests and BEP 19 web seeds.
- `scripts/e2e-test.mjs`: End-to-end verification of license gates, tracker announce/scrape, BEP 19 web seed download, and two-peer TCP BitTorrent swarm transfer with piece hash verification.

## No-Piracy Safeguards

1. Mandatory verified redistributable license allowlist (Apache-2.0, MIT, BSD, CC-BY, CC0, OpenRAIL, Llama/Gemma/Qwen/DeepSeek community licenses).
2. Live Hugging Face API verification rejecting gated, private, or unlicensed repos.
3. Strict model-only file extension allowlist blocking media, executables, archives, and non-model content.
4. SHA-256 and infohash blocklist + takedown reporting endpoint and policy page.

## Local Development & Testing

```bash
cd worker
npx wrangler d1 migrations apply midas-mesh-db --local
npx wrangler dev --port 8790 --local
# In another shell:
node ../scripts/seed-catalog.mjs
node ../scripts/e2e-test.mjs
```

## Building the Android APK

```bash
bash android/build-apk.sh
# Outputs artifacts/MidasMesh-v1.0.0.apk and artifacts/MidasMesh-v1.0.0-apk.zip
```

## v1.2.0 administration

The Admin link in the footer opens a hidden administration panel on both the website and Android app. See DEPLOY.md for local setup and the deployment plan.
