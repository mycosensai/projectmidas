@echo off
setlocal
cd /d "%~dp0"
if exist "%ProgramData%\MidasMesh\repo\selfhost\healthcheck.ps1" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%ProgramData%\MidasMesh\repo\selfhost\healthcheck.ps1"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0repo\selfhost\healthcheck.ps1"
)
pause
