# Midas Mesh self-host (cyberdash)

Runs the whole Midas Mesh stack on your own PC: the Worker (website, catalog, accounts, admin panel, private tracker with HTTP announce and /ws), a local SQLite D1 database, local R2 storage, a seeder for local model files, and Ollama for inference. Nothing is deployed to Cloudflare.

| Port | Service |
|---|---|
| 8790 | Midas Mesh website, API, admin panel, tracker (/announce, /scrape, /ws) |
| 6881 | BitTorrent TCP seed for local model files |
| 6882 | HTTP web seed for local model files (the Android app downloads through web seeds) |
| 11434 | Ollama API |
| 22 | SSH |

## Windows (cyberdash, run PowerShell as Administrator)

The repo is public, so this downloads and runs the script in one line:

    irm https://raw.githubusercontent.com/mycosensai/projectmidas/feat/midas-mesh-v1/selfhost/setup-windows.ps1 -OutFile $env:TEMP\setup-windows.ps1; powershell -ExecutionPolicy Bypass -File $env:TEMP\setup-windows.ps1

If the repo is ever made private, use GitHub CLI instead:

    winget install --id GitHub.cli -e; gh auth login; gh api "repos/mycosensai/projectmidas/contents/selfhost/setup-windows.ps1?ref=feat/midas-mesh-v1" -H "Accept: application/vnd.github.raw" > $env:TEMP\setup-windows.ps1; powershell -ExecutionPolicy Bypass -File $env:TEMP\setup-windows.ps1

Or from a clone:

    gh repo clone mycosensai/projectmidas -- --branch feat/midas-mesh-v1
    cd projectmidas
    powershell -ExecutionPolicy Bypass -File .\selfhost\setup-windows.ps1

The script asks for the admin password twice (hidden input) and stores only its PBKDF2-SHA256 hash (210,000 iterations, random salt) in worker\.dev.vars. It also asks which Ollama models to pull (default smollm2:135m).

Options: -SkipTailscale -SkipFirewall -SkipOllama -SkipSeed -NoServices -TailscaleServe -ResetAdmin -AdminPasswordFile PATH -RepoDir PATH

Health check:

    powershell -ExecutionPolicy Bypass -File $env:ProgramData\MidasMesh\repo\selfhost\healthcheck.ps1

Data lives in C:\ProgramData\MidasMesh (state\ = local D1 and R2, models\ = files to seed, logs\, config.env). Auto-start uses scheduled tasks "MidasMesh Worker", "MidasMesh Seeder" and "MidasMesh Ollama" (SYSTEM, at startup).

## Linux (Ubuntu/Debian, run with sudo)

    curl -fsSL https://raw.githubusercontent.com/mycosensai/projectmidas/feat/midas-mesh-v1/selfhost/setup-linux.sh -o /tmp/setup-linux.sh && sudo bash /tmp/setup-linux.sh

Private repo alternative:

    gh auth login && gh api "repos/mycosensai/projectmidas/contents/selfhost/setup-linux.sh?ref=feat/midas-mesh-v1" -H "Accept: application/vnd.github.raw" > /tmp/setup-linux.sh && sudo bash /tmp/setup-linux.sh

Options: --skip-tailscale --skip-firewall --skip-ollama --skip-seed --no-services --tailscale-serve --reset-admin --admin-password-file PATH --repo-dir PATH

Health check:

    sudo bash /opt/midas-mesh/selfhost/healthcheck.sh

Data lives in /var/lib/midas-mesh, the checkout in /opt/midas-mesh. Services: midas-mesh.service and midas-mesh-seeder.service (systemd). Logs: journalctl -u midas-mesh -u midas-mesh-seeder -f

## What the setup does

1. Installs Git and Node.js LTS if missing, and wrangler into a local npm prefix.
2. Clones or updates mycosensai/projectmidas branch feat/midas-mesh-v1.
3. Creates the data folders, including local R2 storage, and config.env with randomly generated seeder credentials and a session secret.
4. Prompts for the admin password and stores only the PBKDF2 hash as ADMIN_PASSWORD_HASH in worker/.dev.vars (mode 600, gitignored).
5. Applies all local D1 migrations with wrangler d1 migrations apply --local --persist-to.
6. Starts wrangler dev --ip 0.0.0.0 --port 8790 --local --persist-to as an auto-start service.
7. Seeds the starter catalog.
8. Installs Ollama, sets OLLAMA_HOST=0.0.0.0:11434, pulls the chosen models.
9. Starts the seeder, which publishes model files from the models folder, serves them over web seed and BitTorrent, announces to the tracker, and imports .gguf files into Ollama.
10. Checks Tailscale, enables OpenSSH Server on Windows (tailscale up --ssh on Linux), and opens the ports only to 100.64.0.0/10 and the detected LAN subnet.

## Add local models

Copy model files (.gguf, .safetensors, .onnx, .bin, .pt, .pth, ...) into the models folder:

- Windows: C:\ProgramData\MidasMesh\models
- Linux: /var/lib/midas-mesh/models

The seeder rescans every 60 seconds. Each file is published as cyberdash/<name> after the normal swarm security audit. GGUF files are also imported into Ollama as midas-<name>; run them with ollama run midas-<name> or call http://cyberdash.tailc1349b.ts.net:11434/api/generate.

Catalog entries imported from Hugging Face keep Hugging Face as their web seed. To serve a model from cyberdash, put the file in the models folder.

## Use it remotely

- LAN: http://<LAN IP>:8790/
- Tailnet: http://100.116.214.10:8790/ or http://cyberdash.tailc1349b.ts.net:8790/
- HTTPS on the tailnet (optional): rerun setup with -TailscaleServe or --tailscale-serve, then use the https://cyberdash.tailc1349b.ts.net URL it prints.
- Ollama: http://cyberdash.tailc1349b.ts.net:11434

The health check prints the LAN and tailnet URLs.

## Android app

The app already has a server URL setting. Open "Active Swarms & Settings", set "Registry & Tracker API URL" to http://cyberdash.tailc1349b.ts.net:8790 (or the LAN URL), and tap "Save Engine Settings". Create an account or sign in. No app rebuild is needed.

## Admin

Click the small Admin link in the website footer and enter the admin password. To change the password, rerun setup with -ResetAdmin or --reset-admin.

## Notes

- wrangler dev is Cloudflare's local development runtime. It is fine for personal LAN and tailnet use, but it is not hardened for public internet exposure. Keep the firewall rules in place.
- Secrets stay on the machine: worker/.dev.vars and config.env. Never commit them.

## Windows x64 bundle

MidasMesh-Windows-x64.zip contains the repo snapshot, portable Node.js LTS win-x64, wrangler with win32-x64 binaries, and OllamaSetup.exe. Extract it and double-click Install-MidasMesh.cmd. It self-elevates and runs setup-windows.ps1 -Offline -BundleDir, using the bundled Node instead of winget and falling back to downloads if a bundled part is missing. Start-MidasMesh.cmd, Stop-MidasMesh.cmd and Health-MidasMesh.cmd control and check the stack. The launcher scripts are kept in selfhost/windows-bundle/.

## Port 8790 (changed from 8787)

The default `MIDAS_PORT` is now **8790**, because port 8787 on cyberdash is used by Agorasgard Office. Set `MIDAS_PORT` to choose another port. An existing `config.env` that still says `MIDAS_PORT=8787` is moved to 8790 automatically.

If the chosen port is used by another program, setup and start pick the next free port, save it to `config.env` as `MIDAS_PORT`, and print it. Midas Mesh never stops a process just because it owns a port. Stop only stops the Midas Mesh scheduled tasks/services and processes started from the Midas Mesh data folder. An Ollama that is already running is reused and never stopped by setup.

Android app v1.3.1 defaults to http://cyberdash.tailc1349b.ts.net:8790. An app that saved the old default http://cyberdash.tailc1349b.ts.net:8787 switches to the new default on upgrade; any other saved URL is kept.
