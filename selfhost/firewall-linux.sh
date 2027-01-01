#!/usr/bin/env bash
# Opens Midas Mesh ports only to the Tailscale CGNAT range (100.64.0.0/10) and the local LAN subnet(s).
# Removes any earlier Midas Mesh rules first, so it is safe to rerun. Run with sudo.
set -euo pipefail
[ "$(id -u)" -eq 0 ] || { echo "Run with sudo" >&2; exit 1; }
DATA_DIR="${MIDAS_DATA_DIR:-/var/lib/midas-mesh}"
CONFIG="$DATA_DIR/config.env"
get() { grep -E "^$1=" "$CONFIG" 2>/dev/null | tail -n1 | cut -d= -f2- || true; }
PORT="$(get MIDAS_PORT)"; PORT="${PORT:-8790}"
BT_PORT="$(get MIDAS_TORRENT_PORT)"; BT_PORT="${BT_PORT:-6881}"
WEBSEED_PORT="$(get MIDAS_WEBSEED_PORT)"; WEBSEED_PORT="${WEBSEED_PORT:-6882}"
PORTS="$PORT 11434 $BT_PORT $WEBSEED_PORT 22"

# LAN subnets: IPv4 networks of interfaces that have a default route, excluding tailscale/docker/loopback
mapfile -t LANS < <(ip -4 route show 2>/dev/null | awk '$1 != "default" && $0 ~ /proto kernel/ && $0 !~ /(tailscale|docker|br-|veth|virbr)/ {print $1}' | grep -E '^[0-9]+\.' | sort -u)
SOURCES=("100.64.0.0/10" "${LANS[@]}")
echo "Allowed sources: ${SOURCES[*]}"
echo "Ports: $PORTS"

if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q "Status: active"; then
  # delete old midas rules
  while n="$(ufw status numbered | grep -F 'midas-mesh' | head -n1 | sed -E 's/^\[ *([0-9]+)\].*/\1/')" && [ -n "$n" ]; do ufw --force delete "$n" >/dev/null; done
  for src in "${SOURCES[@]}"; do
    for p in $PORTS; do ufw allow from "$src" to any port "$p" proto tcp comment 'midas-mesh' >/dev/null; done
    ufw allow from "$src" to any port "$BT_PORT" proto udp comment 'midas-mesh' >/dev/null
  done
  echo "ufw rules updated."
elif command -v firewall-cmd >/dev/null 2>&1 && firewall-cmd --state >/dev/null 2>&1; then
  firewall-cmd --permanent --delete-zone=midas-mesh >/dev/null 2>&1 || true
  firewall-cmd --permanent --new-zone=midas-mesh >/dev/null
  for src in "${SOURCES[@]}"; do firewall-cmd --permanent --zone=midas-mesh --add-source="$src" >/dev/null; done
  for p in $PORTS; do firewall-cmd --permanent --zone=midas-mesh --add-port="$p/tcp" >/dev/null; done
  firewall-cmd --permanent --zone=midas-mesh --add-port="$BT_PORT/udp" >/dev/null
  firewall-cmd --reload >/dev/null
  echo "firewalld zone midas-mesh updated."
else
  command -v nft >/dev/null 2>&1 || { apt-get update -y && apt-get install -y nftables; }
  {
    echo "table inet midas_mesh {"
    echo "  chain input {"
    echo "    type filter hook input priority -5; policy accept;"
    for p in $PORTS; do
      echo "    tcp dport $p ip saddr { $(IFS=,; echo "${SOURCES[*]}") } accept"
      echo "    tcp dport $p iif \"lo\" accept"
      echo "    tcp dport $p drop"
    done
    echo "  }"
    echo "}"
  } > /etc/nftables-midas-mesh.nft
  nft delete table inet midas_mesh 2>/dev/null || true
  nft -f /etc/nftables-midas-mesh.nft
  cat > /etc/systemd/system/midas-mesh-firewall.service <<'EOF'
[Unit]
Description=Midas Mesh firewall (LAN and tailnet only)
After=network-pre.target
Before=network.target

[Service]
Type=oneshot
ExecStart=/usr/sbin/nft -f /etc/nftables-midas-mesh.nft
RemainAfterExit=yes

[Install]
WantedBy=multi-user.target
EOF
  systemctl daemon-reload 2>/dev/null && systemctl enable midas-mesh-firewall.service >/dev/null 2>&1 || true
  echo "nftables rules installed (/etc/nftables-midas-mesh.nft)."
fi
