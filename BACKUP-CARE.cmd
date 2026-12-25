@echo off
setlocal
cd /d "%~dp0"
echo This creates an encrypted local backup. Requires the PostgreSQL client tools and backend dependencies.
if not exist backend\node_modules\pg\package.json (
 pushd backend
 call npm.cmd ci
 if errorlevel 1 (
  popd
  pause
  exit /b 1
 )
 popd
)
node backend\ops\backup-local.mjs backup %*
pause
