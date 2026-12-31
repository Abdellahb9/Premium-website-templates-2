@echo off
cd /d "%~dp0"
node v2/build.mjs || exit /b 1
node v2/server.mjs --open --edit
if errorlevel 1 pause
