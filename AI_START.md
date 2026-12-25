> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Already running v0.5?** Back up your data, keep the old folder and open **START-CARE.cmd** in this new folder. Use [the integrated guide](NEXORA-QUICKSTART.md) for Reports and real email. The remaining manual setup notes are for fresh installations or earlier developer workflows.

# NEXORA-CARE • Local AI update for Windows

Mee PC lo already setup ayina **NEXORA-CARE-Updated** project kosam ee steps. Local demo ki fictional details tho test cheyyandi. Clinical use ki inka validation kavali.

## 1. Old version safe ga unchandi

1. Old frontend, backend terminals renditlo **Ctrl+C** nokkandi. Docker Desktop lo **nexora-care-postgres** running undali. Ollama open unchandi.
2. Old project folder ni delete, rename, overwrite cheyyakandi. Old backend settings, uploads and database ee launch ki avasaram. Backup kosam project folder (including hidden .env files and private uploads) ni private location ki copy cheyyandi. UPLOAD_DIR vere location ayithe adi kuda copy cheyyandi.
3. Database lo important data unte first backup verify chesukondi. Windows PowerShell lo ee block container nunchi dated PostgreSQL dump ni mee user folder ki copy chesthundi. Output file ni private ga unchandi. Error vasthe launch ki mundu resolve cheyyandi.

```powershell
$Name = "nexora-before-ai-$(Get-Date -Format yyyyMMdd-HHmmss).dump"
docker exec nexora-care-postgres pg_dump -U nexora -d nexora_care -Fc -f "/tmp/$Name"
if ($LASTEXITCODE -ne 0) { throw "Backup failed" }
docker exec nexora-care-postgres pg_restore -l "/tmp/$Name" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "Backup index failed" }
docker cp "nexora-care-postgres:/tmp/$Name" "$HOME\$Name"
if ($LASTEXITCODE -ne 0) { throw "Copy failed" }
Get-Item "$HOME\$Name"
docker exec nexora-care-postgres rm "/tmp/$Name"
```

This checks the archive index. A full restore drill is separate. See OPERATIONS.md for the longer procedure. Never share dumps, passwords, keys or .env files.

## 2. New app open cheyyandi

1. **NEXORA-CARE-v0.5.zip** meeda right click → **Extract All**. New folder lo **NEXORA-CARE** open cheyyandi. Old project tho merge cheyyakandi.
2. **START-CARE.cmd** double-click cheyyandi. First run ki internet kavali for npm packages. Window open unchandi. Setup script malli run cheyyalsina avasaram ledu.
3. Browser auto-open avvakapothe ready message vachaka [http://127.0.0.1:5174](http://127.0.0.1:5174) open cheyyandi. Static preview HTML lo local AI panicheyadu.
4. **Ask NEXORA AI** open cheyyi. See **NEXORA-QUICKSTART.md** for active features and consent. Stop the launcher with Ctrl+C.

## If the launch stops

- **Existing backend configuration missing**. Default location is `%USERPROFILE%\Downloads\NEXORA-CARE-Updated\NEXORA-CARE\backend\.env`. If the new backend already contains a .env, it takes priority. Old folder vere place lo unte **new NEXORA-CARE** folder ni VS Code lo open chesi Terminal → New Terminal lo path marchi ee command run cheyyandi.

```powershell
node .\backend\ops\start-local.mjs "D:\your-old-project\NEXORA-CARE\backend"
```

- **Port busy**. Old server terminals close cheyyandi. This launch uses API 4000 and web 5174. Windows lo Docker actual port automatic ga read chesthundi, including 15432.
- **Model offline**. Ollama Windows app open chesi model status refresh cheyyandi. PowerShell lo `ollama list` run cheyyandi. Missing ayithe matrame `ollama pull qwen3:1.7b` run cheyyandi.
- **Database error**. Docker Desktop lo original container running undo check cheyyandi. Old working backend settings use cheyyandi. Database reset cheyyakandi.
- **Account / voice**. Registration needs working SMTP settings. Shunya voice needs separate API configuration and consent. Neither is required for temporary text chat.
