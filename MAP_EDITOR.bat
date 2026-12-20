@echo off
cd /d "%~dp0"
echo Building The Sallow with the latest source files...
call BUILD.bat
if errorlevel 1 (
  echo The game build failed. Fix the build errors before opening the editor.
  pause
  exit /b 1
)
start "" http://127.0.0.1:4173
node map-editor-server.js
pause
