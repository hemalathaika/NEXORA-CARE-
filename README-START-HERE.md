> **Royal Lung 1.1** | See [LUNG-UPGRADE.md](LUNG-UPGRADE.md) for the new screening workflow, tests and limitations.

# NEXORA-CARE Royal • Windows quick start

This upgrade is an adult research preview. Use fictional examples only. There is no clinically validated disease prediction. Read ROYAL.md for implementation details, verification and limits. Older project guides and test records describe earlier builds.

## Try the website first

1. Extract the entire ZIP to a new folder. Keep your previous installation intact.
2. Open the inner NEXORA-CARE directory containing START-CARE.cmd. Open PowerShell here. Node.js 24 or newer is required.
3. Run the guest demo with the following command and open http://127.0.0.1:4318. Press Ctrl+C to stop.

```powershell
.\START-DEMO.cmd
```

NEXORA-Preview.html also opens the guest questionnaires without a server. The standalone HTML has no account, report storage or AI service.

## Connect your existing installation

Keep Docker Desktop running with your original nexora-care-postgres container. Stop older NEXORA web servers. Check the existing backend's .env path, keys, uploads and database before starting. Existing local installations use database nexora_care and user nexora. The launcher detects the container's published loopback port, including 15432. It installs locked packages, compiles the website and applies the additive schema. First run needs internet access to npm.

Back up the original database, encrypted files and keys separately before upgrade. BACKUP-CARE.cmd needs a separate BACKUP_KEY in the original configuration and PostgreSQL client tools on PATH. Avoid writes during backup. Use the full path to the backend folder containing your original .env if there are multiple installations.

```powershell
$old = Read-Host "Full path to the original backend folder"
if (Test-Path -LiteralPath (Join-Path $old '.env')) {
    .\BACKUP-CARE.cmd "$old"
}
```

Verify that the backup succeeded. The following command explicitly selects that same installation.

```powershell
.\START-CARE.cmd "$old"
```

Alternatively run `.\START-CARE.cmd` to use automatic discovery. Confirm the selected folder printed before continuing. Do not overwrite existing .env files, rotate FILE_KEY, reset PostgreSQL or recreate volumes. The website opens at http://127.0.0.1:5174. The API listens on loopback port 4000. Press Ctrl+C to stop.

Enter at the sender prompt uses stored SMTP settings if available. Registration and reset need a working sender. Enter a Gmail sender and App Password only in the launcher prompts if configuring interactively. The Shunya key prompt is optional. Enable voice consent only if you want to send speech or text to the provider. Ollama and the configured model are required for local generation. Optional OLLAMA_EMBED_MODEL enables vector retrieval with a compatible installed embedding model. Keyword retrieval and questionnaire guidance work without them.

For an isolated temporary exercise with Docker, run `.\START-PRACTICE.cmd` and use an @example.test address. The test inbox appears in the terminal. Never use this mode for persistent data.

## Developer build

The frontend, backend and backend/reader each have a lockfile. Use backend/.env.example, frontend/.env.example and the root .env.example only as templates for new environments. Generate independent random secrets. Never place secrets in VITE_ variables. Keep the existing configured backend unchanged. See INSTALLATION_GUIDE.md for earlier platform setup details.

```powershell
npm.cmd ci --prefix backend
npm.cmd ci --prefix backend/reader
npm.cmd ci --prefix frontend
npm.cmd run build --prefix backend
npm.cmd run build --prefix frontend
npm.cmd test --prefix assistant
```

The source migration is backend/src/db/schema.sql. In a separately configured backend directory run `npm.cmd run db:migrate` and `npm.cmd start`. For local development match APP_ORIGIN to http://127.0.0.1:5173 and run `npm.cmd run dev --prefix frontend -- --host 127.0.0.1` from the project root in a second window.

## Reproduce checks

Only use an isolated empty PostgreSQL database named nexora_test on loopback for the API tests. Do not run the tests with your usual .env or an existing application server. Use a clean extraction with no .env files. Set DATABASE_URL to the test connection and UPLOAD_DIR to a new private test directory. Set APP_ORIGIN=http://127.0.0.1:5173, PORT=4000, SMTP_HOST=127.0.0.1, SMTP_PORT=2529, SMTP_USER=local, SMTP_FROM=test@example.test, AI_PROVIDER=ollama and NODE_ENV=test. Generate distinct values for SMTP_PASS, JWT_SECRET, OTP_PEPPER and FILE_KEY. Use 32 random bytes encoded as 64 hex digits for each. Leave provider keys and OLLAMA_EMBED_MODEL unset. Use this command in PowerShell to generate each value locally.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

From backend run these commands with that test environment.

```powershell
node tests/royal-migrate.mjs
npm.cmd run db:migrate
node --test tests/royal.mjs tests/royal-vector.mjs tests/report-reading.mjs
node --import tsx tests/languages.mjs
npm.cmd run test:patient-context
npm.cmd run test:medical-knowledge
npm.cmd start
```

In a second terminal with the same test settings, from backend run `node tests/royal-db.mjs` followed by `npm.cmd test`. The test creates its own SMTP listener, uses synthetic accounts and waits a minute for the upload limiter. For backup testing set BACKUP_DIR and a separate BACKUP_KEY, install matching pg_dump and pg_restore, then run `npm.cmd run backup` and `npm.cmd run restore-test` with permission to create an isolated restore database. Review OPERATIONS.md for recovery.

For UI checks install Python Playwright with Chromium or set CHROMIUM_BIN. From the root run `python frontend/royal-browser.py` against Vite at 127.0.0.1 port 5173. Run `python royal-review/demo.py` with the guest demo running. The browser tests use synthetic information only. Screenshots from this release are in royal-review.
