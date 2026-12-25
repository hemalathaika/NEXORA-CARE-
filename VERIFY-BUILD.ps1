$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Backend = Join-Path $Root "backend"
$Frontend = Join-Path $Root "frontend"
function Invoke-NpmCheck([string]$Path, [string]$Command, [string]$Label) {
  Push-Location $Path
  try {
    Write-Host "`n=== $Label ===" -ForegroundColor Cyan
    npm.cmd run $Command
    if ($LASTEXITCODE -ne 0) { throw "$Label failed (exit $LASTEXITCODE). See the output above." }
  } finally { Pop-Location }
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Node.js 22.12+ is required." }
$Version = [version](node -p "process.versions.node")
if ($Version -lt [version]"22.12.0") { throw "Node.js 22.12+ required. Found $Version." }
if (-not (Test-Path (Join-Path $Backend "node_modules"))) { throw "Dependencies are missing. Run .\setup.ps1 first." }
if (-not (Test-Path (Join-Path $Frontend "node_modules"))) { throw "Frontend dependencies are missing. Run .\setup.ps1 first." }
Invoke-NpmCheck $Backend "build" "Backend TypeScript build"
Invoke-NpmCheck $Frontend "build" "Frontend TypeScript and Vite build"
Invoke-NpmCheck $Backend "test:medical-knowledge" "Medical knowledge checks"
Invoke-NpmCheck $Backend "test:patient-context" "Patient context checks"
Write-Host "`nAll available build and deterministic checks passed." -ForegroundColor Green
Write-Host "Live database, SMTP, Ollama and Shunya Labs checks require your local services and credentials."
