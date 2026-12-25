# NEXORA-CARE — AI Upgrade Phase 4 Status

## Scope
Medical knowledge discovery and evidence-grounded retrieval. Existing UI, login/register, OTP, database schema, voice and report UI were not intentionally redesigned in this phase.

## Implemented in source
- `backend/src/medicalSources.ts`: authoritative source registry (ICMR, WHO, CDC, NHS, PubMed) and six direct ICMR document records with explicit `catalogued-not-ingested` status.
- `backend/src/services/medicalQuery.ts`: conservative topic synonym expansion plus original and normalized patient text.
- `backend/src/evidence.ts`: five additional source-linked ICMR summaries; built-in catalogue now has 24 entries (19 original + 5 added).
- `backend/src/services/referenceSearch.ts`: context-enriched retrieval and improved mixing of static and database passage results.
- `backend/src/services/grounded.ts`: richer provenance supplied to the evidence-selection model and stronger jurisdiction/date/source-type rules.
- `backend/src/routes/ai.ts`: searches recent patient-authored turns rather than only the last utterance.
- `backend/src/routes/research.ts`: authenticated `/api/research/sources` registry and `/api/research/knowledge-status` database coverage endpoints.
- `backend/tests/medical-knowledge.mjs`: source registry, evidence coverage and query-expansion source checks.
- `backend/knowledge/PHASE4-EVIDENCE-PIPELINE.md`: ingestion, review and safety procedure.

## Verification
- `npm run test:medical-knowledge`: passed.
- Node TypeScript-strip runtime checks: source registry loaded (7 organisations); built-in catalogue loaded (24 entries).
- Isolated TypeScript type-check for `evidence.ts` and `medicalSources.ts`: passed.
- Full backend TypeScript build: blocked by incomplete `backend/node_modules/@types` and missing installed package contents (for example `@types/node`, Express and TypeScript package directories). This is an environment/dependency issue; full build is not marked passed.
- Database integration and live Ollama retrieval: not run; no claim of end-to-end verification.

## Not complete / not claimed
- All diseases and specialties are not yet fully ingested.
- Six listed ICMR documents are catalogue entries only; not full-text RAG passages yet.
- No 100% medical knowledge, 23-language clinical accuracy, clinician approval, clinical validation or regulatory clearance is claimed.
