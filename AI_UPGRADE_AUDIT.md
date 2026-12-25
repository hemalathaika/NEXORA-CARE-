# NEXORA-CARE v0.9 — AI upgrade baseline audit

Audit date: 2026-12-21  
Scope: source inspection of the supplied v0.9 ZIP. This is not a clinical validation.

## 1. Existing foundations confirmed in source

- The backend declares all 23 requested language codes in `backend/src/i18n/languages.ts`.
- The backend has 23 phrase dictionaries in `backend/src/i18n/phrases.ts`.
- AI chat is routed through `backend/src/routes/ai.ts` and `backend/src/services/grounded.ts`.
- Local inference is configured through Ollama; the default model is `qwen3:1.7b` in `backend/src/config.ts`.
- Evidence retrieval combines a bundled catalogue, PostgreSQL evidence passages, optional Ollama embeddings and lexical retrieval.
- PubMed retrieval is an optional, consent-gated research path.
- Existing code includes a dialogue planner, intake extraction, emergency keyword rules, report OCR/extraction and patient-scoped conversation persistence.
- Existing source includes a 3D/anatomy frontend and separate account, report, voice, i18n and health routes. These are protected from unrelated AI changes.

## 2. Important gaps found

1. **Medical coverage is narrow in the active backend catalogue.** `backend/src/evidence.ts` currently contains 19 concise source summaries. The dialogue topic set is limited to nine named areas (temperature, headache, pressure, heart, diabetes, respiratory, tuberculosis, eyes and skin). This is not broad whole-body disease coverage.
2. **The active chat is more constrained than the standalone assistant.** The live backend route calls `respond()` in `services/grounded.ts`. That function asks the model to select one of the retrieved source IDs and one of the pre-existing question keys. The model does not freely generate a clinically reviewed adaptive interview question in that active flow.
3. **Natural-language intake is partial.** `services/intake.ts` extracts a small set of fields (age, duration, smoking and diabetes) using patterns. The dialogue topic detector has multilingual and romanized examples, but this is not comprehensive understanding across every language, dialect, spelling variant or voice transcript.
4. **23-language availability is not proof of equal quality.** Language codes and phrase dictionaries exist, but some fallback paths can return English. The v0.9 verification notes explicitly state that translations are unreviewed and coverage is uneven. Voice-provider support and pronunciation quality are not established by simulated tests.
5. **Evidence retrieval is a prototype, not a comprehensive medical search engine.** It returns up to three sources, uses a heuristic score threshold and optional embeddings. It does not guarantee claim-level grounding or resolve conflicting guidelines automatically.
6. **Patient context is limited.** Recent conversation turns and optional screening context are retained, but this is not yet a comprehensive, consent-controlled longitudinal clinical memory across all relevant reports and encounters.
7. **Report intelligence is conservative and partial.** OCR and structured findings exist, but the release notes acknowledge that scans, mixed layouts, units and OCR may be missed. The report feature must not be represented as complete clinical interpretation.
8. **Emergency detection is rule-based and incomplete.** The active path includes keyword patterns and language-specific phrases; it cannot guarantee recognition of all urgent presentations in all 23 languages.
9. **Evidence explanations are constrained.** The active flow renders pre-written summaries and source metadata; it does not yet provide a complete, claim-by-claim rationale for a broader differential assessment.
10. **The included test report is historical evidence, not a fresh run here.** `verification/v0.9/checks.txt` records previous checks, including 23 language fixtures. The dependencies are not present in this extracted workspace, so those checks have not been reproduced in this audit.

## 3. Upgrade plan (preserve existing app)

### Phase A — Establish safe contracts

- Keep existing login, registration, OTP, consent, database ownership checks, report storage, voice routes, language selector, UI and anatomy components unchanged unless a documented integration dependency requires a narrow edit.
- Add versioned AI request/response contracts and regression tests before changing the chat pipeline.
- Preserve deterministic emergency overrides and screening calculations; the LLM must not override them or invent scores.

### Phase B — Multilingual understanding

- Add a language/script-aware input normalization layer that retains the original patient text alongside normalized text.
- Support native scripts and romanized/Tanglish-style input for all 23 languages, including common ASR transcription noise.
- Add language-specific held-out test sets with native-speaker review. Do not infer quality from a language dropdown or a successful API response alone.

### Phase C — Broader medical knowledge and RAG

- Build a curated, versioned, provenance-aware corpus from permitted WHO, ICMR, CDC, NHS, PubMed and other authoritative guidelines.
- Record publisher, title, exact URL, publication/update date, jurisdiction, population, review date, licence and content digest.
- Separate clinical guidelines, systematic reviews, primary research and patient education. Never let a PubMed abstract silently override a guideline.
- Require review and conflict adjudication before a source becomes active. Keep stale or expired evidence out of retrieval.

### Phase D — Adaptive clinical conversation

- Extend the current fixed question-key flow with a bounded free-form follow-up generator.
- The generator may ask only for missing, relevant history; it must not diagnose, prescribe or claim a condition from weak evidence.
- Keep structured facts, negation, uncertainty, contradictions and symptom-specific duration separately. Do not merge duration for one symptom into another.
- Validate generated questions for language, relevance, repetition, leading wording and emergency safety before display.

### Phase E — Explainable risk and report support

- Keep validated deterministic risk tools separate from LLM-generated explanations.
- Show which patient facts and reviewed sources contributed to each screening result, and clearly mark unknowns.
- Improve report extraction with page/layout-aware OCR, unit/range validation, original-source recheck and confidence/uncertainty indicators.
- Never use a patient report as a public knowledge-base source or model-training data without explicit governance and consent.

### Phase F — Safety, evaluation and release

- Create a multilingual safety benchmark with emergency, non-emergency, contradictory, misspelled, mixed-language, low-literacy and adversarial cases.
- Evaluate false reassurance, missed emergencies, unsupported claims, language fidelity, follow-up relevance, evidence correctness, report extraction and privacy isolation.
- Require clinician review and native-speaker review before clinical-facing release. Software tests do not establish clinical accuracy.

## 4. First implementation boundary

The first code changes should be limited to `backend/src/services/` and their tests. Do not redesign the frontend or alter authentication, OTP, schema, report storage, voice integration or anatomy assets as part of the first AI-engine iteration. Any later protected-file change must include a specific reason, backup, API/schema compatibility check and regression evidence.

## 5. Release truth

The current v0.9 project is a useful engineering prototype with multilingual foundations and evidence-linked screening. It is not a comprehensive diagnostic system, has not been clinically validated, and must not be described as having equal clinical performance in all 23 languages.
