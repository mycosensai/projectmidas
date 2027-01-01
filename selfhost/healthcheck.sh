#!/usr/bin/env bash
# Prints the status of each Midas Mesh self-host component and the URLs to use.
DATA_DIR="${MIDAS_DATA_DIR:-/var/lib/midas-mesh}"
CONFIG="$DATA_DIR/config.env"
get() { grep -E "^$1=" "$CONFIG" 2>/dev/null | tail -n1 | cut -d= -f2- || true; }
PORT="$(get MIDAS_PORT)"; PORT="${PORT:-8787}"
BT_PORT="$(get MIDAS_TORRENT_PORT)"; BT_PORT="${BT_PORT:-6881}"
WEBSEED_PORT="$(get MIDAS_WEBSEED_PORT)"; WEBSEED_PORT="${WEBSEED_PORT:-6882}"
STATE="$(get MIDAS_STATE_DIR)"; STATE="${STATE:-$DATA_DIR/state}"
REPO="$(get MIDAS_REPO_DIR)"
fail=0
ok() { printf '  [OK]   %s\n' "$*"; }
bad() { printf '  [FAIL] %s\n' "$*"; fail=1; }
warn() { printf '  [WARN] %s\n' "$*"; }

echo "Midas Mesh self-host health"
if h="$(curl -fsS --max-time 5 "http://127.0.0.1:$PORT/api/health" 2>/dev/null)"; then ok "Worker on port $PORT: $h"; else bad "Worker on port $PORT is not responding"; fi
if curl -fsS --max-time 5 -o /dev/null "http://127.0.0.1:$PORT/" 2>/dev/null; then ok "Website served"; else bad "Website not served"; fi

db="$(find "$STATE" -path '*d1*' -name '*.sqlite' 2>/dev/null | head -n1)"
if [ -n "$db" ]; then
  tables="$(node "$(dirname "$(readlink -f "$0")")/db-status.mjs" "$db" 2>/dev/null)"
  set -- $tables
  if [ "${1:-0}" = "4" ]; then ok "Local D1 database: migrations applied (${3:-?} recorded), ${2:-?} models"; else bad "Local D1 database missing tables (found ${1:-0}/4)"; fi
else bad "Local D1 database file not found under $STATE"; fi

if [ -n "$REPO" ] && grep -q '^ADMIN_PASSWORD_HASH=' "$REPO/worker/.dev.vars" 2>/dev/null; then ok "Admin password hash configured"; else bad "Admin password hash missing"; fi
code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "http://127.0.0.1:$PORT/api/admin/dashboard" || true)"
[ "$code" = "403" ] && ok "Admin API rejects anonymous access (403)" || bad "Admin API anonymous check returned $code"

if s="$(curl -fsS --max-time 5 "http://127.0.0.1:$WEBSEED_PORT/health" 2>/dev/null)"; then ok "Seeder on port $WEBSEED_PORT: $s"; else warn "Seeder not responding on port $WEBSEED_PORT"; fi
if (exec 3<>"/dev/tcp/127.0.0.1/$BT_PORT") 2>/dev/null; then ok "BitTorrent seed port $BT_PORT open"; exec 3>&-; else warn "BitTorrent seed port $BT_PORT closed"; fi
if o="$(curl -fsS --max-time 5 "http://127.0.0.1:11434/api/tags" 2>/dev/null)"; then
  names="$(printf '%s' "$o" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).models.map(m=>m.name).join(", "))}catch{}})')"
  ok "Ollama on port 11434. Models: ${names:-none}"
else warn "Ollama not responding on port 11434"; fi

LAN_IP="$(ip -4 route get 1.1.1.1 2>/dev/null | awk '{for(i=1;i<=NF;i++) if ($i=="src") print $(i+1)}' | head -n1)"
TS_IP=""; TS_NAME=""
if command -v tailscale >/dev/null 2>&1; then
  TS_IP="$(tailscale ip -4 2>/dev/null | head -n1)"
  TS_NAME="$(tailscale status --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).Self.DNSName.replace(/\.$/,""))}catch{}})')"
fi
echo "URLs"
[ -n "$LAN_IP" ] && echo "  LAN:      http://$LAN_IP:$PORT/    Ollama http://$LAN_IP:11434    web seed http://$LAN_IP:$WEBSEED_PORT/health"
[ -n "$TS_IP" ] && echo "  Tailnet:  http://$TS_IP:$PORT/    Ollama http://$TS_IP:11434"
[ -n "$TS_NAME" ] && echo "  Tailnet:  http://$TS_NAME:$PORT/    Ollama http://$TS_NAME:11434"
command -v tailscale >/dev/null 2>&1 && tailscale serve status 2>/dev/null | grep -q https && tailscale serve status 2>/dev/null | sed 's/^/  Serve:    /'
echo "  Put model files (.gguf, .safetensors, ...) in $(get MIDAS_MODELS_DIR) to seed them."
exit $fail
