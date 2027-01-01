# Starts or stops the Midas Mesh scheduled tasks on Windows.
[CmdletBinding()]
param([ValidateSet("Start", "Stop")][string]$Action = "Start")
$DataDir = if ($env:MIDAS_DATA_DIR) { $env:MIDAS_DATA_DIR } else { Join-Path $env:ProgramData "MidasMesh" }
$tasks = @("MidasMesh Worker", "MidasMesh Ollama", "MidasMesh Seeder")
if ($Action -eq "Start") {
  foreach ($t in $tasks) {
    if (Get-ScheduledTask -TaskName $t -ErrorAction SilentlyContinue) { Start-ScheduledTask -TaskName $t; Write-Host "Started $t" }
    else { Write-Host "Task not found: $t (run Install-MidasMesh.cmd first)" }
  }
} else {
  foreach ($t in $tasks) {
    if (Get-ScheduledTask -TaskName $t -ErrorAction SilentlyContinue) { Stop-ScheduledTask -TaskName $t -ErrorAction SilentlyContinue; Write-Host "Stopped $t" }
  }
  # Stop leftover child processes started from the Midas Mesh data folder
  Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -and ($_.CommandLine -like "*$DataDir*") -and ($_.Name -match "^(node|workerd|ollama|cmd)\.exe$")
  } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Write-Host "Midas Mesh stopped."
}
