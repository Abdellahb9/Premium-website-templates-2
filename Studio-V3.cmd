@echo off
cd /d "%~dp0"
call npm.cmd run v3:build || exit /b 1
call npm.cmd run v3:studio
if errorlevel 1 pause
