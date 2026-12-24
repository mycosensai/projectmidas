# Starts Project Midas locally: web console + libtorrent swarm control.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$port = 8787
$swarmPort = 8790
$venvPython = Join-Path $env:LOCALAPPDATA 'hermes\cache\scratch\bt313\Scripts\python.exe'

$env:MIDAS_PORT = $port
$env:MIDAS_SWARM_URL = "http://127.0.0.1:$swarmPort"

if (Test-Path $venvPython) {
  Start-Process -FilePath $venvPython -ArgumentList 'swarm.py' -WorkingDirectory $root
  Start-Sleep -Seconds 1
} else {
  Write-Warning "libtorrent venv not found at $venvPython — swarm disabled; web only."
}

Start-Process -FilePath 'python' -ArgumentList 'server.py' -WorkingDirectory $root
Start-Sleep -Seconds 2
Write-Host "Web:   http://127.0.0.1:$port/"
Write-Host "Swarm: http://127.0.0.1:$swarmPort/health"
Write-Host "Stop:  close this window's child processes or Ctrl+C the servers."
