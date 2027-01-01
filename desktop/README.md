# Midas Mesh Desktop (Windows x64)

Electron app that runs the Midas Mesh server locally: the Worker (wrangler dev --local with persisted D1/R2), the private tracker, the seeder and optionally Ollama. Nothing is deployed to Cloudflare.

## Build (Linux)

1. Put the Windows runtime in `runtime-win/`: `node/` (portable Node win-x64), `tools/node_modules/` (wrangler with win32 workerd and esbuild), `repo/` (worker, selfhost, scripts), optionally `ollama/OllamaSetup.exe`.
2. `npm install`
3. `npm test`
4. `npx electron-builder --win --x64` gives the NSIS installer and the portable exe.

Linux smoke test: `MIDAS_DATA_DIR=/tmp/midas-desk xvfb-run -a npx electron . --smoke`

## Runtime layout

Data lives in `%ProgramData%\MidasMesh` (same as setup-windows.ps1): `config.env`, `repo\worker\.dev.vars` (admin PBKDF2 hash only), `state\`, `models\`, `logs\`.
