@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 or newer first.
 pause
 exit /b 1
)
node backend\ops\start-local.mjs --practice
if errorlevel 1 pause
