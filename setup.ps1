$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Backend = Join-Path $Root "backend"
$Frontend = Join-Path $Root "frontend"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Node.js 22.12+ is required. Install Node.js 22 LTS first." }
$NodeVersion = (node -p "process.versions.node").Trim()
$Major = [int]($NodeVersion.Split('.')[0])
$Minor = [int]($NodeVersion.Split('.')[1])
if ($Major -lt 22 -or ($Major -eq 22 -and $Minor -lt 12)) { throw "Node.js 22.12+ required. Found $NodeVersion." }
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw "Docker Desktop is required for the included PostgreSQL service. Alternatively configure an external PostgreSQL 16 database manually." }

$BackendEnv = Join-Path $Backend ".env"
$RootEnv = Join-Path $Root ".env"
function New-NexoraSecret {
  return (node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))").Trim()
}
if (-not (Test-Path $RootEnv)) {
  if (Test-Path $BackendEnv) {
    $DbPassword = (node --env-file="$BackendEnv" -e "process.stdout.write(decodeURIComponent(new URL(process.env.DATABASE_URL).password))")
    if (-not $DbPassword -or $DbPassword -notmatch '^[a-zA-Z0-9_.-]+$') {throw "Set POSTGRES_PASSWORD in root .env using your existing database credential."}
  } else {
    $DbPassword = New-NexoraSecret
  }
  [System.IO.File]::WriteAllText($RootEnv,"POSTGRES_PASSWORD=$DbPassword", [System.Text.UTF8Encoding]::new($false))
}
$HostPort = node --env-file="$RootEnv" -e "process.stdout.write(process.env.NEXORA_DB_PORT||'15432')"
if ($HostPort -notmatch '^[0-9]{1,5}$' -or [int]$HostPort -lt 1 -or [int]$HostPort -gt 65535) { throw "Invalid NEXORA_DB_PORT." }
if (-not (Test-Path $BackendEnv)) {
  $DbPassword = (node --env-file="$RootEnv" -e "process.stdout.write(encodeURIComponent(process.env.POSTGRES_PASSWORD||''))")
  if (-not $DbPassword) { throw "Set POSTGRES_PASSWORD in root .env" }
  Copy-Item (Join-Path $Backend ".env.example") $BackendEnv
  $Jwt = node -e "process.stdout.write(require('crypto').randomBytes(48).toString('hex'))"
  $Pepper = node -e "process.stdout.write(require('crypto').randomBytes(48).toString('hex'))"
  $Content = Get-Content $BackendEnv -Raw
  $Content = $Content.Replace("127.0.0.1:15432/","127.0.0.1:$HostPort/").Replace("replace_db_password", $DbPassword).Replace("replace_with_at_least_32_random_bytes", $Jwt).Replace("replace_with_another_32_random_bytes", $Pepper)
  [System.IO.File]::WriteAllText($BackendEnv, $Content, [System.Text.UTF8Encoding]::new($false))
}
foreach ($Key in @("FILE_KEY","BACKUP_KEY")) {
  $Existing = Get-Content $BackendEnv -Raw
  if ($Existing -notmatch "(?m)^$Key=") {
    [System.IO.File]::AppendAllText($BackendEnv, "`r`n$Key=$(New-NexoraSecret)`r`n")
  } elseif ($Existing -match "(?m)^$Key=[ \t]*\r?$") {
    $Updated = $Existing -replace "(?m)^$Key=[ \t]*\r?$","$Key=$(New-NexoraSecret)"
    [System.IO.File]::WriteAllText($BackendEnv,$Updated,[System.Text.UTF8Encoding]::new($false))
  }
}
$FrontendEnv = Join-Path $Frontend ".env.local"
if (-not (Test-Path $FrontendEnv)) { Copy-Item (Join-Path $Frontend ".env.example") $FrontendEnv }

Write-Host "Starting PostgreSQL..." -ForegroundColor Cyan
Push-Location $Root
try { docker compose up -d db; if ($LASTEXITCODE -ne 0) { throw "Database startup failed." } } finally { Pop-Location }

$Ready = $false
for ($i=0; $i -lt 30; $i++) {
  Push-Location $Root
  try { docker compose exec -T db pg_isready -U nexora -d nexora_care *> $null; if ($LASTEXITCODE -eq 0) { $Ready = $true; break } }
  finally { Pop-Location }
  Start-Sleep -Seconds 2
}
if (-not $Ready) { throw "PostgreSQL did not become ready. Check Docker Desktop and run docker compose logs db." }

Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
Push-Location $Frontend
try { npm.cmd ci; if ($LASTEXITCODE -ne 0) { throw "Frontend npm install failed." } } finally { Pop-Location }

Write-Host "Installing backend dependencies..." -ForegroundColor Cyan
Push-Location $Backend
try { npm.cmd ci; if ($LASTEXITCODE -ne 0) { throw "Backend npm install failed." } } finally { Pop-Location }

Write-Host "Checking backend and frontend builds..." -ForegroundColor Cyan
Push-Location $Backend
try { npm.cmd run build; if ($LASTEXITCODE -ne 0) { throw "Backend build failed. Fix the reported TypeScript errors before continuing." } } finally { Pop-Location }
Push-Location $Frontend
try { npm.cmd run build; if ($LASTEXITCODE -ne 0) { throw "Frontend build failed. Fix the reported TypeScript errors before continuing." } } finally { Pop-Location }
Push-Location $Backend
try { npm.cmd run test:medical-knowledge; if ($LASTEXITCODE -ne 0) { throw "Medical knowledge tests failed." } } finally { Pop-Location }
Push-Location $Backend
try { npm.cmd run test:patient-context; if ($LASTEXITCODE -ne 0) { throw "Patient context tests failed." } } finally { Pop-Location }

Write-Host "Applying database schema..." -ForegroundColor Cyan
Push-Location $Backend
try { node ops/check-db.mjs; if ($LASTEXITCODE -ne 0) { throw "Stopped before migration. See INSTALLATION_GUIDE.md." } } finally { Pop-Location }
Push-Location $Backend
try { npm.cmd run db:migrate; if ($LASTEXITCODE -ne 0) { throw "Database migration failed." } } finally { Pop-Location }

Write-Host ""
Write-Host "Local database and dependencies are ready." -ForegroundColor Green
Write-Host "Before using registration, configure SMTP_* in backend\.env."
Write-Host "For local AI, start your existing Ollama service with qwen3:1.7b."
Write-Host "Before using Shunya voice, configure SHUNYALABS_API_KEY in backend\.env."
Write-Host "Then run .\run-dev.ps1"
