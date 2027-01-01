# Starts or stops the Midas Mesh scheduled tasks on Windows.
# Never stops a process that is not verifiably Midas Mesh, and never kills whatever owns a port.
# On Start, if the configured port is taken by another program, the next free port is chosen, saved to config.env and printed.
[CmdletBinding()]
param([ValidateSet("Start", "Stop")][string]$Action = "Start")
$DataDir = if ($env:MIDAS_DATA_DIR) { $env:MIDAS_DATA_DIR } else { Join-Path $env:ProgramData "MidasMesh" }
$Config = Join-Path $DataDir "config.env"
$tasks = @("MidasMesh Worker", "MidasMesh Ollama", "MidasMesh Seeder")

function Read-Config {
  $cfg = [ordered]@{}
  if (Test-Path $Config) { foreach ($line in Get-Content $Config) { if ($line -match "^([A-Z0-9_]+)=(.*)$") { $cfg[$Matches[1]] = $Matches[2] } } }
  return $cfg
}
function Test-PortBusy([int]$p) { return [bool](Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue) }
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
function Select-FreePort([int]$start, [string]$kind, [int]$workerPort) {
  $p = $start
  for ($n = 0; $n -lt 200; $n++) {
    if ($kind -eq "worker" -and ($p -eq 6881 -or $p -eq 6882 -or $p -eq 11434)) { $p++; continue }
    if ($kind -eq "seeder" -and $p -eq $workerPort) { $p++; continue }
    if (-not (Test-PortBusy $p)) { return $p }
    if ($kind -eq "worker" -and (Test-MidasWorker $p)) { return $p }
    if ($kind -eq "seeder" -and (Test-MidasSeeder $p)) { return $p }
    $p++
  }
  throw "No free port found near $start"
}

if ($Action -eq "Start") {
  $cfg = Read-Config
  $port = if ($cfg["MIDAS_PORT"]) { [int]$cfg["MIDAS_PORT"] } else { 8790 }
  if ($port -eq 8787 -and -not $env:MIDAS_PORT) { Write-Host "Saved MIDAS_PORT 8787 is now used by another service; moving Midas Mesh to 8790."; $port = 8790 }
  $bt = if ($cfg["MIDAS_TORRENT_PORT"]) { [int]$cfg["MIDAS_TORRENT_PORT"] } else { 6881 }
  $ws = if ($cfg["MIDAS_WEBSEED_PORT"]) { [int]$cfg["MIDAS_WEBSEED_PORT"] } else { 6882 }
  $newPort = Select-FreePort $port "worker" 0
  if ($newPort -ne $port) { Write-Host "Port $port is used by another program; using MIDAS_PORT=$newPort instead (not stopping the other program)." }
  $newBt = Select-FreePort $bt "seeder" $newPort
  if ($newBt -ne $bt) { Write-Host "BitTorrent port $bt is used by another program; using MIDAS_TORRENT_PORT=$newBt instead." }
  $newWs = Select-FreePort $ws "seeder" $newPort
  if ($newWs -ne $ws) { Write-Host "Web seed port $ws is used by another program; using MIDAS_WEBSEED_PORT=$newWs instead." }
  if ($newPort -ne $port -or $newBt -ne $bt -or $newWs -ne $ws -or -not $cfg["MIDAS_PORT"]) {
    $old = "$port"
    $cfg["MIDAS_PORT"] = "$newPort"; $cfg["MIDAS_TORRENT_PORT"] = "$newBt"; $cfg["MIDAS_WEBSEED_PORT"] = "$newWs"
    $cfg["MIDAS_URL"] = "http://127.0.0.1:$newPort"
    [IO.File]::WriteAllLines($Config, [string[]]@($cfg.Keys | ForEach-Object { "$_=$($cfg[$_])" }))
    $runner = Join-Path $DataDir "run-worker.cmd"
    if (Test-Path $runner) {
      $txt = [IO.File]::ReadAllText($runner) -replace "--port \d+", "--port $newPort"
      [IO.File]::WriteAllText($runner, $txt)
    }
    $seedRunner = Join-Path $DataDir "run-seeder.cmd"
    if (Test-Path $seedRunner) {
      $lines = Get-Content $seedRunner | ForEach-Object {
        $_ -replace '^set "MIDAS_PORT=.*"$', "set `"MIDAS_PORT=$newPort`"" -replace '^set "MIDAS_TORRENT_PORT=.*"$', "set `"MIDAS_TORRENT_PORT=$newBt`"" -replace '^set "MIDAS_WEBSEED_PORT=.*"$', "set `"MIDAS_WEBSEED_PORT=$newWs`"" -replace '^set "MIDAS_URL=.*"$', "set `"MIDAS_URL=http://127.0.0.1:$newPort`""
      }
      [IO.File]::WriteAllLines($seedRunner, [string[]]$lines)
    }
  }
  Write-Host "Midas Mesh port: $newPort (BitTorrent $newBt, web seed $newWs)"
  foreach ($t in $tasks) {
    if (Get-ScheduledTask -TaskName $t -ErrorAction SilentlyContinue) { Start-ScheduledTask -TaskName $t; Write-Host "Started $t" }
    else { Write-Host "Task not found: $t (run Install-MidasMesh.cmd first)" }
  }
} else {
  foreach ($t in $tasks) {
    if (Get-ScheduledTask -TaskName $t -ErrorAction SilentlyContinue) { Stop-ScheduledTask -TaskName $t -ErrorAction SilentlyContinue; Write-Host "Stopped $t" }
  }
  # Stop leftover child processes started from the Midas Mesh data folder (command line under our data dir only).
  # Ollama is only stopped if it runs from our data folder copy.
  Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -and ($_.CommandLine -like "*$DataDir*") -and ($_.Name -match "^(node|workerd|ollama|cmd)\.exe$")
  } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Write-Host "Midas Mesh stopped."
}
