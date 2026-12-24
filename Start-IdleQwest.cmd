@echo off
setlocal
cd /d "%~dp0"
set "NODE_EXE=node"
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" set "NODE_EXE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
"%NODE_EXE%" -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)" >nul 2>nul
if errorlevel 1 (
 echo Install Node.js 24 or newer, then try again.
 pause
 exit /b 1
)
set "PORT=4174"
set "REALM_ORIGIN="
echo Idle Qwest - local multiplayer
echo Open http://127.0.0.1:4174/ in your browser.
echo Keep this window open. Press Ctrl+C here to stop the realm.
"%NODE_EXE%" realm.cjs
if errorlevel 1 (
 echo If the realm is already running, use the link above.
 pause
 exit /b 1
)
endlocal
