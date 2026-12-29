@echo off
cd /d "%~dp0"
node kit/serve.mjs --open
if errorlevel 1 pause
