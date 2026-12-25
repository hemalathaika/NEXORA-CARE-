> **Royal release** · [Start here](README-START-HERE.md) · [Current changes, tests and limitations](ROYAL.md). The following material is historical. Older navigation, model options and screenshots do not describe the current website.

> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Historical component notes.** These earlier notes may describe different launchers or test runs. The v0.7 guide above takes precedence.

> **Local AI update** · Start with [AI_START.md](AI_START.md) and [AI_RELEASE.md](AI_RELEASE.md). They supersede the earlier chat, setup and test details below.

# NEXORA-CARE: Explainable AI for Early Disease Screening

**Collect → Analyse → Assess Risk → Explain → Escalate**

NEXORA-CARE supports early screening and health awareness. It does not replace professional medical diagnosis or clinical judgment. This release is an educational prototype. The starting state and dependency inventory are in PROJECT_AUDIT.md. Testing scope and open gates are in TESTING_REPORT.md and KNOWN_LIMITATIONS.md.

| Phase | Change from baseline and implementation files | Verification state |
|---|---|---|
| 1 and 2 | Preserved the previous project in a private backup and audited the prior release | Tested successfully against all 125 original archive entries |
| 3 | Repaired dependency advisories in both manifests and locks, adjusted Zod schemas in routes/health.ts. setup.ps1, docker-compose.yml and ops/check-db.mjs now check local port and SQL login | Builds and dependency audit tested successfully. Windows and Compose implemented but not tested |
| 4 | Account-scoped chat context, screening opt-in, contradiction hints, local PDF/TXT ingestion, PostgreSQL full-text and vector storage, source types, version and review dates. routes/ai.ts, services/ai.ts, intake.ts, evidence.ts, ops/ingest.mjs and Services.tsx | Local document ingestion, retrieval and offline handling tested successfully. Live generation and embeddings blocked by external dependency |
| 5 | Published chart and score with separate explainability cards in risk.ts, screening.ts, evidence.ts and Screening.tsx. services/media.ts and research/ add technical image checks and an offline evaluation utility | Formula examples, withheld results, UI rendering and photo intake tested successfully. Clinical evaluation and real image inference blocked by external dependency |
| 6 | PDF safety rules, image limits, more units, matching previous uploads, opt-in structured explanations and summary download in routes/reports.ts, services/report.ts and Services.tsx | Upload, extraction, comparison, isolation and original download tested successfully. Summary export implemented but not manually verified. Scanner and live AI untested |
| 7 | Seven original anatomy layers preserved. Separate intestine mapping, camera and pre-visit prompts in AnatomyModel.tsx and Screening.tsx. New home title and five-step workflow in App.tsx and App.css | Tested successfully in Chromium within stated scope |
| 8 | Expanded offline Telugu and Hindi, terminology guards, coverage audit, voice input validation and response checks in locales.ts, services/ai.ts, routes/voice.ts, tests/languages.mjs | Language selector and key coverage tested successfully. Translation review in progress. Shunya blocked by external dependency |
| 9 | Opt-in durable reminder dispatch, private dashboard inbox, latest advice, aggregate status and origin checks in Account.tsx, server.ts, routes/notifications.ts | Dispatch, ownership, role access and read state tested successfully. No push or email delivery |
| 10 | Added XAI boundary tests, integration checks, browser cases and coverage tool under backend/tests | See TESTING_REPORT.md |
| 11 and 12 | Private staging Dockerfile, Compose, Caddy example, updated runbooks, screenshots, fresh guest preview and source package | Staging implemented but not tested. No public deployment |

## Database

backend/src/db/schema.sql contains additive, repeatable changes. New evidence_versions and evidence_passages store reviewed material and optional embeddings. users gains app_role and notify_in_app. notifications references one existing reminder and inherits ownership through that join. New indexes support consent lookup, due work, report history and text search. Existing assessments retain answers and version-labelled results in JSONB. Old records render without model fields. Report findings keep original numeric strings and technical metadata. Derived upload comparisons are owner-scoped at read time. No clinical image model is registered for patient use. No user database, uploaded document or hidden environment is distributed.

## Reading order

Start with INSTALLATION_GUIDE.md and README.md. Use API.md, AI_ARCHITECTURE.md and MEDICAL_MODEL_REPORT.md for behavior and evidence. Read ATTRIBUTION.md before reuse. SECURITY_AUDIT.md, DEPLOYMENT_GUIDE.md and OPERATIONS.md cover release gates and recovery.
