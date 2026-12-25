> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Historical component notes.** These earlier notes may describe different launchers or test runs. The v0.7 guide above takes precedence.

> **Local AI update** · Start with [AI_START.md](AI_START.md) and [AI_RELEASE.md](AI_RELEASE.md). They supersede the earlier chat, setup and test details below.

# NEXORA AI

## From a message to a response

1. Express checks the signed session, current health and AI consents, body limits, rate limits and supported language. An urgent keyword match in the latest turn returns immediate escalation without contacting an LLM. Language and symptom coverage are incomplete. The emergency banner stays visible.
2. The API uses the latest user turn and up to 16 earlier turns from the signed-in account. It ignores client-supplied assistant history. An explicit checkbox adds the latest saved pathway, status and model summary to a request. Turning it off does not erase prior replies. Previous snapshots remain in PostgreSQL. Separate devices share the most recently stored thread.
3. services/intake.ts collects tentative English age, duration, smoking and diabetes mentions. Distinct ages or opposite statuses trigger a clarification flag. Multiple durations may refer to different symptoms. Silence stays unknown. Pattern matching can miss negation, quotations and corrections. This component never fills a screening form.
4. services/evidence.ts retrieves the last three user turns against a bundled 15-source catalogue and reviewed PostgreSQL passages. Full text uses a simple-language GIN index. Optional loopback Ollama embeddings are stored as real arrays for passages and cached in memory for catalogue summaries. The query uses the matching model only. Cosine and a lexical bonus rank up to 500 candidate passages. A 0.72 semantic-only threshold is an engineering heuristic. At most three distinct URLs are displayed. A missing embedding provider leaves lexical retrieval available. This prototype has no large-corpus approximate index.
5. services/model.ts calls the selected Ollama model over loopback. It buffers the stream and rejects incomplete replies. services/ai.ts limits model context to ten turns, requests structured history, a brief explanation and a relevant follow-up in the selected language. Several English prescribing and certainty patterns, percentages and links are rejected. App-provided sources show type, version, excerpt, date and URL separately from generated prose. Missing evidence is explicit. These measures cannot guarantee claim-level support or prevent all hallucinations, prompt injection or missed emergencies.
6. Successful conversations persist as owner-scoped snapshots. Errors produce a service-unavailable response. AI cannot change deterministic results. Report explanations use structured recognised rows with consent. Check every generated statement against the report. Do not enter identifiable information. Hosted inference is optional, sends selected data to a separate provider and needs a privacy review.

## Knowledge updates

Build backend first. Only operators should ingest permitted, scanned, public reference files. Never use a patient report. Keep metadata in a local JSON object with url, title, kind (Guidance, Research or Education), published and reviewUntil (ISO dates). Allowed hosts include WHO, NIH, CDC, NHS and Indian government domains. Verify the exact URL, publisher, document version, licence, region, date, text order and clinical applicability. Do not invent unknown dates. Exclude tables that lose their meaning when flattened. Compare guidance against the existing catalogue, resolve disagreements with a clinical reviewer and document the decision externally.

```powershell
Set-Location .\backend
npm.cmd run build
npm.cmd run sources
node ops/ingest.mjs C:\review\guide.pdf C:\review\metadata.json
# Only after approval of the exact text and digest
node ops/ingest.mjs C:\review\guide.pdf C:\review\metadata.json --reviewed
```

Extraction uses pdftotext on PATH or local UTF-8 TXT, normalises whitespace and Unicode and chunks roughly 900 characters with overlap. Set OLLAMA_EMBED_MODEL to an installed embedding model before ingesting to populate vectors. A failed embedding batch prevents promotion. A digest covers normalised content and metadata. Identical imports reuse a version. A transaction promotes one version per URL. Review expiry excludes that imported version. To withdraw, set its active flag to false using an authorised DB administration session. Static summaries require a separate code review and rebuild. ops/sources.mjs monitors catalogue content hashes. Conflicts are manually adjudicated. PubMed E-utilities is a separate, consent-gated internet search. Its records do not automatically enter the assistant.

## Local verification

Run node ops/benchmark.mjs from backend after building. It checks the configured model tag, times English and Telugu history clarification, Hindi terminology and summary tasks, and prints results for human review. Compare installed models under identical conditions and record hardware, tag and digest, cold/warm latency, memory, source support, contradictory-answer handling, inappropriate reassurance and translation errors. Do not select a model on speed alone. qwen3:1.7b is retained for compatibility with the reported PC. This environment did not have its Ollama daemon. No model comparison, medical validation or latency claim is available.

Shunya speech uses server token exchange, Horizon audio upload and Radiance playback. See [ASR configuration](https://www.shunyalabs.ai/docs/horizon/configuration). Browser permission, online access, permitted voice and language combinations and working credentials are required. Typed chat remains available with an inference provider. Speech is optional. Verify the transcript before sending.
