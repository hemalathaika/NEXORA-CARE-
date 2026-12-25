> **Royal Lung 1.1** | See [LUNG-UPGRADE.md](LUNG-UPGRADE.md) for the new screening workflow, tests and limitations.

> **Royal release** · [Start here](README-START-HERE.md) · [Current changes, tests and limitations](ROYAL.md). The following material is historical. Older navigation, model options and screenshots do not describe the current website.

> **NEXORA-CARE v0.9** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/v0.9/README.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

[New in v0.9 · 3D, AI, Screenings and report sharing](CONNECTED-CARE.md)

[Voice and language update • How to test](VOICE-UPDATE.md)

**Already running v0.5?** Back up your data, keep the old folder and open **START-CARE.cmd** in this new folder. Use [the integrated guide](NEXORA-QUICKSTART.md) for Reports and real email. The remaining manual setup notes are for fresh installations or earlier developer workflows.

# NEXORA-CARE: Explainable AI for Early Disease Screening

**Windows and database login recovery** · Start with [INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md). See [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md) for this release.

AI-assisted early health screening and risk assessment for education. This is an unvalidated adult prototype. It cannot determine whether you have a disease. Keep real medical data out of development and use a qualified clinician for advice.

## Open it now

Open **START-DEMO.cmd** for the prebuilt local website, 3D anatomy and guest assistant. **START-PRACTICE.cmd** adds a temporary database with a local test inbox. See [NEXORA-QUICKSTART.md](NEXORA-QUICKSTART.md) before connecting an existing installation.

## Windows 11 setup

1. Extract the ZIP. Open PowerShell in the extracted NEXORA-CARE directory. Use Node 22.12+ or 24 LTS, npm and Docker Desktop with Compose v2. Start Docker Desktop. Local OCR is included. For backup and recovery add the **PostgreSQL 16** client tools to PATH.
2. Existing installation owners should restore their own backend/.env and private-uploads folder into the corresponding locations first. Keep the same Docker project name, database URL, existing volume and keys. Check the existing Compose project and volume before starting. Do not create a second DB over your normal installation. Back up existing records first. The migration only creates missing tables, indexes and columns. No database or private credentials were in the supplied archive.
3. Run the commands below. If script execution is restricted, review the included scripts and use your organisation's approved local script policy.

```powershell
node --version
npm.cmd --version
docker compose version
docker compose ls
docker volume ls
ollama list
.\setup.ps1
notepad .\backend\.env
```

Setup generates the root database password and distinct backend secrets for a fresh installation, starts the database, installs locked packages and runs the migration. For an existing database, use the **existing** password in root .env and the matching URL in backend/.env. Updating a Compose environment value does not rotate an existing volume's credentials. If using an external PostgreSQL instance, skip setup.ps1, configure the templates manually and use the manual build below. Never commit .env files.

### Configure the backend

- **Email** requires SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS and SMTP_FROM for a permitted sender. Use a provider app password when applicable. Port 587 normally uses STARTTLS with SMTP_SECURE=false. Port 465 typically uses true. Registration and resets require a working mailbox. No master code or hidden login exists.
- **Local assistant** defaults to AI_PROVIDER=ollama, OLLAMA_BASE_URL=http://127.0.0.1:11434 and OLLAMA_MODEL=qwen3:1.7b. Match the exact tag shown by ollama list. Leave AI_API_KEY empty. No reinstallation or model download is required for your existing installation. If the Ollama app is stopped, run `ollama serve` once in a separate terminal. An optional OLLAMA_EMBED_MODEL must name an already installed embedding model compatible with /api/embed. On 16 GB hardware leave this empty initially. Inference uses one local job at a time, 4096 context tokens and a 900-token output cap. The server buffers streamed tokens until it has a complete reply. Reduce context or raise AI_TIMEOUT_MS if needed.
- **Optional hosted model** requires explicit AI_PROVIDER=hosted, an HTTPS OpenAI-compatible AI_BASE_URL, AI_MODEL and AI_API_KEY. Legacy configurations with an AI_API_KEY and no provider select hosted mode. Review data transfer and obtain specific consent before enabling hosted AI. Do not use clinical records.
- **Voice** uses the backend SHUNYALABS_API_KEY. Token, transcription and synthesis endpoints are configured in backend/.env.example. Microphone capture requires localhost or HTTPS. Voice input stops after one minute and returns a transcript to review. Check service language and voice coverage.
- **Documents** require FILE_KEY with 64 hex characters. Use a separate BACKUP_KEY of the same length. Keep the keys separately in a secure vault. Missing keys can make encrypted content unrecoverable. The bundled English reader runs in a separate process. Default upload limit is 12 MB.
- **Frontend** uses only VITE_API_BASE_URL=/api. During development Vite proxies this to loopback port 4000. Set APP_ORIGIN to the exact frontend origin. Use localhost consistently. Re-open the servers after configuration changes.

```powershell
Invoke-RestMethod http://127.0.0.1:11434/api/tags
.\run-dev.ps1
```

After the two terminals start, run these from the project root.

```powershell
Invoke-RestMethod http://127.0.0.1:4000/api/health
Start-Process "http://localhost:5173"
```

In Sign in choose Create account, verify the email, then open My health → Profile. Grant only the permissions you need. The dashboard lists reminders, journal entries and recent documents. Use History for prior answers. Guest answers are temporary and are cleared on navigation. Opt in to background reminders in the dashboard. Alerts stay in the app.

### Manual build or update

With the database running and backend/.env configured, use these commands. On a new manual installation generate four independent secrets by running the random generator four times and assigning its output to JWT_SECRET, OTP_PEPPER, FILE_KEY and BACKUP_KEY respectively. Keep existing keys unchanged for an upgrade.

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
Push-Location .\backend
npm.cmd ci
npm.cmd run db:migrate
npm.cmd run build
node --test tests/rules.mjs tests/xai.mjs
Pop-Location
Push-Location .\frontend
npm.cmd ci
npm.cmd run build
npm.cmd run offline
Pop-Location
```

The shared public question and evidence modules are in backend/src. Keep both directories together during frontend builds. Only the public screening, calculation and evidence modules are imported into the web client. The original seven GLBs remain byte-for-byte unchanged. See ATTRIBUTION.md before reuse. This archive excludes node_modules, local environments, uploaded documents, runtime logs, private backups and database volumes.

## Operations and deployment

Read OPERATIONS.md for deployment, backups, restore, tests and monitoring. API.md lists the endpoints. EVIDENCE.md documents eligibility and evidence limits. BUILD-STATUS.md records what ran, what still needs services and what requires review.
