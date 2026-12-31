@echo off
cd /d "%~dp0"
if not exist "published\00-Studio-Forma\index.html" node v2/build.mjs
node v2/server.mjs --open --edit
if errorlevel 1 pause
