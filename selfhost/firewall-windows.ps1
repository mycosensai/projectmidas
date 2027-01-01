# Opens Midas Mesh ports only to the Tailscale CGNAT range (100.64.0.0/10) and the local LAN subnet(s).
# Removes earlier Midas Mesh rules first, so it is safe to rerun. Run as Administrator.
$ErrorActionPreference = "Stop"
$DataDir = if ($env:MIDAS_DATA_DIR) { $env:MIDAS_DATA_DIR } else { Join-Path $env:ProgramData "MidasMesh" }
$cfg = @{}
$Config = Join-Path $DataDir "config.env"
if (Test-Path $Config) { foreach ($line in Get-Content $Config) { if ($line -match "^([A-Z0-9_]+)=(.*)$") { $cfg[$Matches[1]] = $Matches[2] } } }
$Port = if ($cfg["MIDAS_PORT"]) { $cfg["MIDAS_PORT"] } else { "8787" }
$BtPort = if ($cfg["MIDAS_TORRENT_PORT"]) { $cfg["MIDAS_TORRENT_PORT"] } else { "6881" }
$WebseedPort = if ($cfg["MIDAS_WEBSEED_PORT"]) { $cfg["MIDAS_WEBSEED_PORT"] } else { "6882" }

# LAN subnets from adapters that have a default gateway, excluding Tailscale
$lans = @()
Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq "Up" -and $_.InterfaceAlias -notmatch "Tailscale" } | ForEach-Object {
  $ifIndex = $_.InterfaceIndex
  Get-NetIPAddress -InterfaceIndex $ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | ForEach-Object {
    $lans += "$($_.IPAddress)/$($_.PrefixLength)"
  }
}
$sources = @("100.64.0.0/10") + $lans | Select-Object -Unique
Write-Host "Allowed sources: $($sources -join ', ')"

Get-NetFirewallRule -DisplayName "Midas Mesh*" -ErrorAction SilentlyContinue | Remove-NetFirewallRule
# Stop Windows' default OpenSSH rule from exposing port 22 to the internet, if present
Get-NetFirewallRule -Name "OpenSSH-Server-In-TCP" -ErrorAction SilentlyContinue | Disable-NetFirewallRule

New-NetFirewallRule -DisplayName "Midas Mesh TCP" -Direction Inbound -Action Allow -Protocol TCP -LocalPort @($Port, "11434", $BtPort, $WebseedPort, "22") -RemoteAddress $sources -Profile Any | Out-Null
New-NetFirewallRule -DisplayName "Midas Mesh BitTorrent UDP" -Direction Inbound -Action Allow -Protocol UDP -LocalPort $BtPort -RemoteAddress $sources -Profile Any | Out-Null
Write-Host "Firewall rules updated: TCP $Port, 11434, $BtPort, $WebseedPort, 22 and UDP $BtPort from LAN + tailnet only."
