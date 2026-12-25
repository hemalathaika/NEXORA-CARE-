# NEXORA-CARE v0.9 AI Upgrade — Implementation Status

## Scope and protection
This work starts from the supplied v0.9 source tree. It does not redesign the frontend, alter authentication/OTP, change the database schema, or modify the existing 23-language selector/catalogue.

## Implemented in this pass
- Added `backend/src/services/multilingualNlu.ts` with conservative normalisation for selected romanised Indian-language symptom expressions and a multilingual emergency hint layer.
- Integrated the normalisation signal into `topicOf` while preserving the original patient message for model context and conversation storage.
- Integrated multilingual emergency hints into the existing emergency detector.
- Strengthened topic-classification and evidence-selection instructions to explicitly cover all 23 scheduled Indian languages, native and romanised scripts, mixed-language input, slang, misspellings and voice transcription errors.
- Strengthened the general health-reply model instructions with the same multilingual meaning-preservation requirement.

## Existing capabilities retained
- Existing 23-language codes and phrase dictionaries.
- Existing Ollama / hosted model adapter.
- Existing medical evidence catalogue and database-backed evidence retrieval.
- Existing conversation persistence and consent checks.
- Existing report, voice, authentication, screening and UI routes.

## Important limitations / remaining work
- Alias normalisation is intentionally partial; it is not complete translation or validated understanding of every language and dialect.
- Existing interview questions are selected from supported pathway fields; truly open-ended dynamic question generation with a clinically reviewed question bank is not completed by this patch.
- The current medical evidence catalogue is limited and must be expanded with source provenance, dates, population applicability, review status and update workflow. PubMed retrieval is supplementary research, not clinical guidance.
- Report OCR and explanation require document-level validation across scan quality, units, reference intervals and regional lab formats.
- Emergency rules need independent review and sensitivity/specificity testing in all 23 languages.
- No clinical validation or performance claims are made. This software is not a diagnostic device and must not replace clinicians or emergency services.

## Verification
Build and integration tests must be run in the target Windows environment with the configured model and database. The current patch is not labelled production-ready or clinically validated.

## Quick smoke check performed
- Loaded the new TypeScript NLU module with Node's experimental type-stripping support.
- Confirmed sample romanised inputs normalise: `naaku tala noppi undi` → headache; `seene mein dard` → chest pain; `saans nahi aa rahi` → breathing difficulty; `daggu` → cough.
- Confirmed the emergency hint flags a romanised chest-pain sample.
- Full TypeScript build and backend integration suite were not run: dependency installation did not complete within the available execution window. Run the full project tests before relying on this build.


## Phase 2 — context-aware follow-up generation (implementation in progress)

Implemented in `backend/src/services/grounded.ts`:
- The decision model now receives recent conversation turns, already-reported facts, unknown fields, contradictions, topic and the supplied question candidates.
- The response schema allows a `custom` branch in addition to the existing fixed pathway question keys. When the model chooses `custom`, it must return exactly one short follow-up question in the selected language.
- Dynamic questions are validated for length, language script, a single terminal question mark, and obvious diagnosis, medication/dose, URL and multi-question patterns. Invalid model output is rejected and the route retains its existing offline/fallback behavior.
- Existing fixed question keys remain available as fallback; no raw model-generated clinical conclusion is accepted.
- Added unit coverage in `backend/tests/rules.mjs` for English, Telugu and Hindi questions and unsafe/multiple-question rejection.

Validation status: the source change and test cases are present, but the backend TypeScript build and test suite are not yet verified. The current extracted `node_modules` is incomplete; `tsc -p tsconfig.json --noEmit` stops on missing type-definition packages before it can validate the project. The adaptive behavior also still depends on the configured model's output quality and requires live scenario testing before clinical use.
