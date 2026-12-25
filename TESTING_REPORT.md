> **Royal release** · [Start here](README-START-HERE.md) · [Current changes, tests and limitations](ROYAL.md). The following material is historical. Older navigation, model options and screenshots do not describe the current website.

> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Historical component notes.** These earlier notes may describe different launchers or test runs. The v0.7 guide above takes precedence.

> **Local AI update** · Start with [AI_START.md](AI_START.md) and [AI_RELEASE.md](AI_RELEASE.md). They supersede the earlier chat, setup and test details below.

# Release QA · 19 December 2026

These checks used a Linux workspace, a disposable PostgreSQL 16 instance, local SMTP receiver, Chromium with software WebGL, Poppler and English Tesseract. Only test accounts and non-patient fixtures were used. No connection to the user's Windows database was made. Automated checks establish software behavior only.

| Run | Observed result |
|---|---|
| Baseline and upgrade | 55 baseline expected HTTP responses. 67 expected responses on the upgraded API, including intentional rejection codes. Repeated migrations succeeded. Both TypeScript projects built. Vite warns about the size of the lazy anatomy bundle |
| Dependency audit | Baseline had two critical frontend and two high backend findings. Updated package audits reported zero known vulnerabilities at scan time |
| Unit suite | 10/10 passed. Includes missing data, urgent cases, input contradictions, clinical prompts, citation matching, exact decimals, three chart cells, eligibility exclusions, IDRS boundaries and intake conflicts |
| Regression found | Height 160 cm and weight 64 kg initially put BMI 25 in the previous band. Switched to scaled inputs, reran unit tests and verified the corresponding chart result in the browser |
| Authentication | Registration, resend cooldown, invalid and expired OTP, replay denial, login, logout, password reset, session revocation, profile and consent checks. Local test mail only |
| Database and access | Two-account history, document and reminder isolation, operator denial and aggregate access, opt-in notification dispatch run twice concurrently with a single unread result, mark read, account deletion, encrypted backup and separate restore with file integrity verification |
| Documents | Digital PDF, scanned PDF, JPEG, PNG, blank page, invalid signature, active PDF marker, printed and missing ranges, upload comparisons, exact original bytes. Blank photo inputs flagged for both fundus and skin, no clinical classification |
| AI and evidence | Emergency shortcut, missing Ollama service and 503 handling. Real WHO chart PDF extraction into ten passages, duplicate version reuse, promotion and text retrieval in a disposable DB, no match for unrelated text. Promotion exercised the operator mechanism for QA only. No clinical review implied |
| Internet | PubMed returned eight records with abstracts in a general topic search. All 15 catalogue URLs responded. Three pre-existing digests changed and require review. New chart and IDRS links were fetched. Availability does not validate content |
| Browser | Desktop and mobile screenshots, hover and mesh click on heart, rotation gesture, zoom, front, back, reset, organ controls including intestines and focus, all five forms, both numeric tools, registration and OTP, consent, reminder, journal, PDF result, save and history, Telugu switch and logout |
| Offline | Standalone preview loaded 3D resources, showed immediate urgent guidance and switched all 23 locale codes. Document width matched viewport at 320, 375, 420, 768, 1024 and 1440 pixels on the checked view |
| Languages | 14 core labels available for each non-English option. All 68 unique screening questions and choices present in Hindi and Telugu. 65 of 68 need fallback in each of the other 20 non-English options. This is key coverage only |
| Staging | Compose documents parsed as YAML. Windows scripts, Docker builds, HTTPS proxy and live deployment were not executed |

## Reproduce in isolation

Use OPERATIONS.md to set up a dedicated nexora_test database and local test-only SMTP settings. Never use a patient database. Run the API build before the following commands from backend. Browser automation uses Playwright. The workspace runner supplied a separate Chromium executable with software WebGL. The portable test uses installed Chromium. The preview checks and PDF ingestion were separate workspace exercises.

```powershell
npm.cmd run build
node --test tests/rules.mjs tests/xai.mjs
node --import tsx tests/languages.mjs --details
$env:TEST_AI_OFFLINE='yes'
$env:TEST_BACKUP='yes'
npm.cmd test
node tests/browser.cjs
```

Use the offline flag only when the model is deliberately unavailable. Backup testing needs PostgreSQL 16 tools and isolated database creation rights. The test receiver binds to loopback. Read verification/ for observed outputs and KNOWN_LIMITATIONS.md for untested work.

## Clean extraction

On Linux with Node 24.24.0, both locked dependency installations and both builds succeeded from the extracted package. The first isolated unit run exposed a dependency on configured server keys. The test process now generates disposable keys before loading service modules. The rerun passed all ten cases without a developer .env file. The language audit ran, and rebuilding the offline HTML reproduced the packaged preview byte for byte. npm flagged an esbuild install-script review item. No forced dependency upgrade or global script-policy change was used.
