@echo off
cd /d "%~dp0"
node kit/serve.mjs --open --edit
if errorlevel 1 pause
