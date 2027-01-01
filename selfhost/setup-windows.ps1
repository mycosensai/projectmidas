<#
.SYNOPSIS
  Midas Mesh self-host setup for Windows (cyberdash). Idempotent. Run in an elevated PowerShell.
  Nothing is deployed to Cloudflare; the Worker runs locally with wrangler dev --local.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\setup-windows.ps1
.PARAMETER SkipTailscale   Do not check/configure Tailscale.
.PARAMETER SkipFirewall    Do not change Windows Firewall rules.
.PARAMETER SkipOllama      Do not install/configure Ollama.
.PARAMETER SkipSeed        Do not seed the starter catalog.
.PARAMETER NoServices      Do not register auto-start scheduled tasks.
.PARAMETER TailscaleServe  Also enable tailscale serve (HTTPS on the tailnet) for the MIDAS_PORT port.
.PARAMETER ResetAdmin      Prompt for a new admin password even if one is configured.
.PARAMETER AdminPasswordFile  Read the admin password from a file (non-interactive).
.PARAMETER RepoDir         Use an existing checkout instead of cloning.
.PARAMETER Offline         Bundled mode: use the portable Node, preinstalled wrangler and Ollama installer from the bundle.
.PARAMETER BundleDir       Root of the extracted MidasMesh-Windows-x64 bundle (auto-detected).
#>
[CmdletBinding()]
param(
  [switch]$SkipTailscale,
  [switch]$SkipFirewall,
  [switch]$SkipOllama,
  [switch]$SkipSeed,
  [switch]$NoServices,
  [switch]$TailscaleServe,
  [switch]$ResetAdmin,
  [string]$AdminPasswordFile = "",
  [string]$RepoDir = "",
  [switch]$Offline,
  [string]$BundleDir = ""
)
$ErrorActionPreference = "Stop"

# Port helpers. Never stop a process that is not verifiably Midas Mesh.
function Test-PortBusy([int]$p) {
  return [bool](Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue)
}
function Test-MidasWorker([int]$p) {
  try { $h = Invoke-RestMethod "http://127.0.0.1:$p/api/health" -TimeoutSec 3; return ($h.name -eq "Midas Mesh") } catch { return $false }
}
function Test-MidasSeeder([int]$p) {
  try { $h = Invoke-RestMethod "http://127.0.0.1:$p/health" -TimeoutSec 3; if ($null -ne $h.published) { return $true } } catch {}
  foreach ($c in (Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue)) {
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $($c.OwningProcess)" -ErrorAction SilentlyContinue
    if ($proc -and $proc.CommandLine -and $proc.CommandLine -like "*seeder.mjs*") { return $true }
  }
  return $false
}
function Select-FreePort([int]$start, [string]$kind) {
  $p = $start
  for ($n = 0; $n -lt 200; $n++) {
    if ($kind -eq "worker" -and ($p -eq 6881 -or $p -eq 6882 -or $p -eq 11434)) { $p++; continue }
    if ($kind -eq "seeder" -and $p -eq $Port) { $p++; continue }
    if (-not (Test-PortBusy $p)) { return $p }
    if ($kind -eq "worker" -and (Test-MidasWorker $p)) { return $p }
    if ($kind -eq "seeder" -and (Test-MidasSeeder $p)) { return $p }
    $p++
  }
  throw "No free port found near $start"
}


$RepoUrl = if ($env:MIDAS_REPO_URL) { $env:MIDAS_REPO_URL } else { "https://github.com/mycosensai/projectmidas.git" }
$Branch = if ($env:MIDAS_BRANCH) { $env:MIDAS_BRANCH } else { "feat/midas-mesh-v1" }
$DataDir = if ($env:MIDAS_DATA_DIR) { $env:MIDAS_DATA_DIR } else { Join-Path $env:ProgramData "MidasMesh" }
$DefaultPort = 8790
$Port = if ($env:MIDAS_PORT) { [int]$env:MIDAS_PORT } else { 0 }   # 0: saved config, else 8790
$BtPort = if ($env:MIDAS_TORRENT_PORT) { [int]$env:MIDAS_TORRENT_PORT } else { 6881 }
$WebseedPort = if ($env:MIDAS_WEBSEED_PORT) { [int]$env:MIDAS_WEBSEED_PORT } else { 6882 }
$Config = Join-Path $DataDir "config.env"
$Tools = Join-Path $DataDir "tools"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $BundleDir) {
  $cand = Split-Path -Parent (Split-Path -Parent $ScriptDir)
  if ($cand -and (Test-Path (Join-Path $cand "runtime\node\node.exe"))) { $BundleDir = $cand }
}
if ($BundleDir) { $Offline = $true; Write-Host "Bundle: $BundleDir" }

function Say($m) { Write-Host ""; Write-Host "== $m" -ForegroundColor Yellow }
function Have($c) { return [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
}
function Winget-Install($id) {
  if (-not (Have winget)) { throw "winget is not available. Install 'App Installer' from the Microsoft Store, then rerun." }
  Write-Host "winget install $id"
  & winget install --id $id -e --accept-source-agreements --accept-package-agreements --silent | Out-Host
  Refresh-Path
}

$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) { throw "Please run this script as Administrator." }

Say "Midas Mesh self-host setup (Windows)"
Write-Host "Data dir: $DataDir"

# ---------- 1. dependencies ----------
Say "Installing dependencies (Git, Node.js LTS)"
$BundledNode = if ($BundleDir) { Join-Path $BundleDir "runtime\node" } else { "" }
if ($BundledNode -and (Test-Path (Join-Path $BundledNode "node.exe"))) {
  $NodeHome = Join-Path $DataDir "node"
  New-Item -ItemType Directory -Force -Path $DataDir | Out-Null
  if ((Test-Path (Join-Path $NodeHome "node.exe")) -and ((Get-Item (Join-Path $NodeHome "node.exe")).Length -eq (Get-Item (Join-Path $BundledNode "node.exe")).Length)) {
    Write-Host "Portable Node already installed in $NodeHome"
  } else {
    Write-Host "Installing portable Node from the bundle to $NodeHome"
    if (Test-Path $NodeHome) { Remove-Item -Recurse -Force $NodeHome }
    Copy-Item -Recurse -Force $BundledNode $NodeHome
  }
  $env:Path = "$NodeHome;" + $env:Path
} else {
  if (-not (Have git)) { try { Winget-Install "Git.Git" } catch { Write-Warning "Git not installed (only needed to clone the repo)." } }
  $nodeOk = $false
  if (Have node) { try { $nodeOk = ([int]((node -v).TrimStart("v").Split(".")[0]) -ge 22) } catch {} }
  if (-not $nodeOk) {
    $installed = $false
    if (Have winget) { try { Winget-Install "OpenJS.NodeJS.LTS"; $installed = $true } catch { Write-Warning $_.Exception.Message } }
    if (-not (Have node)) {
      # Fallback: download the official portable Node.js LTS zip
      Write-Host "Downloading portable Node.js LTS"
      [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
      $idx = Invoke-RestMethod "https://nodejs.org/dist/index.json"
      $lts = $idx | Where-Object { $_.lts } | Select-Object -First 1
      $zipName = "node-$($lts.version)-win-x64.zip"
      $tmp = Join-Path $env:TEMP $zipName
      Invoke-WebRequest "https://nodejs.org/dist/$($lts.version)/$zipName" -OutFile $tmp -UseBasicParsing
      $sums = (Invoke-WebRequest "https://nodejs.org/dist/$($lts.version)/SHASUMS256.txt" -UseBasicParsing).Content
      if ($sums -is [byte[]]) { $sums = [Text.Encoding]::ASCII.GetString($sums) }
      $want = (($sums -split "`n") | Where-Object { $_ -match [regex]::Escape($zipName) } | Select-Object -First 1).Split(" ")[0].Trim().ToLower()
      $got = (Get-FileHash -Algorithm SHA256 $tmp).Hash.ToLower()
      if (-not $want -or $want -ne $got) { throw "Node.js download checksum mismatch" }
      $NodeHome = Join-Path $DataDir "node"
      $ex = Join-Path $env:TEMP "midas-node-extract"
      if (Test-Path $ex) { Remove-Item -Recurse -Force $ex }
      Expand-Archive -Path $tmp -DestinationPath $ex -Force
      if (Test-Path $NodeHome) { Remove-Item -Recurse -Force $NodeHome }
      New-Item -ItemType Directory -Force -Path $DataDir | Out-Null
      Move-Item (Join-Path $ex "node-$($lts.version)-win-x64") $NodeHome
      $env:Path = "$NodeHome;" + $env:Path
    }
  }
}
if (-not (Have node)) { throw "Node.js not found. Open a new elevated PowerShell and rerun." }
Write-Host "Node $(node -v) at $((Get-Command node).Source)"

# ---------- 2. repo ----------
Say "Getting the Midas Mesh source ($Branch)"
$parentRepo = Split-Path -Parent $ScriptDir
if ($RepoDir) { $Repo = (Resolve-Path $RepoDir).Path }
elseif ($BundleDir -and ((Split-Path -Parent $ScriptDir) -eq (Join-Path $BundleDir "repo"))) { $Repo = Join-Path $DataDir "repo" }
elseif ((Test-Path (Join-Path $parentRepo "worker\wrangler.toml")) -and ($ScriptDir -ne (Join-Path $DataDir "repo\selfhost"))) { $Repo = $parentRepo }
else { $Repo = Join-Path $DataDir "repo" }

New-Item -ItemType Directory -Force -Path $DataDir | Out-Null
$BundledRepo = if ($BundleDir) { Join-Path $BundleDir "repo" } else { "" }
if ($BundledRepo -and (Test-Path (Join-Path $BundledRepo "worker\wrangler.toml")) -and -not $RepoDir -and ($Repo -ne $BundledRepo)) {
  $Repo = Join-Path $DataDir "repo"
  Write-Host "Copying bundled source to $Repo (keeping worker\.dev.vars)"
  New-Item -ItemType Directory -Force -Path $Repo | Out-Null
  & robocopy $BundledRepo $Repo /E /NFL /NDL /NJH /NJS /NP | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "Copying bundled source failed (robocopy $LASTEXITCODE)" }
} elseif (-not (Test-Path (Join-Path $Repo "worker\wrangler.toml"))) {
  & git clone --branch $Branch $RepoUrl $Repo
  if ($LASTEXITCODE -ne 0) {
    Write-Host "git clone failed (private repo?). Trying GitHub CLI..."
    if (-not (Have gh)) { Winget-Install "GitHub.cli" }
    if (-not (Have gh)) { throw "GitHub CLI not available. Install it, run 'gh auth login', then rerun." }
    & gh repo clone mycosensai/projectmidas $Repo -- --branch $Branch
    if ($LASTEXITCODE -ne 0) { throw "Could not clone the repository." }
  }
} elseif ((Test-Path (Join-Path $Repo ".git")) -and -not $RepoDir) {
  & git -C $Repo fetch origin $Branch
  & git -C $Repo checkout $Branch
  & git -C $Repo pull --ff-only origin $Branch
  if ($LASTEXITCODE -ne 0) { Write-Host "Could not update checkout; continuing with existing files." }
}
Write-Host "Repo: $Repo"
$Self = Join-Path $Repo "selfhost"
if (-not (Test-Path (Join-Path $Self "seeder.mjs"))) { $Self = $ScriptDir }

Say "Installing wrangler (local npm prefix)"
New-Item -ItemType Directory -Force -Path $Tools | Out-Null
$Wrangler = Join-Path $Tools "node_modules\wrangler\bin\wrangler.js"
$BundledTools = if ($BundleDir) { Join-Path $BundleDir "runtime\tools" } else { "" }
if ($BundledTools -and (Test-Path (Join-Path $BundledTools "node_modules\@cloudflare\workerd-windows-64\bin\workerd.exe"))) {
  Write-Host "Copying preinstalled wrangler (win32-x64) from the bundle"
  if (Test-Path (Join-Path $Tools "node_modules")) { Remove-Item -Recurse -Force (Join-Path $Tools "node_modules") }
  Copy-Item -Recurse -Force (Join-Path $BundledTools "node_modules") (Join-Path $Tools "node_modules")
} elseif (-not (Test-Path $Wrangler)) { & npm install --prefix $Tools --no-audit --no-fund wrangler@4 | Out-Null }
if (-not (Test-Path $Wrangler)) { throw "wrangler is not installed in $Tools" }
& node $Wrangler --version

# ---------- 3. data dirs, config ----------
Say "Preparing local database, storage and config"
foreach ($d in @("state", "models", "logs", "r2")) { New-Item -ItemType Directory -Force -Path (Join-Path $DataDir $d) | Out-Null }

$cfg = [ordered]@{}
if (Test-Path $Config) {
  foreach ($line in Get-Content $Config) { if ($line -match "^([A-Z0-9_]+)=(.*)$") { $cfg[$Matches[1]] = $Matches[2] } }
}
function New-Hex([int]$bytes) {
  $b = New-Object byte[] $bytes
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  return (($b | ForEach-Object { $_.ToString("x2") }) -join "")
}
if (-not $cfg["MIDAS_SEED_PASS"]) { $cfg["MIDAS_SEED_PASS"] = New-Hex 24 }
if (-not $cfg["SESSION_SECRET"]) { $cfg["SESSION_SECRET"] = New-Hex 32 }
# Port: MIDAS_PORT env > saved config (old default 8787 moves to 8790) > 8790. Busy non-Midas port -> next free.
if ($Port -eq 0) {
  if ($cfg["MIDAS_PORT"]) { $Port = [int]$cfg["MIDAS_PORT"] }
  if ($Port -eq 8787) { Write-Host "Saved MIDAS_PORT 8787 is now used by another service; moving Midas Mesh to $DefaultPort."; $Port = $DefaultPort }
  if ($Port -eq 0) { $Port = $DefaultPort }
}
if (-not $env:MIDAS_TORRENT_PORT -and $cfg["MIDAS_TORRENT_PORT"]) { $BtPort = [int]$cfg["MIDAS_TORRENT_PORT"] }
if (-not $env:MIDAS_WEBSEED_PORT -and $cfg["MIDAS_WEBSEED_PORT"]) { $WebseedPort = [int]$cfg["MIDAS_WEBSEED_PORT"] }
$cfg["MIDAS_REPO_DIR"] = $Repo
$cfg["MIDAS_DATA_DIR"] = $DataDir
$cfg["MIDAS_PORT"] = "$Port"
$cfg["MIDAS_TORRENT_PORT"] = "$BtPort"
$cfg["MIDAS_WEBSEED_PORT"] = "$WebseedPort"
$cfg["MIDAS_MODELS_DIR"] = Join-Path $DataDir "models"
$cfg["MIDAS_STATE_DIR"] = Join-Path $DataDir "state"
$cfg["MIDAS_SEED_USER"] = "cyberdash_seeder"
$cfg["MIDAS_URL"] = "http://127.0.0.1:$Port"
$cfg["MIDAS_SEEDER_STATE"] = Join-Path $DataDir "seeder-state.json"
if (-not $cfg["MIDAS_OLLAMA_MODELS"]) { $cfg["MIDAS_OLLAMA_MODELS"] = if ($env:MIDAS_OLLAMA_MODELS) { $env:MIDAS_OLLAMA_MODELS } else { "smollm2:135m" } }
if (-not $cfg["MIDAS_OLLAMA_IMPORT"]) { $cfg["MIDAS_OLLAMA_IMPORT"] = "1" }
$lanIp = (Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq "Up" } | Select-Object -First 1).IPv4Address.IPAddress
if (-not $lanIp) { $lanIp = "127.0.0.1" }
$cfg["MIDAS_ADVERTISE_HOST"] = $lanIp
function Save-Config {
  $lines = foreach ($k in $cfg.Keys) { "$k=$($cfg[$k])" }
  [IO.File]::WriteAllLines($Config, [string[]]$lines)
}
Save-Config
& icacls $Config /inheritance:r /grant:r "Administrators:F" "SYSTEM:F" | Out-Null

# admin password -> PBKDF2 hash only
$DevVars = Join-Path $Repo "worker\.dev.vars"
$hasHash = (Test-Path $DevVars) -and (Select-String -Path $DevVars -Pattern "^ADMIN_PASSWORD_HASH=" -Quiet)
if ($ResetAdmin -or -not $hasHash) {
  $hash = ""
  if ($AdminPasswordFile) {
    $hash = (Get-Content -Raw -Path $AdminPasswordFile) | & node (Join-Path $Self "hash-admin.mjs")
  } else {
    while ($true) {
      $s1 = Read-Host "Choose the Midas Mesh admin password" -AsSecureString
      $s2 = Read-Host "Repeat the admin password" -AsSecureString
      $b1 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s1)
      $b2 = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s2)
      $p1 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b1)
      $p2 = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b2)
      [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b1); [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b2)
      if ($p1 -and ($p1 -ceq $p2)) { break }
      Write-Host "Passwords empty or do not match. Try again."
    }
    $hash = $p1 | & node (Join-Path $Self "hash-admin.mjs")
    $p1 = $null; $p2 = $null
  }
  $hash = ($hash | Out-String).Trim()
  $keep = @()
  if (Test-Path $DevVars) { $keep = @(Get-Content $DevVars | Where-Object { $_ -notmatch "^ADMIN_PASSWORD_HASH=" }) }
  [IO.File]::WriteAllLines($DevVars, [string[]]($keep + "ADMIN_PASSWORD_HASH='$hash'"))
  $hash = ""
  Write-Host "Admin password hash stored in worker\.dev.vars"
} else {
  Write-Host "Admin password hash already configured (use -ResetAdmin to change)."
}
if (-not (Select-String -Path $DevVars -Pattern "^SESSION_SECRET=" -Quiet)) {
  [IO.File]::AppendAllText($DevVars, "SESSION_SECRET='$($cfg["SESSION_SECRET"])'" + [Environment]::NewLine)
}
& icacls $DevVars /inheritance:r /grant:r "Administrators:F" "SYSTEM:F" | Out-Null
if (-not (Select-String -Path (Join-Path $Repo ".gitignore") -Pattern "^\.dev\.vars$" -Quiet)) { Write-Warning ".dev.vars is not listed in .gitignore" }

# ---------- 4. local D1 + migrations ----------
$StateDir = Join-Path $DataDir "state"
Say "Applying local D1 migrations (SQLite under $StateDir)"
Push-Location (Join-Path $Repo "worker")
try {
  $env:CI = "1"
  & node $Wrangler d1 migrations apply midas-mesh-db --local --persist-to $StateDir
  if ($LASTEXITCODE -ne 0) { throw "Local migrations failed." }
} finally { Pop-Location }

# Stop only our own scheduled tasks, then pick ports. Never kill whatever owns a port.
foreach ($t in @("MidasMesh Worker", "MidasMesh Seeder")) { Stop-ScheduledTask -TaskName $t -ErrorAction SilentlyContinue }
Start-Sleep 1
$want = $Port; $Port = Select-FreePort $Port "worker"
if ($Port -ne $want) { Write-Host "Port $want is used by another program; using MIDAS_PORT=$Port instead (not stopping the other program)." }
$want = $BtPort; $BtPort = Select-FreePort $BtPort "seeder"
if ($BtPort -ne $want) { Write-Host "BitTorrent port $want is used by another program; using MIDAS_TORRENT_PORT=$BtPort instead." }
$want = $WebseedPort; $WebseedPort = Select-FreePort $WebseedPort "seeder"
if ($WebseedPort -ne $want) { Write-Host "Web seed port $want is used by another program; using MIDAS_WEBSEED_PORT=$WebseedPort instead." }
$cfg["MIDAS_PORT"] = "$Port"; $cfg["MIDAS_TORRENT_PORT"] = "$BtPort"; $cfg["MIDAS_WEBSEED_PORT"] = "$WebseedPort"; $cfg["MIDAS_URL"] = "http://127.0.0.1:$Port"
Save-Config
Write-Host "Midas Mesh port: $Port (BitTorrent $BtPort, web seed $WebseedPort)"

# ---------- 5. services (scheduled tasks at startup) ----------
$NodeExe = (Get-Command node).Source
$runner = Join-Path $DataDir "run-worker.cmd"
$seedRunner = Join-Path $DataDir "run-seeder.cmd"
function Write-Runners {
  $w = @(
    "@echo off",
    "cd /d `"$Repo\worker`"",
    "set WRANGLER_SEND_METRICS=false",
    "set CI=1",
    "`"$NodeExe`" `"$Wrangler`" dev --ip 0.0.0.0 --port $Port --local --persist-to `"$StateDir`" >> `"$DataDir\logs\worker.log`" 2>&1"
  )
  [IO.File]::WriteAllLines($runner, [string[]]$w)
  $s = @("@echo off", "cd /d `"$DataDir`"")
  foreach ($k in $cfg.Keys) { $s += "set `"$k=$($cfg[$k])`"" }
  $s += "`"$NodeExe`" `"$Self\seeder.mjs`" >> `"$DataDir\logs\seeder.log`" 2>&1"
  [IO.File]::WriteAllLines($seedRunner, [string[]]$s)
}
Write-Runners

function Register-StartupTask($name, $cmd) {
  $action = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$cmd`""
  $trigger = New-ScheduledTaskTrigger -AtStartup
  $principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
  $settings = New-ScheduledTaskSettingsSet -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
  Register-ScheduledTask -TaskName $name -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Force | Out-Null
}

if (-not $NoServices) {
  Say "Registering auto-start scheduled tasks (run as SYSTEM at startup)"
  Register-StartupTask "MidasMesh Worker" $runner
  Stop-ScheduledTask -TaskName "MidasMesh Worker" -ErrorAction SilentlyContinue
  Start-ScheduledTask -TaskName "MidasMesh Worker"
} else {
  Say "Skipping services; starting worker in background"
  Start-Process -FilePath "cmd.exe" -ArgumentList "/c `"$runner`"" -WindowStyle Hidden
}

Say "Waiting for the worker"
$healthy = $false
for ($i = 0; $i -lt 60; $i++) {
  try { Invoke-RestMethod "http://127.0.0.1:$Port/api/health" -TimeoutSec 3 | Out-Null; $healthy = $true; break } catch { Start-Sleep 2 }
}
if (-not $healthy) { throw "Worker did not start. See $DataDir\logs\worker.log" }
Write-Host "Worker is up on port $Port"

# ---------- 6. seed catalog ----------
if (-not $SkipSeed) {
  Say "Seeding the starter catalog (needs internet access to Hugging Face)"
  Push-Location $Repo
  try {
    $env:MIDAS_URL = "http://127.0.0.1:$Port"
    $env:MIDAS_SEED_USER = "cyberdash_seeder"
    $env:MIDAS_SEED_PASS = $cfg["MIDAS_SEED_PASS"]
    & node scripts/seed-catalog.mjs
    if ($LASTEXITCODE -ne 0) { Write-Warning "Catalog seed failed (offline?). Rerun later." }
  } finally {
    Pop-Location
    Remove-Item Env:MIDAS_SEED_PASS -ErrorAction SilentlyContinue
  }
}

# ---------- 7. Ollama ----------
if (-not $SkipOllama) {
  Say "Installing and configuring Ollama"
  $BundledOllama = if ($BundleDir) { Join-Path $BundleDir "runtime\ollama\OllamaSetup.exe" } else { "" }
  $ollamaFound = (Have ollama) -or (Test-Path (Join-Path $env:LOCALAPPDATA "Programs\Ollama\ollama.exe"))
  if (-not $ollamaFound -and $BundledOllama -and (Test-Path $BundledOllama)) {
    Write-Host "Installing Ollama from the bundled installer"
    $sumsFile = Join-Path $BundleDir "runtime\SHA256SUMS.txt"
    if (Test-Path $sumsFile) {
      $line = Get-Content $sumsFile | Where-Object { $_ -match "OllamaSetup\.exe$" } | Select-Object -First 1
      if ($line -and ($line.Split(" ")[0].ToLower() -ne (Get-FileHash -Algorithm SHA256 $BundledOllama).Hash.ToLower())) { throw "Bundled OllamaSetup.exe checksum mismatch" }
    }
    Start-Process -FilePath $BundledOllama -ArgumentList "/VERYSILENT /NORESTART /SUPPRESSMSGBOXES" -Wait
  } elseif (-not $ollamaFound) {
    if (Have winget) { try { Winget-Install "Ollama.Ollama" } catch { Write-Warning $_.Exception.Message } }
    if (-not (Have ollama) -and -not (Test-Path (Join-Path $env:LOCALAPPDATA "Programs\Ollama\ollama.exe"))) {
      Write-Host "Downloading OllamaSetup.exe"
      [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
      $dl = Join-Path $env:TEMP "OllamaSetup.exe"
      Invoke-WebRequest "https://ollama.com/download/OllamaSetup.exe" -OutFile $dl -UseBasicParsing
      Start-Process -FilePath $dl -ArgumentList "/VERYSILENT /NORESTART /SUPPRESSMSGBOXES" -Wait
    }
  }
  [Environment]::SetEnvironmentVariable("OLLAMA_HOST", "0.0.0.0:11434", "Machine")
  $ollamaRunning = $false
  try { Invoke-RestMethod "http://127.0.0.1:11434/api/tags" -TimeoutSec 3 | Out-Null; $ollamaRunning = $true; Write-Host "Ollama already running; reusing it." } catch {}
  $ollamaExe = (Get-Command ollama -ErrorAction SilentlyContinue).Source
  if (-not $ollamaExe) { $ollamaExe = Join-Path $env:LOCALAPPDATA "Programs\Ollama\ollama.exe" }
  if (-not (Test-Path $ollamaExe)) { Write-Warning "ollama.exe not found; skipping Ollama service" }
  else {
    # Copy Ollama under ProgramData so the SYSTEM scheduled task can read it (per-user install dir is not readable by SYSTEM reliably)
    $OllamaHome = Join-Path $DataDir "ollama"
    $srcDir = Split-Path -Parent $ollamaExe
    if ($srcDir -ne $OllamaHome) {
      New-Item -ItemType Directory -Force -Path $OllamaHome | Out-Null
      & robocopy $srcDir $OllamaHome /E /NFL /NDL /NJH /NJS /NP | Out-Null
      if ($LASTEXITCODE -ge 8) { Write-Warning "Copying Ollama failed (robocopy $LASTEXITCODE)" }
    }
    if (Test-Path (Join-Path $OllamaHome "ollama.exe")) { $ollamaExe = Join-Path $OllamaHome "ollama.exe" }
  }
  $OllamaModelsDir = Join-Path $DataDir "ollama-models"
  New-Item -ItemType Directory -Force -Path $OllamaModelsDir | Out-Null
  [Environment]::SetEnvironmentVariable("OLLAMA_MODELS", $OllamaModelsDir, "Machine")
  $cfg["OLLAMA_BIN"] = $ollamaExe
  Save-Config
  if (-not (Test-Path $ollamaExe)) {
    Write-Warning "Ollama is not available; continuing without it."
  } elseif (-not $NoServices) {
    $ollamaRunner = Join-Path $DataDir "run-ollama.cmd"
    [IO.File]::WriteAllLines($ollamaRunner, [string[]]@("@echo off", "set OLLAMA_HOST=0.0.0.0:11434", "set `"OLLAMA_MODELS=$OllamaModelsDir`"", "`"$ollamaExe`" serve >> `"$DataDir\logs\ollama.log`" 2>&1"))
    Register-StartupTask "MidasMesh Ollama" $ollamaRunner
    if (-not $ollamaRunning) {
      Stop-ScheduledTask -TaskName "MidasMesh Ollama" -ErrorAction SilentlyContinue
      Start-ScheduledTask -TaskName "MidasMesh Ollama"
    }
  } else {
    if (-not $ollamaRunning) {
      $env:OLLAMA_HOST = "0.0.0.0:11434"
      Start-Process -FilePath $ollamaExe -ArgumentList "serve" -WindowStyle Hidden
    }
  }
  for ($i = 0; $i -lt 30; $i++) { try { Invoke-RestMethod "http://127.0.0.1:11434/api/tags" -TimeoutSec 3 | Out-Null; break } catch { Start-Sleep 2 } }
  $models = $cfg["MIDAS_OLLAMA_MODELS"]
  $answer = Read-Host "Ollama models to pull (space separated) [$models]"
  if ($answer) { $models = $answer; $cfg["MIDAS_OLLAMA_MODELS"] = $models; Save-Config }
  $env:OLLAMA_HOST = "127.0.0.1:11434"
  $env:OLLAMA_MODELS = $OllamaModelsDir
  if (Test-Path $ollamaExe) { foreach ($m in ($models -split "\s+" | Where-Object { $_ })) { Write-Host "ollama pull $m"; & $ollamaExe pull $m } }
} else { Say "Skipping Ollama" }

# seeder (after Ollama so GGUF import works)
Write-Runners
if (-not $NoServices) {
  Register-StartupTask "MidasMesh Seeder" $seedRunner
  Stop-ScheduledTask -TaskName "MidasMesh Seeder" -ErrorAction SilentlyContinue
  Start-ScheduledTask -TaskName "MidasMesh Seeder"
} else {
  Start-Process -FilePath "cmd.exe" -ArgumentList "/c `"$seedRunner`"" -WindowStyle Hidden
}

# ---------- 8. OpenSSH + Tailscale ----------
if (-not $SkipTailscale) {
  Say "OpenSSH Server and Tailscale"
  $ssh = Get-WindowsCapability -Online -Name "OpenSSH.Server*" | Select-Object -First 1
  if ($ssh -and $ssh.State -ne "Installed") { Add-WindowsCapability -Online -Name $ssh.Name | Out-Null }
  Set-Service -Name sshd -StartupType Automatic -ErrorAction SilentlyContinue
  Start-Service sshd -ErrorAction SilentlyContinue
  if (-not (Have tailscale) -and -not (Test-Path "$env:ProgramFiles\Tailscale\tailscale.exe")) {
    $ans = Read-Host "Tailscale is not installed. Install it now? [Y/n]"
    if ($ans -notmatch "^[Nn]") { Winget-Install "Tailscale.Tailscale" }
  }
  $ts = (Get-Command tailscale -ErrorAction SilentlyContinue).Source
  if (-not $ts -and (Test-Path "$env:ProgramFiles\Tailscale\tailscale.exe")) { $ts = "$env:ProgramFiles\Tailscale\tailscale.exe" }
  if ($ts) {
    & $ts status | Out-Null
    if ($LASTEXITCODE -ne 0) { Write-Host "Tailscale is not logged in. Run: tailscale up" }
    elseif ($TailscaleServe) { & $ts serve --bg $Port }
  }
}

# ---------- 9. firewall ----------
if (-not $SkipFirewall) {
  Say "Firewall: allowing $Port, 11434, $BtPort, $WebseedPort, 22 only from 100.64.0.0/10 and the LAN"
  & powershell -ExecutionPolicy Bypass -File (Join-Path $Self "firewall-windows.ps1")
}

Say "Done"
& powershell -ExecutionPolicy Bypass -File (Join-Path $Self "healthcheck.ps1")
