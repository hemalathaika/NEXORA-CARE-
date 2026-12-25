# NEXORA-CARE Phase 4 — packaging and verification notes

## What was changed
- Removed incomplete `node_modules` folders that were bundled in the uploaded archive. Dependencies are restored reproducibly from each `package-lock.json` by `setup.ps1` using `npm ci`.
- Updated `setup.ps1` to stop if backend build, frontend build, medical-knowledge tests, or patient-context tests fail. This prevents the setup from reporting ready after a failed compile/test.
- Added `VERIFY-BUILD.ps1` to rerun the deterministic build and test checks after setup.
- Kept application source, UI, routes, database schema, and feature code unchanged in this packaging pass.

## Verification performed here
- `backend` medical knowledge tests: PASS.
- Full backend build: NOT VERIFIED in this environment because the archive contained incomplete dependency directories and dependency installation could not complete within the available network/runtime window.
- Patient-context test: NOT VERIFIED for the same missing `tsx` dependency.
- Frontend build: NOT VERIFIED because frontend dependencies were not installed.
- Database, SMTP, Ollama, Shunya Labs, browser flows and real email OTP: NOT VERIFIED here; these require local services and/or credentials.

## Windows start steps
1. Extract the ZIP to a normal writable folder (not inside a protected Windows directory).
2. Open PowerShell in the `NEXORA-CARE` folder.
3. Ensure Node.js 22.12+ and Docker Desktop are installed and Docker Desktop is running.
4. Run:

   ```powershell
   Set-ExecutionPolicy -Scope Process Bypass
   .\setup.ps1
   ```

5. After setup completes, run:

   ```powershell
   .\VERIFY-BUILD.ps1
   .\run-dev.ps1
   ```

6. Open `http://localhost:5173`; API health endpoint: `http://localhost:4000/api/health`.

## Important configuration
- `setup.ps1` creates `.env` files and random local secrets. Do not share them.
- Registration/email OTP requires valid SMTP settings in `backend/.env`.
- Local AI requires Ollama running and the configured model available. The current template uses `qwen3:1.7b`.
- Shunya Labs voice requires a valid `SHUNYALABS_API_KEY`.
- No source archive can guarantee zero errors on every Windows machine. This package is configured to fail fast on build/test errors rather than silently continue. End-to-end readiness must be confirmed on the target laptop after dependencies and services are installed.
