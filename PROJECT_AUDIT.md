> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Historical component notes.** These earlier notes may describe different launchers or test runs. The v0.7 guide above takes precedence.

> **Local AI update** · Start with [AI_START.md](AI_START.md) and [AI_RELEASE.md](AI_RELEASE.md). They supersede the earlier chat, setup and test details below.

# NEXORA-CARE: Explainable AI for Early Disease Screening

## Stage 1–2 baseline • 19 December 2026

The baseline is the most recent NEXORA-CARE-Updated.zip, built from the earlier supplied multilingual archive. All 125 ZIP entries matched the working tree byte for byte and the ZIP passed CRC checks. A full private directory copy, including local build/test state, was created before changes and compared recursively. Development continues in a separate copy. No operating-system credentials, live Windows installation or patient database were available. The private copy stays outside the delivery.

The existing Linux harness reapplied the additive migration, compiled the API and passed 55 expected HTTP responses against fresh PostgreSQL 16, including negative cases, using a local SMTP receiver. Existing browser and unit evidence is distinguished below from this rerun. Paths under src are relative to backend unless marked frontend. "Verified" applies only to the described scope.

## A. Implemented and verified within the stated scope

| Feature and files | Implementation, dependencies and configuration | Evidence and remaining checks |
|---|---|---|
| Account lifecycle · src/routes/auth.ts, services/email.ts, middleware/auth.ts | Express, pg, bcrypt, JWT, hashed session and peppered code, SMTP, DATABASE_URL, JWT_SECRET, OTP_PEPPER, SMTP_* | Rerun covered registration, invalid/expired code, resend limit, replay, logout, login, reset, revocation, authentication denial. Internet mail delivery remains a site test |
| Consent, profiles and records · routes/health.ts, middleware/consent.ts, db/schema.sql, frontend/src/Account.tsx | PostgreSQL, permission history, name, demographics, journal, reminders, assessments | Rerun covered persistence, consent rejection and two-account isolation. Windows startup is a separate issue below |
| Local adult questionnaires · src/screening.ts, src/evidence.ts, frontend/src/Screening.tsx | Five deterministic referral checklists with missing-data output. No model or external service required | Rerun covered each pathway and invalid inputs. No validated score in this baseline |
| Document basics · routes/reports.ts, services/report.ts | Multer, private directory, AES-GCM originals, FILE_KEY, Poppler, Tesseract English, PDF parser fallback | Rerun passed PDF, scanned PDF, PNG, JPEG, blank, invalid, interval/missing interval, exact download and ownership assertions. Complex documents remain out of scope |
| Interactive anatomy · frontend/src/AnatomyModel.tsx, public/anatomy, public/draco, routes/anatomy.ts | Three.js/Fiber, seven Draco GLBs, local references, English and Hindi systems | Prior Chromium evidence for rotation, controls, hover, heart picking, responsive layout. Rerun confirmed structure search. Asset clearance and new mapping needed |
| Recovery utilities · ops/backup.mjs | Separate BACKUP_KEY and FILE_KEY, pg_dump and pg_restore 16, operator CLI | Prior isolated restore verified, including authenticated documents. Never restore into a live DB for testing |

## B. Partial, malfunctioning or externally dependent

| Area and files | Current implementation and dependencies | Result and required correction |
|---|---|---|
| Windows startup · setup.ps1, run-dev.ps1, docker-compose.yml, backend/.env.example | Node, npm, Compose, single Postgres service, published 5432 | User reported a blocked port then 28P01 on 15432. Ready probe does not verify application credentials. Preserve volume, handle existing URL, add a credential-safe check and recovery instructions |
| Dependencies · both package.json and lockfiles | React/TS/Vite, Express/TS, native esbuild optional build scripts | Fresh npm audit reproduced two critical frontend findings (vite and cross-spawn) and two high backend findings (nodemailer and zod). Upgrade and rerun without a forced bulk change |
| Local assistant · routes/ai.ts, services/ai.ts and model.ts, frontend/src/Services.tsx | Ollama loopback with configurable qwen3:1.7b, JSON intake, optional hosted provider. Latest client-supplied chat snapshot | Rerun verified emergency shortcut and offline 503. No Ollama daemon here. Restrict context to authorized history, make evidence provenance explicit, benchmark only with real weights |
| Retrieval · evidence.ts, services/evidence.ts, services/research.ts, ops/sources.mjs | Keyword retrieval, optional OLLAMA_EMBED_MODEL in memory, public link digest checks and PubMed E-utilities with consent | Prior metadata search and link checks. No persistent chunk repository, clinician review or systematic conflict resolution |
| Reports and photographs · routes/reports.ts, Services.tsx | OCR and numeric rules above. Optional AI explanation, skin storage only | No verified AI explanation or medical classifier. Need safety checks, chronology, export, fundus support and quality handling |
| Language · frontend/src/locales.ts, i18n.ts, routes/i18n.ts | 23 choices, partial labels and DOM translation via local inference | Rerun checked language count. Prior selection tests prove switching only. Add coverage checks, preserve numbers and critical original wording. Native review missing |
| Voice · routes/voice.ts, Services.tsx | Shunya token exchange, ASR, TTS, MediaRecorder and playback via SHUNYALABS_API_KEY | No live key or hardware test. Verify formats and language handling. Maintain typed mode |
| Notifications · routes/health.ts, Account.tsx | Owner-specific reminders with completed state | Rerun verified persistence and isolation. No durable delivery queue or preferences |
| Security · server.ts, middleware, config.ts, services/audit.ts, ops | Helmet, session cookie, origin guard, some rate limits, audit records, secrets outside frontend | Negative tests cover narrow cases. No admin role, limited retention controls, temporary uploads and DB text require encrypted volumes. No certification |
| UX and deployment · frontend/src/App.tsx, App.css, preview.mjs, OPERATIONS.md | Desktop and mobile React, offline HTML, basic private staging instructions | Prior responsive browser checks. Old title, branding and explanations inconsistent. No production app container, formal accessibility review or Windows acceptance |
| QA · backend/tests, verification, ops/status.mjs | Node assertions, Playwright, synthetic documents, real DB and local mail capture | Baseline verified as stated above. No independent clinical datasets, full language review, load test or external security assessment |

## C. Missing at baseline

| Feature | Integration points and requirements | Baseline evidence |
|---|---|---|
| Published model calculations and explanations | screening.ts and Screening.tsx. Require verified age/population/inputs, primary chart or formula, attribution and independent test cases | No published numeric model |
| Image research | reports route and private processing. Require licensed patient-disjoint data, artifacts, evaluation, quality checks and a review gate | No model, inference or external validation |
| Reviewable evidence ingestion | PostgreSQL version/chunk storage, extraction, local embeddings, provenance, restricted promotion | No document ingestion or vector persistence |
| Operational delivery | Migrations, API and job worker for scheduled notices. Production proxy, secrets and role separation | No background job or deployment image |
| Clinical and legal sign-off | External clinicians, native speakers and Indian privacy counsel, deployment owner | No such evidence supplied. Human approval cannot be derived from automated tests |

This audit precedes release implementation. See IMPLEMENTATION_REPORT.md and TESTING_REPORT.md for subsequent changes.
