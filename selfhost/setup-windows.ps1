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
.PARAMETER TailscaleServe  Also enable tailscale serve (HTTPS on the tailnet) for port 8787.
.PARAMETER ResetAdmin      Prompt for a new admin password even if one is configured.
.PARAMETER AdminPasswordFile  Read the admin password from a file (non-interactive).
.PARAMETER RepoDir         Use an existing checkout instead of cloning.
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
  [string]$RepoDir = ""
)
$ErrorActionPreference = "Stop"

$RepoUrl = if ($env:MIDAS_REPO_URL) { $env:MIDAS_REPO_URL } else { "https://github.com/mycosensai/projectmidas.git" }
$Branch = if ($env:MIDAS_BRANCH) { $env:MIDAS_BRANCH } else { "feat/midas-mesh-v1" }
$DataDir = if ($env:MIDAS_DATA_DIR) { $env:MIDAS_DATA_DIR } else { Join-Path $env:ProgramData "MidasMesh" }
$Port = if ($env:MIDAS_PORT) { [int]$env:MIDAS_PORT } else { 8787 }
$BtPort = if ($env:MIDAS_TORRENT_PORT) { [int]$env:MIDAS_TORRENT_PORT } else { 6881 }
$WebseedPort = if ($env:MIDAS_WEBSEED_PORT) { [int]$env:MIDAS_WEBSEED_PORT } else { 6882 }
$Config = Join-Path $DataDir "config.env"
$Tools = Join-Path $DataDir "tools"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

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
if (-not (Have git)) { Winget-Install "Git.Git" }
$nodeOk = $false
if (Have node) { $nodeOk = ([int]((node -v).TrimStart("v").Split(".")[0]) -ge 20) }
if (-not $nodeOk) { Winget-Install "OpenJS.NodeJS.LTS" }
if (-not (Have node)) { throw "Node.js not found after install. Open a new elevated PowerShell and rerun." }
Write-Host "Node $(node -v), npm $(npm -v)"

# ---------- 2. repo ----------
Say "Getting the Midas Mesh source ($Branch)"
$parentRepo = Split-Path -Parent $ScriptDir
if ($RepoDir) { $Repo = (Resolve-Path $RepoDir).Path }
elseif ((Test-Path (Join-Path $parentRepo "worker\wrangler.toml")) -and ($ScriptDir -ne (Join-Path $DataDir "repo\selfhost"))) { $Repo = $parentRepo }
else { $Repo = Join-Path $DataDir "repo" }

New-Item -ItemType Directory -Force -Path $DataDir | Out-Null
if (-not (Test-Path (Join-Path $Repo "worker\wrangler.toml"))) {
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
if (-not (Test-Path $Wrangler)) { & npm install --prefix $Tools --no-audit --no-fund wrangler@4 | Out-Null }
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
function Stop-Port([int]$p) {
  Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
  }
}

if (-not $NoServices) {
  Say "Registering auto-start scheduled tasks (run as SYSTEM at startup)"
  Register-StartupTask "MidasMesh Worker" $runner
  Stop-ScheduledTask -TaskName "MidasMesh Worker" -ErrorAction SilentlyContinue
  Stop-Port $Port
  Start-ScheduledTask -TaskName "MidasMesh Worker"
} else {
  Say "Skipping services; starting worker in background"
  Stop-Port $Port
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
  if (-not (Have ollama)) { Winget-Install "Ollama.Ollama" }
  [Environment]::SetEnvironmentVariable("OLLAMA_HOST", "0.0.0.0:11434", "Machine")
  Get-Process -Name "ollama*" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep 2
  $ollamaExe = (Get-Command ollama -ErrorAction SilentlyContinue).Source
  if (-not $ollamaExe) { $ollamaExe = Join-Path $env:LOCALAPPDATA "Programs\Ollama\ollama.exe" }
  if (-not $NoServices) {
    $ollamaRunner = Join-Path $DataDir "run-ollama.cmd"
    [IO.File]::WriteAllLines($ollamaRunner, [string[]]@("@echo off", "set OLLAMA_HOST=0.0.0.0:11434", "`"$ollamaExe`" serve >> `"$DataDir\logs\ollama.log`" 2>&1"))
    Register-StartupTask "MidasMesh Ollama" $ollamaRunner
    Stop-ScheduledTask -TaskName "MidasMesh Ollama" -ErrorAction SilentlyContinue
    Start-ScheduledTask -TaskName "MidasMesh Ollama"
  } else {
    $env:OLLAMA_HOST = "0.0.0.0:11434"
    Start-Process -FilePath $ollamaExe -ArgumentList "serve" -WindowStyle Hidden
  }
  for ($i = 0; $i -lt 30; $i++) { try { Invoke-RestMethod "http://127.0.0.1:11434/api/tags" -TimeoutSec 3 | Out-Null; break } catch { Start-Sleep 2 } }
  $models = $cfg["MIDAS_OLLAMA_MODELS"]
  $answer = Read-Host "Ollama models to pull (space separated) [$models]"
  if ($answer) { $models = $answer; $cfg["MIDAS_OLLAMA_MODELS"] = $models; Save-Config }
  $env:OLLAMA_HOST = "127.0.0.1:11434"
  foreach ($m in ($models -split "\s+" | Where-Object { $_ })) { Write-Host "ollama pull $m"; & $ollamaExe pull $m }
} else { Say "Skipping Ollama" }

# seeder (after Ollama so GGUF import works)
Write-Runners
if (-not $NoServices) {
  Register-StartupTask "MidasMesh Seeder" $seedRunner
  Stop-ScheduledTask -TaskName "MidasMesh Seeder" -ErrorAction SilentlyContinue
  Stop-Port $WebseedPort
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
