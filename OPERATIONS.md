> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

## Backups with the v0.7 launcher

Use **BACKUP-CARE.cmd** in the extracted folder to read the same development configuration as START-CARE.cmd. You can pass the original backend directory as the first argument. This requires PostgreSQL 16 client tools on PATH, the original FILE_KEY, and a dedicated 64-hex-character BACKUP_KEY. Keep copies of your settings and keys separately in secure storage. Stop writes during the backup. Confirm that encrypted archives have been copied to a separate protected location.

After building the API, run `node backend/ops/backup-local.mjs restore-test` from the project root to exercise an isolated recovery. The test leaves a separate database and recovered documents for review. Clean them up privately when finished. The optional Windows scheduled task below uses this same helper on the default settings path at 8 pm local time. Register only after a successful manual backup and restore. It has not been installed for you. Direct npm backup commands below use the .env in their own backend directory.

> **Local AI update** · Start with [AI_START.md](AI_START.md) and [AI_RELEASE.md](AI_RELEASE.md). They supersede the earlier chat, setup and test details below.

# Operation, recovery and verification

## Local administration

Operate from the backend directory with the environment configured. This is an operator CLI, with access controlled by the machine's user account. There is no public admin route or patient impersonation facility.

```powershell
Set-Location .\backend
npm.cmd run build
npm.cmd run status
npm.cmd run sources
npm.cmd run status
```

Status checks the API, database, model, most recent backup directory, source-check dates and aggregate daily security/AI events. The source checker sends only the curated public URLs. It retains a versioned digest and retrieval metadata in private-monitor. A changed digest may reflect markup changes. A successful fetch does not authenticate the medical contents. Review sources and conflicting guidance manually before editing src/evidence.ts and rebuilding both projects. Avoid logging bodies, credentials, uploads, prompts or URL query strings. Add an external failure-rate monitor and alerting before deployment.

## Backup and recovery

For a consistent snapshot, pause writes and stop the API while retaining PostgreSQL. Provide matching major-version pg_dump and pg_restore clients and configure BACKUP_DIR on a protected volume. The backup job encrypts the PostgreSQL custom dump and every referenced original with AES-256-GCM. The document files remain encrypted with the separate application key inside the backup for newer uploads. Back up configuration, both keys, certificates and service credentials separately with access control. Replicate the backup to a second protected location. Set an explicit retention policy and account for erasure requests in retained backups.

```powershell
pg_dump --version
pg_restore --version
npm.cmd run backup
npm.cmd run restore-test
npm.cmd run status
```

The restore test requires CREATEDB. It reads the latest completed archive or a specified folder using `npm.cmd run restore-test -- FOLDER_NAME`. It authenticates the backup, creates a unique restore database and a separate documents directory under BACKUP_DIR, validates files and leaves both available for inspection. It never overwrites the live database. Protect and remove test copies through your administrator when done. The recovery process holds the dump in memory and is for small prototypes. A live-write scheduled snapshot can miss a file added or deleted during backup. Always run a restore drill.

For disaster recovery, stop writes, verify the restored schema, account counts and document downloads in isolation, restore the original FILE_KEY, then point DATABASE_URL and UPLOAD_DIR at the verified copies. Rotate JWT_SECRET and OTP_PEPPER to invalidate stale sessions and codes. Restart the service, verify access isolation and preserve the old database until sign-off. Roll back by restoring the previous connection settings. Never remove existing Docker volumes.

For an optional daily 20:00 Windows task run the following from the backend directory after testing a manual backup. The user must be logged in and Docker available. Use a quiet period and verify the result. This task has not been installed on your computer.

```powershell
..\schedule-backup.ps1
Get-ScheduledTaskInfo -TaskName NexoraCareLocalBackup
```

## Testing safely

Use a separate checkout and a new disposable PostgreSQL database named nexora_test. Use independent test secrets and never point tests at your normal account store. Configure backend/.env with the test URL, SMTP_HOST=127.0.0.1, SMTP_PORT=2526, SMTP_SECURE=false, temporary credentials, SMTP_FROM=test@example.test and APP_ORIGIN=http://127.0.0.1:5173. Port 2526 must be free. Both the integration and browser test run a local SMTP receiver. The API must be running against this test database. Keep production mail settings out of this checkout.

```powershell
# Terminal 1 in backend
npm.cmd run db:migrate
npm.cmd run build
npm.cmd start
# Terminal 2 in backend
node --test tests/rules.mjs
$env:TEST_BACKUP="yes"
# Set this flag only with a deliberately unavailable test Ollama service.
$env:TEST_AI_OFFLINE="yes"
npm.cmd test
# Terminal 3 in frontend
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 5173
# Terminal 2 in backend after integration tests finish
npm.cmd install --no-save --package-lock=false playwright
npx.cmd playwright install chromium
node tests/browser.cjs
```

The browser test writes only public-screen screenshots, creates a test-only account and exercises the authenticated flow. The backup test leaves an isolated restore copy. Dispose of the dedicated test environment securely. Do not run the two SMTP tests simultaneously.

## Deployment boundary

No public deployment was performed. For a private staging instance, build both projects, serve frontend/dist with an HTTPS reverse proxy and forward /api including cookies to the single Express instance on loopback. Run npm start from backend with its data folder and production dependencies available. Set NODE_ENV=production, COOKIE_SECURE=true, COOKIE_SAME_SITE=lax, APP_ORIGIN to the HTTPS origin, and use trusted certificate validation for PostgreSQL. Restrict proxy trust to one controlled hop, strip untrusted forwarding headers and disable caching of API traffic. Use an isolated, nonprivileged service account, an encrypted volume for PostgreSQL, temporary OCR files, backups and uploads, and a separate migration role. Keep Ollama and PostgreSQL private. Permit same-origin scripts, WebAssembly and blob workers needed for local Draco decoding. Apply body limits, patch document processors and sandbox the OCR/PDF jobs before accepting untrusted files. The included local Compose service is for development.

## Privacy and release review

Consult Indian counsel on the [Digital Personal Data Protection Act](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf) and [2025 Rules and phased commencement](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf#page=24). Confirm effective provisions on the deployment date, identify the responsible operator and processor relationships, define clear purpose-specific notices and withdrawal, assess children and verified guardian consent, language access, data minimisation, access and correction, retention, erasure, grievances, breach handling, international transfers and applicable health or medical-device obligations. The age checkbox is self-attestation. Account deletion cannot remove independent backups or external provider records. There is no certification or clinical approval. Complete a clinician review, native-language review, professional security assessment and asset-rights clearance before any patient-facing deployment.
