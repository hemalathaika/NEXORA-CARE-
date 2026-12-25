# NEXORA-CARE AI Upgrade — Phase 3

## Scope
Patient context and medical-history extraction for the existing chat screening flow.

## Implemented
- Replaced the narrow age/duration/smoking/diabetes-only extractor with conservative structured extraction for age, duration, onset, severity, progression, fever, breathing difficulty, chest pain, blood-pressure readings, glucose/HbA1c values, diabetes, smoking, explicitly named medical conditions, medicines and allergies.
- Uses the existing multilingual normalizer as an additional signal while retaining the original patient message unchanged.
- Distinguishes unknown information from a negative answer. Multiple conflicting values are returned in `clarify` for the model to resolve instead of silently choosing one.
- Supplies the richer structured facts, unknown fields and contradictions to the adaptive follow-up decision layer.
- Maps newly extracted context to existing pathway question keys so already-reported onset, BP and glucose information can suppress redundant fixed questions.
- Added `backend/tests/patient-context.mjs` and `npm run test:patient-context` for repeatable checks after dependencies are installed.

## Checks performed in this environment
- Direct Node 22 type-stripping smoke test passed for English structured facts, Tanglish duration/fever/diabetes extraction, and contradictory diabetes answers.
- Confirmed the new extractor no longer mistakes a patient's age in years for symptom duration.
- Full TypeScript build and the repository integration suite were not run: the supplied `backend/node_modules` directory is incomplete and does not contain the TypeScript compiler or a runnable tsx installation.

## Important limitations
- This is conservative text extraction, not a medical diagnosis or validated clinical NLP system.
- Multilingual phrase coverage is partial; the configured LLM still needs per-language testing. Do not treat an empty field as a negative finding.
- Medicine and allergy extraction is phrase-based and must be confirmed by the patient before clinical use.
- Patient context is limited to the recent conversation history already loaded by the existing route; no new long-term medical-record store was introduced.
- No clinical validation is claimed.
