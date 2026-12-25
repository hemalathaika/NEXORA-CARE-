@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 or newer first.
 pause
 exit /b 1
)
title NEXORA-CARE Royal - Full website
echo Leave this window open. Ctrl+C stops the website.
node.exe "%~dp0NEXORA-EMAIL.mjs" "%~dp0." %*
if errorlevel 1 pause
