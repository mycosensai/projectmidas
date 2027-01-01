@echo off
setlocal
rem Midas Mesh self-host installer for Windows x64. Double-click to run.
net session >nul 2>&1
if errorlevel 1 (
  echo Requesting Administrator permission...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
cd /d "%~dp0"
echo Installing Midas Mesh from %~dp0
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0repo\selfhost\setup-windows.ps1" -Offline -BundleDir "%~dp0."
echo.
echo Setup finished with exit code %errorlevel%.
pause
