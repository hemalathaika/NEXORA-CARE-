> **Local AI update** · Start with [AI_START.md](AI_START.md) and [AI_RELEASE.md](AI_RELEASE.md). They supersede the earlier chat, setup and test details below.

# NEXORA-CARE API

Base path `/api`. Use JSON except where multipart or binary is indicated. Browser requests send cookies and use the configured APP_ORIGIN. Successful verification and login set the HTTP-only nexora_session cookie. Session rows store token digests. Authenticated endpoints take the current user from the session. The client never selects a patient ID.

| Method and path | Input and behaviour |
| --- | --- |
| GET /health, /languages | Public service and PostgreSQL status, or supported locales |
| POST /auth/register/request-otp | fullName, email, password of 12 or more characters and at most 72 UTF-8 bytes. Repeat to resend after cooldown |
| POST /auth/register/verify | email, code as six digits. Creates verified user and session |
| POST /auth/login, /auth/logout | email and password to log in, empty object to revoke a session |
| POST /auth/password/request-otp, /auth/password/reset | email for request, then email, code and newPassword for reset. Successful reset revokes existing sessions |
| GET /auth/me, GET /me | Session identity or extended profile |
| PATCH /me, DELETE /me | Optional fullName, sex, birthYear, preferredLanguage, or irreversible removal of the signed-in account and current records. File cleanup is best effort |
| GET /consent, POST /consent | Latest flags or append consentType, version and granted. Types are health_data_processing, ai_assistance, voice_processing and research_retrieval |
| GET /dashboard | Recent assessments, reports, journal and reminders |
| GET /assessments, POST /assessments | List own history or send pathway and answers. Exact question keys and allowed string values are defined in src/screening.ts. Server computes the stored result |
| POST /wellness | metric, value object and optional entryDate. Upsert by user, date and metric |
| POST /reminders, PATCH /reminders/:id | title and due in UTC ISO format. Update completed boolean |
| POST /reports | Multipart report and optional kind=skin or kind=fundus for image quality checks and storage. Accepts PDF, JPEG or PNG. Returns extraction state and available results |
| GET /reports, /reports/:id, /reports/:id/file | List, detail including original extracted text, or owner-only binary download |
| POST /reports/:id/analyze | language. Requires recognised structured rows. Raw report text is excluded. Requires health and AI consent |
| GET /ai/status, /ai/latest | Server-side model state and latest stored conversation |
| POST /ai/chat | optional useScreening boolean, language and messages array of role and content pairs, maximum 20 turns, newest user message up to 850 characters. Returns reply, emergency flag and optional intake and sources |
| POST /i18n/translate | Public rate-limited strings in texts array and language. Local model only. Hosted translation disabled |
| GET /voice/config | Configuration presence only. A configured key does not prove access |
| POST /voice/transcribe, /voice/synthesize | Multipart audio and language_code for transcription. JSON text, language and optional voice for binary output. Requires health and voice consent |
| GET /research/pubmed?q= | Topic search with research consent. Returns metadata, available abstracts and original links |
| GET /anatomy/search?q=&lang=, /anatomy/systems?lang= | Local anatomy bundle. English or Hindi |

Typical errors include 400 for invalid inputs, 401 for expired sessions, 403 for denied consent or origin, 404 for missing or inaccessible records, 413/415 for size or format, 429 for rate limits and 503 for unavailable dependencies. A 201 means a record was stored. Check processing_status independently for extraction failure.

## Release additions

| Route | Scope and response |
|---|---|
| GET /notifications | Auth and health consent. Returns enabled and up to 50 outstanding items |
| PATCH /notifications | JSON enabled boolean. Opt-in defaults to false |
| PATCH /notifications/:id | Empty object. Marks the owned reminder identifier read. Unknown or foreign IDs return 404 |
| GET /operations | Operator session only. Reviewed and expired document counts, delivered alerts and AI failures in the last day |

The reminder worker runs at startup and every 30 seconds while the API is running. Late jobs remain eligible. The inbox polls every 30 seconds on the dashboard. Completed reminders are hidden. Reading does not complete the underlying task.

GET /reports/:id can include findings.image with nullable classification or tests with prior upload values and direction. Active content and unsupported files can return 415, missing scanning or encryption can return 503. POST /assessments may include risk_result.model with name, optional value, note and steps. Chat reads history on the server. Only the final user message is taken from the submitted array. References are related reading, not a guarantee of claim-level support.
