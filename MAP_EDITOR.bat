@echo off
cd /d "%~dp0"
if not exist "Fifty_Winters.html" (
  echo The game build is missing. Building it now...
  call BUILD.bat
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
start "" http://127.0.0.1:4173
node map-editor-server.js
pause
