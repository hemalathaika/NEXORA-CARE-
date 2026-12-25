@echo off
setlocal
cd /d "%~dp0"
echo Fictional examples only. Optional cloud speech sends audio and text to Shunya Labs and can cost money.
powershell.exe -NoProfile -Command "$s=Read-Host 'Shunya API key' -AsSecureString; try { $env:SHUNYALABS_API_KEY=([System.Net.NetworkCredential]::new('', $s)).Password; node demo.mjs } finally { Remove-Item Env:SHUNYALABS_API_KEY -ErrorAction SilentlyContinue; $s.Dispose() }"
if errorlevel 1 pause
