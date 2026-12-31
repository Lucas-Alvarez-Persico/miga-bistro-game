@echo off
setlocal
cd /d "%~dp0"
node tools\windows.cjs --content
if errorlevel 1 (
  echo No se pudo actualizar Miga. Revisa el mensaje de arriba.
  pause
  exit /b 1
)
start "" "dist\Miga-Bistro\Miga-Bistro.exe"

