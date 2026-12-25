@echo off
setlocal
cd /d "%~dp0"
echo This optional test sends a fictional sentence to Shunya Labs and may incur fees.
powershell.exe -NoProfile -Command "$lang=Read-Host 'Language code such as te, en or hi'; $s=Read-Host 'Shunya API key' -AsSecureString; try { $env:SHUNYALABS_API_KEY=([System.Net.NetworkCredential]::new('', $s)).Password; node assistant/test/voice-review.mjs $lang --send-synthetic } finally { Remove-Item Env:SHUNYALABS_API_KEY -ErrorAction SilentlyContinue; $s.Dispose() }"
pause
