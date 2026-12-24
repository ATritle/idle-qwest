@echo off
setlocal
cd /d "%~dp0"
set "NODE_EXE=node"
if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" set "NODE_EXE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
echo Start the realm first. Keep this window private.
"%NODE_EXE%" admin.cjs
if not errorlevel 1 start "" "http://127.0.0.1:4174/admin"
pause
endlocal
