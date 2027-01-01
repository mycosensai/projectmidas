# Prints the status of each Midas Mesh self-host component and the URLs to use.
$DataDir = if ($env:MIDAS_DATA_DIR) { $env:MIDAS_DATA_DIR } else { Join-Path $env:ProgramData "MidasMesh" }
$cfg = @{}
$Config = Join-Path $DataDir "config.env"
if (Test-Path $Config) { foreach ($line in Get-Content $Config) { if ($line -match "^([A-Z0-9_]+)=(.*)$") { $cfg[$Matches[1]] = $Matches[2] } } }
$Port = if ($cfg["MIDAS_PORT"]) { $cfg["MIDAS_PORT"] } else { "8787" }
$BtPort = if ($cfg["MIDAS_TORRENT_PORT"]) { [int]$cfg["MIDAS_TORRENT_PORT"] } else { 6881 }
$WebseedPort = if ($cfg["MIDAS_WEBSEED_PORT"]) { $cfg["MIDAS_WEBSEED_PORT"] } else { "6882" }
$State = if ($cfg["MIDAS_STATE_DIR"]) { $cfg["MIDAS_STATE_DIR"] } else { Join-Path $DataDir "state" }
$Repo = $cfg["MIDAS_REPO_DIR"]
$script:fail = 0
function Ok($m) { Write-Host "  [OK]   $m" -ForegroundColor Green }
function Bad($m) { Write-Host "  [FAIL] $m" -ForegroundColor Red; $script:fail = 1 }
function Warn($m) { Write-Host "  [WARN] $m" -ForegroundColor Yellow }
function Get-Json($url) { try { return Invoke-RestMethod $url -TimeoutSec 5 } catch { return $null } }

Write-Host "Midas Mesh self-host health"
$h = Get-Json "http://127.0.0.1:$Port/api/health"
if ($h) { Ok "Worker on port $Port (version $($h.version))" } else { Bad "Worker on port $Port is not responding" }
try { Invoke-WebRequest "http://127.0.0.1:$Port/" -UseBasicParsing -TimeoutSec 5 | Out-Null; Ok "Website served" } catch { Bad "Website not served" }

$db = Get-ChildItem -Path $State -Recurse -Filter *.sqlite -ErrorAction SilentlyContinue | Where-Object { $_.FullName -match "d1" } | Select-Object -First 1
if ($db -and (Get-Command node -ErrorAction SilentlyContinue)) {
  $js = 'const {DatabaseSync}=require("node:sqlite");const d=new DatabaseSync(process.argv[1],{readOnly:true});const t=d.prepare("select count(*) n from sqlite_master where type=''table'' and name in (''models'',''users'',''admin_audit_log'',''site_settings'')").get().n;let m="?",g="?";try{m=d.prepare("select count(*) n from models").get().n}catch{};try{g=d.prepare("select count(*) n from d1_migrations").get().n}catch{};console.log(t+" "+m+" "+g)'
  $out = (& node -e $js $db.FullName 2>$null) -split " "
  if ($out[0] -eq "4") { Ok "Local D1 database: migrations applied ($($out[2]) recorded), $($out[1]) models" } else { Bad "Local D1 database missing tables (found $($out[0])/4)" }
} else { Bad "Local D1 database file not found under $State" }

if ($Repo -and (Test-Path (Join-Path $Repo "worker\.dev.vars")) -and (Select-String -Path (Join-Path $Repo "worker\.dev.vars") -Pattern "^ADMIN_PASSWORD_HASH=" -Quiet)) { Ok "Admin password hash configured" } else { Bad "Admin password hash missing" }
$code = 0
try { $code = [int](Invoke-WebRequest "http://127.0.0.1:$Port/api/admin/dashboard" -UseBasicParsing -TimeoutSec 5).StatusCode } catch { if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode } }
if ($code -eq 403) { Ok "Admin API rejects anonymous access (403)" } else { Bad "Admin API anonymous check returned $code" }

$s = Get-Json "http://127.0.0.1:$WebseedPort/health"
if ($s) { Ok "Seeder on port $WebseedPort ($($s.published)/$($s.files) files published; Ollama imports: $($s.ollama -join ', '))" } else { Warn "Seeder not responding on port $WebseedPort" }
$bt = Test-NetConnection -ComputerName 127.0.0.1 -Port $BtPort -WarningAction SilentlyContinue
if ($bt.TcpTestSucceeded) { Ok "BitTorrent seed port $BtPort open" } else { Warn "BitTorrent seed port $BtPort closed" }
$o = Get-Json "http://127.0.0.1:11434/api/tags"
if ($o) { Ok "Ollama on port 11434. Models: $(($o.models | ForEach-Object { $_.name }) -join ', ')" } else { Warn "Ollama not responding on port 11434" }
foreach ($t in @("MidasMesh Worker", "MidasMesh Seeder", "MidasMesh Ollama")) {
  $task = Get-ScheduledTask -TaskName $t -ErrorAction SilentlyContinue
  if ($task) { Write-Host "  task $t : $($task.State)" }
}

$lanIp = (Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq "Up" -and $_.InterfaceAlias -notmatch "Tailscale" } | Select-Object -First 1).IPv4Address.IPAddress
$ts = (Get-Command tailscale -ErrorAction SilentlyContinue).Source
if (-not $ts -and (Test-Path "$env:ProgramFiles\Tailscale\tailscale.exe")) { $ts = "$env:ProgramFiles\Tailscale\tailscale.exe" }
$tsIp = ""; $tsName = ""
if ($ts) {
  $tsIp = (& $ts ip -4 2>$null | Select-Object -First 1)
  try { $tsName = ((& $ts status --json 2>$null) | ConvertFrom-Json).Self.DNSName.TrimEnd(".") } catch {}
}
Write-Host "URLs"
if ($lanIp) { Write-Host "  LAN:      http://${lanIp}:$Port/    Ollama http://${lanIp}:11434    web seed http://${lanIp}:$WebseedPort/health" }
if ($tsIp) { Write-Host "  Tailnet:  http://${tsIp}:$Port/    Ollama http://${tsIp}:11434" }
if ($tsName) { Write-Host "  Tailnet:  http://${tsName}:$Port/    Ollama http://${tsName}:11434" }
if ($ts) { $sv = (& $ts serve status 2>$null) -join "`n"; if ($sv -match "https") { Write-Host "  Serve:    $sv" } }
Write-Host "  Put model files (.gguf, .safetensors, ...) in $($cfg["MIDAS_MODELS_DIR"]) to seed them."
exit $script:fail
