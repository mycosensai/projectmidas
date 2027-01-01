#!/usr/bin/env bash
# Midas Mesh self-host setup for Ubuntu/Debian. Idempotent. Run with sudo.
# Nothing is deployed to Cloudflare; the Worker runs locally with wrangler dev --local.
#
# Options:
#   --skip-tailscale     do not check/configure Tailscale
#   --skip-firewall      do not change firewall rules
#   --skip-ollama        do not install/configure Ollama
#   --skip-seed          do not seed the starter catalog
#   --no-services        do not install/start systemd services (start manually)
#   --tailscale-serve    also enable tailscale serve (HTTPS on the tailnet) for the MIDAS_PORT port
#   --reset-admin        prompt for a new admin password even if one is configured
#   --admin-password-file PATH   read the admin password from a file (non-interactive)
#   --repo-dir PATH      use an existing checkout instead of cloning
set -euo pipefail

SKIP_TAILSCALE=0; SKIP_FIREWALL=0; SKIP_OLLAMA=0; SKIP_SEED=0; NO_SERVICES=0; TS_SERVE=0; RESET_ADMIN=0
ADMIN_PW_FILE=""; REPO_DIR_OPT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --skip-tailscale) SKIP_TAILSCALE=1 ;;
    --skip-firewall) SKIP_FIREWALL=1 ;;
    --skip-ollama) SKIP_OLLAMA=1 ;;
    --skip-seed) SKIP_SEED=1 ;;
    --no-services) NO_SERVICES=1 ;;
    --tailscale-serve) TS_SERVE=1 ;;
    --reset-admin) RESET_ADMIN=1 ;;
    --admin-password-file) ADMIN_PW_FILE="$2"; shift ;;
    --repo-dir) REPO_DIR_OPT="$2"; shift ;;
    -h|--help) sed -n '2,16p' "$0"; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

if [ "$(id -u)" -ne 0 ]; then echo "Please run as root: sudo bash $0" >&2; exit 1; fi
RUN_USER="${SUDO_USER:-root}"

REPO_URL="${MIDAS_REPO_URL:-https://github.com/mycosensai/projectmidas.git}"
BRANCH="${MIDAS_BRANCH:-feat/midas-mesh-v1}"
INSTALL_DIR="${MIDAS_INSTALL_DIR:-/opt/midas-mesh}"
DATA_DIR="${MIDAS_DATA_DIR:-/var/lib/midas-mesh}"
PORT="${MIDAS_PORT:-}"   # empty: saved config, else default 8790
BT_PORT="${MIDAS_TORRENT_PORT:-6881}"
WEBSEED_PORT="${MIDAS_WEBSEED_PORT:-6882}"
OLLAMA_MODELS="${MIDAS_OLLAMA_MODELS:-}"
CONFIG="$DATA_DIR/config.env"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

say() { printf '\n== %s\n' "$*"; }
ask_yes() { # ask_yes "question" default(y/n)
  local q="$1" d="${2:-y}" a=""
  if [ ! -t 0 ]; then [ "$d" = y ]; return; fi
  read -r -p "$q [$( [ "$d" = y ] && echo Y/n || echo y/N )] " a || true
  a="${a:-$d}"; [[ "$a" =~ ^[Yy] ]]
}


# ---------- port selection (never kills other programs) ----------
DEFAULT_MIDAS_PORT=8790
port_busy() { # true if something listens on TCP port $1
  if command -v ss >/dev/null 2>&1; then ss -ltnH 2>/dev/null | awk '{print $4}' | grep -Eq "[:.]$1\$"; return; fi
  (exec 3<>/dev/tcp/127.0.0.1/$1) 2>/dev/null
}
is_midas_worker() { curl -fsS -m 3 "http://127.0.0.1:$1/api/health" 2>/dev/null | grep -q '"name":"Midas Mesh"'; }
is_midas_seeder() {
  curl -fsS -m 3 "http://127.0.0.1:$1/health" 2>/dev/null | grep -q '"published"' && return 0
  # BitTorrent port has no HTTP: ours if the listener's command line is our seeder.mjs
  local pid
  for pid in $(ss -ltnpH 2>/dev/null | awk -v p="$1" '$4 ~ "[:.]"p"$"' | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u); do
    tr '\0' ' ' < "/proc/$pid/cmdline" 2>/dev/null | grep -q 'seeder\.mjs' && return 0
  done
  return 1
}
# pick_port START KIND(worker|seeder) -> prints a port that is free or already served by Midas Mesh
pick_port() {
  local p="$1" kind="$2" n=0
  while [ $n -lt 200 ]; do
    case "$p" in 6881|6882|11434) if [ "$kind" = worker ]; then p=$((p+1)); continue; fi ;; esac
    if [ "$kind" = seeder ] && [ "$p" = "$PORT" ]; then p=$((p+1)); continue; fi
    if ! port_busy "$p"; then echo "$p"; return; fi
    if [ "$kind" = worker ] && is_midas_worker "$p"; then echo "$p"; return; fi
    if [ "$kind" = seeder ] && is_midas_seeder "$p"; then echo "$p"; return; fi
    p=$((p+1)); n=$((n+1))
  done
  echo "No free port found near $1" >&2; exit 1
}

say "Midas Mesh self-host setup (Linux)"
echo "Install dir: $INSTALL_DIR   Data dir: $DATA_DIR   Service user: $RUN_USER"

# ---------- 1. dependencies ----------
say "Installing dependencies (git, curl, Node.js LTS)"
export DEBIAN_FRONTEND=noninteractive
need_pkgs=()
for p in git curl ca-certificates openssl; do command -v "$p" >/dev/null 2>&1 || need_pkgs+=("$p"); done
command -v git >/dev/null 2>&1 || true
if [ "${#need_pkgs[@]}" -gt 0 ] || ! command -v xz >/dev/null 2>&1; then
  apt-get update -y
  apt-get install -y "${need_pkgs[@]}" xz-utils
fi
node_major=0
if command -v node >/dev/null 2>&1; then node_major="$(node -p 'process.versions.node.split(".")[0]')"; fi
if [ "$node_major" -lt 20 ]; then
  arch="$(uname -m)"; case "$arch" in x86_64) narch=x64 ;; aarch64|arm64) narch=arm64 ;; *) echo "Unsupported arch $arch" >&2; exit 1 ;; esac
  ver="$(curl -fsSL https://nodejs.org/dist/index.json | grep -m1 -o '"version":"v22[^"]*"' | cut -d'"' -f4 || true)"
  [ -n "$ver" ] || ver="v22.12.0"
  echo "Installing Node.js $ver to /usr/local"
  curl -fsSL "https://nodejs.org/dist/$ver/node-$ver-linux-$narch.tar.xz" -o /tmp/node-lts.tar.xz
  tar -xJf /tmp/node-lts.tar.xz -C /usr/local --strip-components=1 --no-same-owner
  rm -f /tmp/node-lts.tar.xz
fi
echo "Node $(node -v), npm $(npm -v)"

# ---------- 2. repo ----------
say "Getting the Midas Mesh source ($BRANCH)"
if [ -n "$REPO_DIR_OPT" ]; then
  REPO_DIR="$(cd "$REPO_DIR_OPT" && pwd)"
elif [ -f "$SCRIPT_DIR/../worker/wrangler.toml" ] && [ "$SCRIPT_DIR" != "$INSTALL_DIR/selfhost" ]; then
  REPO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
else
  REPO_DIR="$INSTALL_DIR"
fi
if [ ! -f "$REPO_DIR/worker/wrangler.toml" ]; then
  mkdir -p "$(dirname "$REPO_DIR")"
  if ! git clone --branch "$BRANCH" "$REPO_URL" "$REPO_DIR" 2>/dev/null; then
    echo "git clone failed (private repo?). Trying GitHub CLI..."
    if command -v gh >/dev/null 2>&1; then gh repo clone mycosensai/projectmidas "$REPO_DIR" -- --branch "$BRANCH"
    else echo "Install GitHub CLI and run: gh auth login, then rerun this script." >&2; exit 1; fi
  fi
elif [ -d "$REPO_DIR/.git" ] && [ -z "$REPO_DIR_OPT" ]; then
  git -C "$REPO_DIR" fetch origin "$BRANCH" && git -C "$REPO_DIR" checkout "$BRANCH" && git -C "$REPO_DIR" pull --ff-only origin "$BRANCH" || echo "Could not update checkout; continuing with existing files."
fi
echo "Repo: $REPO_DIR"
SELF="$REPO_DIR/selfhost"
[ -f "$SELF/seeder.mjs" ] || SELF="$SCRIPT_DIR"

say "Installing wrangler (local npm prefix)"
mkdir -p "$INSTALL_DIR/tools"
if [ ! -x "$INSTALL_DIR/tools/node_modules/.bin/wrangler" ]; then
  npm install --prefix "$INSTALL_DIR/tools" --no-audit --no-fund wrangler@4 >/dev/null
fi
WRANGLER="$INSTALL_DIR/tools/node_modules/wrangler/bin/wrangler.js"
node "$WRANGLER" --version

# ---------- 3. data dirs, config ----------
say "Preparing local database, storage and config"
mkdir -p "$DATA_DIR/state" "$DATA_DIR/models" "$DATA_DIR/logs" "$DATA_DIR/r2"
chmod 750 "$DATA_DIR"
touch "$CONFIG"; chmod 600 "$CONFIG"
cfg_get() { grep -E "^$1=" "$CONFIG" 2>/dev/null | tail -n1 | cut -d= -f2- || true; }
cfg_set() { # key value
  local k="$1" v="$2"
  if grep -qE "^$k=" "$CONFIG"; then sed -i "s|^$k=.*|$k=$v|" "$CONFIG"; else echo "$k=$v" >> "$CONFIG"; fi
}
[ -n "$(cfg_get MIDAS_SEED_PASS)" ] || cfg_set MIDAS_SEED_PASS "$(openssl rand -hex 24)"
[ -n "$(cfg_get SESSION_SECRET)" ] || cfg_set SESSION_SECRET "$(openssl rand -hex 32)"
# Port: MIDAS_PORT env > saved config (old default 8787 moves to 8790) > 8790. Busy non-Midas port -> next free.
if [ -z "$PORT" ]; then
  PORT="$(cfg_get MIDAS_PORT)"
  if [ "$PORT" = "8787" ]; then echo "Saved MIDAS_PORT 8787 is now used by another service; moving Midas Mesh to $DEFAULT_MIDAS_PORT."; PORT="$DEFAULT_MIDAS_PORT"; fi
  [ -n "$PORT" ] || PORT="$DEFAULT_MIDAS_PORT"
fi
[ -n "${MIDAS_TORRENT_PORT:-}" ] || BT_PORT="$(cfg_get MIDAS_TORRENT_PORT)"; BT_PORT="${BT_PORT:-6881}"
[ -n "${MIDAS_WEBSEED_PORT:-}" ] || WEBSEED_PORT="$(cfg_get MIDAS_WEBSEED_PORT)"; WEBSEED_PORT="${WEBSEED_PORT:-6882}"
WANT_PORT="$PORT"
PORT="$(pick_port "$PORT" worker)"
[ "$PORT" = "$WANT_PORT" ] || echo "Port $WANT_PORT is used by another program; using MIDAS_PORT=$PORT instead (not stopping the other program)."
WANT_BT="$BT_PORT"; BT_PORT="$(pick_port "$BT_PORT" seeder)"
[ "$BT_PORT" = "$WANT_BT" ] || echo "BitTorrent port $WANT_BT is used by another program; using MIDAS_TORRENT_PORT=$BT_PORT instead."
WANT_WS="$WEBSEED_PORT"; WEBSEED_PORT="$(pick_port "$WEBSEED_PORT" seeder)"
[ "$WEBSEED_PORT" = "$WANT_WS" ] || echo "Web seed port $WANT_WS is used by another program; using MIDAS_WEBSEED_PORT=$WEBSEED_PORT instead."
echo "Midas Mesh port: $PORT (BitTorrent $BT_PORT, web seed $WEBSEED_PORT)"
cfg_set MIDAS_REPO_DIR "$REPO_DIR"
cfg_set MIDAS_DATA_DIR "$DATA_DIR"
cfg_set MIDAS_PORT "$PORT"
cfg_set MIDAS_TORRENT_PORT "$BT_PORT"
cfg_set MIDAS_WEBSEED_PORT "$WEBSEED_PORT"
cfg_set MIDAS_WEBSEED_DIR "$DATA_DIR/r2"
cfg_set MIDAS_MODELS_DIR "$DATA_DIR/models"
cfg_set MIDAS_STATE_DIR "$DATA_DIR/state"
cfg_set MIDAS_SEED_USER "cyberdash_seeder"
cfg_set MIDAS_URL "http://127.0.0.1:$PORT"
cfg_set MIDAS_SEEDER_STATE "$DATA_DIR/seeder-state.json"
[ -n "$(cfg_get MIDAS_OLLAMA_MODELS)" ] || cfg_set MIDAS_OLLAMA_MODELS "${OLLAMA_MODELS:-smollm2:135m}"
[ -n "$(cfg_get MIDAS_OLLAMA_IMPORT)" ] || cfg_set MIDAS_OLLAMA_IMPORT 1

LAN_IP="$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{for(i=1;i<=NF;i++) if ($i=="src") print $(i+1)}' | head -n1 || true)"
[ -n "$LAN_IP" ] || LAN_IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
cfg_set MIDAS_ADVERTISE_HOST "${LAN_IP:-127.0.0.1}"

# admin password -> PBKDF2 hash only
DEV_VARS="$REPO_DIR/worker/.dev.vars"
touch "$DEV_VARS"; chmod 600 "$DEV_VARS"
if [ "$RESET_ADMIN" -eq 1 ] || ! grep -q '^ADMIN_PASSWORD_HASH=' "$DEV_VARS"; then
  hash=""
  if [ -n "$ADMIN_PW_FILE" ]; then
    hash="$(node "$SELF/hash-admin.mjs" < "$ADMIN_PW_FILE")"
  elif [ -t 0 ]; then
    while :; do
      read -r -s -p "Choose the Midas Mesh admin password: " pw1; echo
      read -r -s -p "Repeat the admin password: " pw2; echo
      if [ -n "$pw1" ] && [ "$pw1" = "$pw2" ]; then break; fi
      echo "Passwords empty or do not match. Try again."
    done
    hash="$(printf '%s' "$pw1" | node "$SELF/hash-admin.mjs")"
    pw1=""; pw2=""
  else
    echo "No terminal for the admin password prompt. Rerun interactively or pass --admin-password-file." >&2
    exit 1
  fi
  grep -v '^ADMIN_PASSWORD_HASH=' "$DEV_VARS" > "$DEV_VARS.tmp" || true
  printf "ADMIN_PASSWORD_HASH='%s'\n" "$hash" >> "$DEV_VARS.tmp"
  mv "$DEV_VARS.tmp" "$DEV_VARS"; chmod 600 "$DEV_VARS"; hash=""
  echo "Admin password hash stored in worker/.dev.vars"
else
  echo "Admin password hash already configured (use --reset-admin to change)."
fi
if ! grep -q '^SESSION_SECRET=' "$DEV_VARS"; then printf "SESSION_SECRET='%s'\n" "$(cfg_get SESSION_SECRET)" >> "$DEV_VARS"; fi
chmod 600 "$DEV_VARS"
grep -qxF '.dev.vars' "$REPO_DIR/.gitignore" 2>/dev/null || echo "WARNING: .dev.vars is not listed in .gitignore" >&2

# ---------- 4. local D1 + migrations ----------
say "Applying local D1 migrations (SQLite under $DATA_DIR/state)"
cd "$REPO_DIR/worker"
CI=1 node "$WRANGLER" d1 migrations apply midas-mesh-db --local --persist-to "$DATA_DIR/state"
mkdir -p "$DATA_DIR/state/v3/r2"
ln -sfn "$DATA_DIR/state/v3/r2" "$DATA_DIR/r2/miniflare-r2" 2>/dev/null || true

chown -R "$RUN_USER" "$DATA_DIR" "$INSTALL_DIR/tools" 2>/dev/null || true
chown "$RUN_USER" "$DEV_VARS" 2>/dev/null || true

# ---------- 5. services ----------
NODE_BIN="$(command -v node)"
start_manual() {
  echo "Start manually:"
  echo "  set -a; . $CONFIG; set +a"
  echo "  cd $REPO_DIR/worker && node $WRANGLER dev --ip 0.0.0.0 --port $PORT --local --persist-to $DATA_DIR/state"
  echo "  node $SELF/seeder.mjs"
}
if [ "$NO_SERVICES" -eq 0 ] && command -v systemctl >/dev/null 2>&1 && [ -d /run/systemd/system ]; then
  say "Installing systemd services"
  cat > /etc/systemd/system/midas-mesh.service <<EOF
[Unit]
Description=Midas Mesh worker (local Cloudflare Worker runtime)
After=network-online.target
Wants=network-online.target

[Service]
User=$RUN_USER
WorkingDirectory=$REPO_DIR/worker
EnvironmentFile=$CONFIG
Environment=WRANGLER_SEND_METRICS=false
ExecStart=$NODE_BIN $WRANGLER dev --ip 0.0.0.0 --port $PORT --local --persist-to $DATA_DIR/state
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
  cat > /etc/systemd/system/midas-mesh-seeder.service <<EOF
[Unit]
Description=Midas Mesh seeder (local model files, web seed, BitTorrent seed, Ollama import)
After=midas-mesh.service
Requires=midas-mesh.service

[Service]
User=$RUN_USER
WorkingDirectory=$DATA_DIR
EnvironmentFile=$CONFIG
ExecStart=$NODE_BIN $SELF/seeder.mjs
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
  systemctl daemon-reload
  systemctl enable midas-mesh.service midas-mesh-seeder.service >/dev/null
  systemctl restart midas-mesh.service
else
  say "systemd not available or --no-services; starting worker in background"
  if ! curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then
    (cd "$REPO_DIR/worker" && WRANGLER_SEND_METRICS=false setsid nohup "$NODE_BIN" "$WRANGLER" dev --ip 0.0.0.0 --port "$PORT" --local --persist-to "$DATA_DIR/state" > "$DATA_DIR/logs/worker.log" 2>&1 & echo $! > "$DATA_DIR/worker.pid")
  fi
fi

say "Waiting for the worker"
for i in $(seq 1 60); do curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1 && break; sleep 2; done
curl -fsS "http://127.0.0.1:$PORT/api/health" && echo || { echo "Worker did not start. See $DATA_DIR/logs or journalctl -u midas-mesh" >&2; exit 1; }

# ---------- 6. seed catalog ----------
if [ "$SKIP_SEED" -eq 0 ]; then
  say "Seeding the starter catalog (needs internet access to Hugging Face)"
  (cd "$REPO_DIR" && MIDAS_URL="http://127.0.0.1:$PORT" MIDAS_SEED_USER=cyberdash_seeder MIDAS_SEED_PASS="$(cfg_get MIDAS_SEED_PASS)" node scripts/seed-catalog.mjs) || echo "Catalog seed failed (offline?). Rerun later."
fi

# ---------- 7. Ollama ----------
if [ "$SKIP_OLLAMA" -eq 0 ]; then
  say "Installing and configuring Ollama"
  if ! command -v ollama >/dev/null 2>&1; then curl -fsSL https://ollama.com/install.sh | sh; fi
  if [ -d /run/systemd/system ]; then
    mkdir -p /etc/systemd/system/ollama.service.d
    printf '[Service]\nEnvironment="OLLAMA_HOST=0.0.0.0:11434"\n' > /etc/systemd/system/ollama.service.d/midas-mesh.conf
    systemctl daemon-reload
    systemctl enable ollama >/dev/null 2>&1 || true
    if curl -fsS -m 3 http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then echo "Ollama already running; reusing it."; else systemctl start ollama || true; fi
  else
    pgrep -x ollama >/dev/null 2>&1 || (OLLAMA_HOST=0.0.0.0:11434 setsid nohup ollama serve > "$DATA_DIR/logs/ollama.log" 2>&1 &)
  fi
  for i in $(seq 1 30); do curl -fsS http://127.0.0.1:11434/api/tags >/dev/null 2>&1 && break; sleep 2; done
  models="$(cfg_get MIDAS_OLLAMA_MODELS)"
  if [ -t 0 ]; then read -r -p "Ollama models to pull (space separated) [$models]: " m || true; [ -n "${m:-}" ] && { models="$m"; cfg_set MIDAS_OLLAMA_MODELS "$models"; }; fi
  for m in $models; do echo "ollama pull $m"; OLLAMA_HOST=127.0.0.1:11434 ollama pull "$m" || echo "pull failed: $m"; done
else
  say "Skipping Ollama"
fi

# seeder service start (after ollama so GGUF import works)
if [ "$NO_SERVICES" -eq 0 ] && [ -d /run/systemd/system ]; then
  systemctl restart midas-mesh-seeder.service
elif ! curl -fsS "http://127.0.0.1:$WEBSEED_PORT/health" >/dev/null 2>&1; then
  (cd "$DATA_DIR" && set -a && . "$CONFIG" && set +a && setsid nohup "$NODE_BIN" "$SELF/seeder.mjs" > "$DATA_DIR/logs/seeder.log" 2>&1 & echo $! > "$DATA_DIR/seeder.pid")
fi

# ---------- 8. Tailscale ----------
TS_NAME=""
if [ "$SKIP_TAILSCALE" -eq 0 ]; then
  say "Tailscale"
  if ! command -v tailscale >/dev/null 2>&1; then
    if ask_yes "Tailscale is not installed. Install it now?" y; then curl -fsSL https://tailscale.com/install.sh | sh; fi
  fi
  if command -v tailscale >/dev/null 2>&1; then
    if ! tailscale status >/dev/null 2>&1; then echo "Tailscale is not logged in. Run: sudo tailscale up --ssh"; else
      tailscale set --ssh 2>/dev/null || tailscale up --ssh || true
      TS_NAME="$(tailscale status --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).Self.DNSName.replace(/\.$/,""))}catch{}})')"
      echo "Tailscale name: ${TS_NAME:-unknown}"
      if [ "$TS_SERVE" -eq 1 ]; then tailscale serve --bg "$PORT" || echo "tailscale serve failed (enable HTTPS in the admin console)"; fi
    fi
  fi
fi

# ---------- 9. firewall ----------
if [ "$SKIP_FIREWALL" -eq 0 ]; then
  say "Firewall: allowing $PORT, 11434, $BT_PORT, $WEBSEED_PORT, 22 only from 100.64.0.0/10 and the LAN"
  bash "$SELF/firewall-linux.sh"
fi

say "Done"
bash "$SELF/healthcheck.sh" || true
