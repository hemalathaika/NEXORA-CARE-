> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Historical component notes.** These earlier notes may describe different launchers or test runs. The v0.7 guide above takes precedence.

# NEXORA-CARE: Explainable AI for Early Disease Screening

**Local AI development release · 20 December 2026**  
Start with [AI_START.md](AI_START.md). This release is for evaluation with fictional data. A clinician has not validated this application, its translations or its emergency recognition. Do not use it to decide whether someone can safely wait for care.

## What works and what remains

| Goal | Implemented in this package | Still needed |
| --- | --- | --- |
| Context | Ollama classifies ambiguous questions and chooses a source and one missing detail using structured JSON. The server tracks recent replies, extracted facts and conflicting answers. | Better handling of other diseases, negation, long histories, mixed scripts and multi-symptom cases. Context is bounded and follow-ups can still be irrelevant. |
| Trusted search | 19 local catalogue entries, including WHO, ICMR, CDC and NHS. Keyword search, active PostgreSQL passages, optional local embeddings and an opt-in online PubMed search. | Routine editorial review, more local guidance and automated updates from the institutions. This build does not crawl their websites at question time. |
| Speed | Warm Ollama model, short structured output, bounded local queue and staged NDJSON events. Identical PubMed topics share pending calls and a 15-minute memory cache. | Benchmark on the intended laptop and under simultaneous traffic. Cold starts and external requests can take longer. |
| Accuracy and safety | Linked summaries, uncertainty text, insufficient-evidence and model-unavailable states, emergency checks, and no chat-generated probability. | Independent clinical testing for mistakes, missed emergencies, false alarms, citation relevance, translation safety and subgroup performance. A citation does not prove an answer applies to an individual. |
| 23 languages | English and the 22 scheduled Indian languages have selectable drafts for the supported chat summaries, questions and safety text. Native script input and some Telugu-English transliteration work. | Native-speaker review, independent multilingual clinical scenarios, more transliteration support and broader vocabulary. Some controls, paper titles and originals remain in English. |

### What the model does

The workflow collects a symptom, checks urgency, searches for matching guidance, asks about missing details and explains the selected evidence. It supports adult fever, headache, cough, tuberculosis, blood pressure, cardiovascular prevention, diabetes, eye and skin questions within a narrow library. A generic cough has its own NHS entry. Explicit TB questions can retrieve WHO and Indian TB guidance. A broad topic match can still return the same general paragraph for different questions.

The model sees the last five clipped messages, a set of possible follow-ups, candidate summaries, extracted details and any explicitly included screening context. The application limits the model to source IDs and question keys, then renders stored text. This limits free-form conversation. It also prevents a made-up model URL or score from becoming an answer. The model can select the wrong real source. When it declines a recognized topic, a clearly labeled source summary can appear instead. Medical screening calculations remain in the separate screening module.

The stream reports progress, candidate sources, a selected passage when available and the completed reply with question and research results. The interface keeps unchecked generated tokens private. A local model outage is shown explicitly. Chat does not dispatch an ambulance, contact a physician or provide a diagnosis.

### Language coverage

English, Assamese, Bengali, Bodo, Dogri, Gujarati, Hindi, Kannada, Kashmiri, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Sanskrit, Santali, Sindhi, Tamil, Telugu and Urdu. The small model was unreliable when generating unconstrained text in every language. Localized phrases in `backend/src/i18n/phrases.ts` were prepared offline with [IndicTrans2](https://github.com/AI4Bharat/IndicTrans2) using an [int8 conversion](https://huggingface.co/zaidwhys/indictrans2-en-indic-dist-200M-ct2-int8) and selective edits. Model weights are not bundled. This is a draft phrase library. Script checks cannot identify wrong meanings or distinguish all languages sharing a script.

## Running and testing

The Windows launcher reuses a configured development project. It builds a loopback-only local preview on port 5174 and applies the additive PostgreSQL schema. Do not share the port, expose it via a tunnel or use the development launcher for deployment. The previous setup guide covers a fresh installation. The HTML preview alone has no server.

- **Temporary chat** uses GET /api/ai/guest/status and POST or DELETE /api/ai/guest. Development, loopback, Ollama, origin checks and consent apply. Up to 64 recent threads with 12 message objects per thread are held in memory. Threads expire after 15 idle minutes. Avoid personal identifiers.
- **Signed-in chat** uses /api/ai/status, /api/ai/latest and /api/ai/chat with applicable account permissions. It writes conversation snapshots to PostgreSQL. Starting a new topic does not erase account history.
- **Online research** sends a predefined topic to NCBI and may use the configured contact email. The chat message is not sent to PubMed. Up to three article links are shown separately. The query can disclose a general health interest. Online research is optional and needs internet access.
- **Verification** uses fictional examples. The files beginning with ai- in verification/ cover this update. The older reports cover the base version. The Node launcher was tested on Linux with a fresh extraction, a disposable database, an explicit old settings directory and local Ollama. Windows command handling, Docker discovery and an upgrade of the user's actual database are untested.
- **Repeatable live tests** are in backend/tests/live-chat.mjs and backend/tests/model-languages.mjs. Run against a disposable configured development instance on 4000 with the correct APP_ORIGIN and local Ollama. Build the backend first. These tests import the backend config, so use the same test environment in the terminal. The live conversation test attempts a real PubMed lookup. The language suite waits to respect the request limit. The earlier ops/benchmark.mjs measures a legacy generation helper.

### Evidence from the test environment

- 67 API checks and 10 unit checks passed. The API regression suite includes model-unavailable behavior. Live inference was tested separately using qwen3:1.7b on CPU.
- A 23-case run sent one cough question per language, with 13 separately written prompts and 10 translated fixtures. All returned a respiratory topic, numeric citation, sentence event and matching script for answer and follow-up. The median was 1.797 seconds and the range was 1.451 to 6.770 seconds. These are observed request times for this narrow test.
- Desktop and 390-pixel mobile Chromium checks covered guest consent, linked guidance, a Telugu response, reset and emergency messaging. See screenshots/Nexora-AI.png and screenshots/Nexora-Telugu.png.
- A controlled conversation checked Telugu-English input, a short Telugu answer, topic continuity, a request for an invented score, lack of evidence and deletion of a guest thread. The online example returned three papers and then reused the cached topic. External results may change.

Clinical review, privacy and security assessment, trained multilingual raters and deployment testing remain necessary before patient use. See backend/src/evidence.ts for individual source URLs and [NCBI E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25501/) and [Ollama chat](https://docs.ollama.com/api/chat) for the external interfaces.
