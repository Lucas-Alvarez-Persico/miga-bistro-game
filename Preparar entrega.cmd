@echo off
setlocal
cd /d "%~dp0"
node tools\entrega.cjs
if errorlevel 1 (
  echo No se pudo preparar la entrega. Revisa el mensaje anterior.
  pause
  exit /b 1
)
pause
