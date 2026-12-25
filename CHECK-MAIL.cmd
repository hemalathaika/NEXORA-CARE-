@echo off
setlocal
cd /d "%~dp0"
echo This optional check connects to the configured SMTP service. It sends no email.
node backend\ops\check-mail.mjs %*
pause
