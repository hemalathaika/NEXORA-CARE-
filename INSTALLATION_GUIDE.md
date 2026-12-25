> **Royal release** · [Start here](README-START-HERE.md) · [Current changes, tests and limitations](ROYAL.md). The following material is historical. Older navigation, model options and screenshots do not describe the current website.

> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Already running v0.5?** Back up your data, keep the old folder and open **START-CARE.cmd** in this new folder. Use [the integrated guide](NEXORA-QUICKSTART.md) for Reports and real email. The remaining manual setup notes are for fresh installations or earlier developer workflows.

# NEXORA-CARE on Windows PowerShell 5.1

Open **START-DEMO.cmd** for the prebuilt local website, 3D anatomy and guest assistant. **START-PRACTICE.cmd** adds a temporary database with a local test inbox. See [NEXORA-QUICKSTART.md](NEXORA-QUICKSTART.md) before connecting an existing installation.

## Preserve the existing project first

Keep a private copy of the existing folder with hidden files, root .env, backend/.env, backend/private-uploads, backups and any custom upload location. Keep your encryption keys. Back up the database using OPERATIONS.md if accessible. Stop old development terminals. Merge updated source files into that same project directory after backup, preserving your private files, project name and Docker volume. The release contains templates only. Check the existing Compose project and mount before starting. Do not use volume removal, database reinitialisation or a new project name as a password fix.

For the reported installation, run these commands in the project terminal. Substitute your actual path if different.

```powershell
Set-Location 'C:\Users\Shoieb\Downloads\NEXORA-CARE-Updated\NEXORA-CARE'
Get-Location
Test-Path .\setup.ps1
docker compose ls
docker compose ps
docker volume ls
docker inspect nexora-care-postgres --format '{{range .Mounts}}{{println .Name .Destination}}{{end}}'
```

For a fresh installation skip the inspection of the existing container. Open the extracted project folder instead. Review the scripts. If local policy permits, enable them just for this terminal.

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
Unblock-File .\setup.ps1
Unblock-File .\run-dev.ps1
.\setup.ps1
```

On first setup the script creates private environment files and keys. It starts the Compose db service, runs locked installs and verifies the published port and an application SQL login before applying additive changes. A blocked port, wrong password and failed migration are separate problems. npm audit warnings do not explain PostgreSQL authentication errors.

## Recover from 28P01 without erasing the database

In the same project terminal check the actual address. Open both configuration files privately. Never send .env contents, passwords or connection strings to chat.

```powershell
docker compose port db 5432
notepad .\.env
notepad .\backend\.env
```

1. Match DATABASE_URL after the @ to the reported host and published port. This release defaults to 127.0.0.1:15432/nexora_care. The container still uses 5432. To change the host port set NEXORA_DB_PORT in root .env, change the backend URL to match and rerun setup. Keep the user nexora. Check for overriding Windows environment variables without printing their values using Test-Path Env:DATABASE_URL and Test-Path Env:POSTGRES_PASSWORD.
2. Restore the original working password in root POSTGRES_PASSWORD and in backend DATABASE_URL. URL-encode special characters in the URL password only. Preserve FILE_KEY, BACKUP_KEY, JWT_SECRET and OTP_PEPPER. An existing volume retains the password chosen at initialisation.
3. If the original password is lost, only the authorized owner of this dedicated local database should change the role password. This changes login for every client of the role. After checking backups and other clients, use the following command if local socket administration is permitted.

```powershell
docker compose exec db psql -U nexora -d nexora_care
```

At the psql prompt run the following. Type the intended strong password twice at the hidden prompts. The script-generated root password can be used if it is still private and matches the backend URL.

```text
\password nexora
\q
```

If local administration is denied, obtain the original credential or contact the database owner. Leave authentication settings and volumes intact. After correcting the credential in both files rerun setup.

```powershell
.\setup.ps1
notepad .\backend\.env
ollama list
Invoke-RestMethod http://127.0.0.1:11434/api/tags
.\run-dev.ps1
```

Set AI_PROVIDER=ollama and OLLAMA_MODEL=qwen3:1.7b. Start Ollama separately if unavailable. SMTP settings in README.md are required for real email codes. The English OCR and PDF reader are included in backend/reader. Shunya speech requires internet, a server key and permission. If npm flags pending scripts, review the named dependency in its own directory before permitting it. Avoid forced upgrades.

After both terminals are ready, visit http://localhost:5173 and check http://localhost:4000/api/health. Use localhost for the UI so the configured origin matches. Stop both development servers with Ctrl+C. Use docker compose stop db to pause the development database. The Windows procedure needs verification on your PC.
