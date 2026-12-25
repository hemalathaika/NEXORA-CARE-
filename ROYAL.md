# Royal upgrade • architecture before editing
The 457-file distribution (see original-files.txt for inventory) starts through START-CARE.cmd → NEXORA-EMAIL.mjs → Vite/React and Express/TypeScript. The launcher also supports an existing backend configuration. The two lockfiles and assistant/package.json are the dependency manifests. React App owns navigation and locale, Account owns login and consent, Screening owns five legacy assessments and Three.js, Services owns reports and guides. Studio embeds assistant/ui with postMessage and retains classic Chat. The Node assistant includes local models, triage, research, memory, language packs and Shunya. API routes use auth and consent middleware, SMTP OTP, a pg pool, schema.sql, JSON assessments, versioned evidence passages, local Ollama embeddings, conversations, vaults, reminders and audit events. Reports use multer, scanning, sharp, PDF parsing, OCR and encrypted disk storage. There is no live patient database in the archive.
 
Checkpoint SHA-256 32271e874c209945ada444556f4a42b38090a5a3b7aeb484aadbcbbb02e5a6c4 (original ZIP, retained separately). Plan: extend assessment JSON with a versioned registry and confirmed report snapshots, enhance evidence ranking, rewire React and embedded navigation, add theme tokens, harden report processing, apply additive indexes and exercise isolated tests. Preserve legacy readers and reusable assets.

## Implementation report • 25 December 2026

**Release status** — Local research preview for fictional adult examples only. The supplied ZIP was edited in place in a working copy. No end-user database, original uploads, credentials or live deployment were accessible or changed.

### Scope and architecture

* Only Lung and Liver appear in the main navigation, dashboard, submission API and assistant screening choices. The old explorer and body navigation were disconnected. Reusable models and decoder files moved outside the public directory. General education, previous assessment readers and the anatomy knowledge API remain. Historical files and internal tests can still mention previous tools.
* backend/src/organs.ts is the shared typed registry. Each active organ supplies its own questions, parameters, units, extraction patterns, report types, source links, filters, warning logic, explanation, version and disabled prediction slot. Extend the registry, supply a reviewed triage function, icon and assistant mapping, then add language and clinical tests. Never enable prediction without intended population, labelled data, external validation, calibration, subgroup review, uncertainty, monitoring and retraining plans.
* Collect questionnaire answers and optionally one supporting report per result. Review missing data and conflicts. Assign a follow-up category, explain observations and show urgent instructions for selected warning signs. Guests can review in memory. Signed-in users can save after consent. The backend independently recalculates the result and transactionally writes its audit event. A report or recorded measurement prompts review even if no printed interval is exceeded. The category describes follow-up priority. It is not a disease probability.
* Lung covers respiratory symptoms, history, exposures and optional oxygen saturation, spirometry and haemoglobin. Liver covers symptoms, family, medicine and exposure history and ALT, AST, ALP, GGT, total bilirubin and albumin. Rules are conservative development choices. Clinical review is required for every question, escalation, missing-data decision, interpretation and translation. The printed interval is the only numeric comparator. No automatic severity interpretation of oximetry, spirometry, imaging or free text. No diagnosis.
* GET /api/organs exposes public configuration. GET /api/organs/{id}/reports/{uuid} requires ownership and consent. POST /api/assessments accepts pathway, answers and an optional confirmed review. History and report lists accept offset in pages of 25. Older result formats remain available.
* Report handling checks extension, MIME, signatures, size, scanned content and image limits. Originals are encrypted with AES-GCM before OCR. The local reader uses a bounded queue, two worker processes at most, in-flight deduplication and one retry for an unavailable reader. Existing re-read logic protects prior results. The queue is in memory. Interrupted jobs may require manual re-read. No distributed queue or object-store migration was introduced.
* The review records original extraction and corrected values separately with report ID, extracted-text revision, status, date, source and patient confirmation. Duplicate or unsupported rows require manual review. Detected name mismatches, blocked findings and stale revisions prevent attachment. Name checks are heuristic. Unknown identity requires manual confirmation. Dates, facility details and OCR can be wrong. Facility authenticity is not independently verified. English printed reports are the supported OCR target. Confirm the full document, including any omitted warnings, with a clinician.
* RAG uses the existing catalogue and PostgreSQL versioned passages, optional local Ollama cosine similarity, full-text search and BM25 reranking. A keyword filter narrows single-organ questions. Query expansion covers some Telugu, Latin-script Telugu and spelling variants. Studio adds related reading using public topic tokens. Classic chat uses recent user context. The existing real-array embedding format was retained. The vector candidate set is bounded at 500. This needs evaluation at larger scale.
* Original model, data, agent, voice, consent, vault, chat and authentication modules remain. The served assistant disables unrelated risk calculators. General medical questions remain available. Existing language selection has 23 entries. Added draft Telugu and Hindi questions and option labels. Other interface coverage remains partial. Safety summaries and some report controls intentionally remain English. Neither voice accuracy nor all regional expressions have been clinically verified.
* The React site uses ivory, emerald, champagne and navy tokens, a responsive sidebar, a persisted early-loaded theme, signed-in dashboard, reminders, history and report review. Classic chat loads on demand. The embedded assistant follows theme changes. No production accessibility certification.

### Data and security

The schema adds three assessment/report indexes plus a cleanup queue with a due-time index. The queue runs only for explicit account deletion, after commit, with retry and a check for live references. There is no automatic patient-record expiry. The role model remains patient/operator, with authenticated owner-scoped access. The existing TLS and secure-cookie production settings, consent, OTP attempt and expiry checks, rate limits, audit logging, vault encryption, connection pool and encrypted backups remain. Hosted classic ranking omits the conversation, patient facts and saved screening object. Keep local AI selected for private testing.

Deployment still needs a clinical owner, formal privacy and security review, least-privilege database roles, volume encryption for PostgreSQL, temporary files and extracted text, protected backups, managed keys, working production TLS and ClamAV signatures, retention and deletion policy, incident response and verified consent notices. Local development uses loopback HTTP. Originals are briefly staged before scanning and encryption. Production scanning fails closed when unavailable. Scanners cannot guarantee malware removal. Provider processing requires separate review. No compliance certification is claimed. Review the [MeitY DPDP Rules and enforcement timeline](https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025).

### Verification

| Check | Observed result |
|---|---|
| Node 24.24, locked installs, backend tsc, frontend tsc and Vite, offline build | Passed. The main JS chunk was about 111 KB gzip. Classic chat was about 52 KB gzip. |
| PostgreSQL | Repeated migration preserved synthetic user, older assessment, report metadata and conversation. Local tests ran on isolated PostgreSQL 17.12. Earlier integration also ran on an isolated 19 beta package. |
| Auth and API | Passed local SMTP registration, rejected codes, throttling, logout, login, reset and invalidation, consent, roles, notifications, both assessments and two-account isolation including report previews and links. |
| Upload and OCR | Passed text PDF, scanned PDF, JPG, PNG, blank and invalid files, re-read recovery, byte-identical downloads and six report reader cases. |
| Screening and retrieval | Four Royal rule and retrieval checks passed. Two database queries exercised spelling and Telugu transliteration. A separate synthetic vector test passed reranking, metadata version display, filtering and offline fallback. |
| AI and languages | 143 assistant tests passed including original internal modules, voice provider fixtures, pronunciation, translation and clinical dialogue. Backend language, patient context, health context, linked labs, rules, XAI and medical knowledge checks passed. Telugu and Hindi label coverage checked for both questionnaires. |
| Browser | Chromium checked light and persisted dark themes, urgent results, navigation, sign-in and width at 320, 390, 768, 1024 and 1440 px. Signed-in test uploaded a synthetic PDF, corrected a row, saved it and reopened history. Dashboard, reports, resources, profile and cited chat were exercised. Guest demo and offline HTML opened. |
| Recovery and performance | Encrypted database and report backup restored into a separate database with integrity checks. One local run of 30 concurrent database-backed health requests completed in 136 ms. API RSS before and after was 86,064 and 87,496 KiB. These are smoke checks only. |

**Failures and gaps.** Early sandbox PostgreSQL socket and browser-launch failures were resolved using loopback TCP and a working Chromium binary. A guest test initially selected a hidden reference in collapsed details. Rerunning against a visible citation passed. No unresolved failures in the listed checks. Windows batch execution, Docker builds, real mailbox OTP, cloud speech, microphones, live Ollama inference and embeddings, live PubMed calls, production TLS, antivirus operation, production load and independent clinical evaluation were not verified. Real patient use remains out of scope. Earlier reports and old browser scripts may target retired navigation.

**Clinical sources.** Links accompany results. The development rules draw on [NHS breathing guidance](https://www.nhs.uk/symptoms/shortness-of-breath/), [NHS coughing up blood](https://www.nhs.uk/symptoms/coughing-up-blood/), [WHO COPD](https://www.who.int/news-room/fact-sheets/detail/chronic-obstructive-pulmonary-disease-(copd)), [NHS cirrhosis](https://www.nhs.uk/conditions/cirrhosis/) and [MedlinePlus liver testing](https://medlineplus.gov/lab-tests/liver-function-tests/). These pages do not validate the application or its triage algorithm.

See README-START-HERE.md for setup and testing. The file inventory below compares the delivery with the uploaded source. Generated frontend assets are grouped. Old screenshots and verification logs were excluded from the release archive to avoid redistributing private test artifacts. The original ZIP remains unchanged.

### File inventory

**Modified**

- `.dockerignore`
- `CONNECTED-CARE.md`
- `Dockerfile`
- `IMPLEMENTATION_REPORT.md`
- `INSTALLATION_GUIDE.md`
- `KNOWN_LIMITATIONS.md`
- `NEXORA-EMAIL.mjs`
- `NEXORA-QUICKSTART.md`
- `README-START-HERE.md`
- `README.md`
- `START-CARE.cmd`
- `TESTING_REPORT.md`
- `assistant/handler.mjs`
- `assistant/src/engine.mjs`
- `assistant/ui/app.js`
- `assistant/ui/connected.js`
- `assistant/ui/index.html`
- `assistant/ui/style.css`
- `assistant/ui/voice.js`
- `backend/ops/original.mjs`
- `backend/ops/start-local.mjs`
- `backend/src/config.ts`
- `backend/src/db/schema.sql`
- `backend/src/evidence.ts`
- `backend/src/routes/ai.ts`
- `backend/src/routes/health.ts`
- `backend/src/routes/reports.ts`
- `backend/src/routes/studio.ts`
- `backend/src/server.ts`
- `backend/src/services/evidence.ts`
- `backend/src/services/grounded.ts`
- `backend/src/services/labReview.ts`
- `backend/src/services/linkedLabs.ts`
- `backend/src/services/patientContext.ts`
- `backend/src/services/report.ts`
- `backend/tests/integration.mjs`
- `backend/tests/languages.mjs`
- `frontend/index.html`
- `frontend/inspect-glb.cjs`
- `frontend/preview.mjs`
- `frontend/src/Account.tsx`
- `frontend/src/App.tsx`
- `frontend/src/Icons.tsx`
- `frontend/src/Screening.tsx`
- `frontend/src/Services.tsx`
- `frontend/src/Studio.tsx`
- `frontend/src/locales.ts`
- `frontend/vite.config.ts`

**Added**

- `NEXORA-Preview.html`
- `ROYAL.md`
- `backend/src/organs.ts`
- `backend/src/services/cleanup.ts`
- `backend/src/services/organSearch.ts`
- `backend/src/services/reportReview.ts`
- `backend/tests/royal-db.mjs`
- `backend/tests/royal-migrate.mjs`
- `backend/tests/royal-vector.mjs`
- `backend/tests/royal.mjs`
- `frontend/public/theme.js`
- `frontend/reusable/anatomy/arteries.glb`
- `frontend/reusable/anatomy/muscles.glb`
- `frontend/reusable/anatomy/nerves.glb`
- `frontend/reusable/anatomy/organs.glb`
- `frontend/reusable/anatomy/skeleton.glb`
- `frontend/reusable/anatomy/skin.glb`
- `frontend/reusable/anatomy/veins.glb`
- `frontend/reusable/draco/draco_decoder.js`
- `frontend/reusable/draco/draco_decoder.wasm`
- `frontend/reusable/draco/draco_wasm_wrapper.js`
- `frontend/royal-browser.py`
- `frontend/src/OrganScreen.tsx`
- `frontend/src/royal.css`
- `original-files.txt`
- `royal-review/demo.py`
- `royal-review/home1440.png`
- `royal-review/home390.png`
- `royal-review/lung390.png`
- `frontend/dist/ (built website and local fonts)`

**Moved from public to reusable without content changes**

- `frontend/public/anatomy/muscles.glb`
- `frontend/public/anatomy/arteries.glb`
- `frontend/public/anatomy/nerves.glb`
- `frontend/public/anatomy/skin.glb`
- `frontend/public/anatomy/veins.glb`
- `frontend/public/anatomy/organs.glb`
- `frontend/public/anatomy/skeleton.glb`
- `frontend/public/draco/draco_wasm_wrapper.js`
- `frontend/public/draco/draco_decoder.wasm`
- `frontend/public/draco/draco_decoder.js`

