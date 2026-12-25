$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Backend = Join-Path $Root "backend"
$Frontend = Join-Path $Root "frontend"
if (-not (Test-Path (Join-Path $Backend ".env"))) { throw "Run .\setup.ps1 first." }
Start-Process powershell -ArgumentList @("-NoExit","-Command","Set-Location '$Backend'; npm.cmd run dev")
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList @("-NoExit","-Command","Set-Location '$Frontend'; npm.cmd run dev")
Write-Host "NEXORA-CARE is starting. Frontend: http://localhost:5173 | API: http://localhost:4000/api/health" -ForegroundColor Green
