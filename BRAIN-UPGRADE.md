# NEXORA-CARE v0.8  |  AI brain upgrade

**21 December 2026 · Prototype for fictional adult cases · Clinical review pending**

This release builds on the supplied v0.7 website. The React screens, styles, account workflow, PostgreSQL schema, report reader, 3D anatomy and voice provider remain in place. The website's existing Ask NEXORA AI screen runs the new interview in guest and account mode. The new behavior is included in the ZIP.

## Start on Windows

Use Node.js 24 or newer. Stop any old NEXORA terminals with Ctrl+C. The following PowerShell commands assume the new ZIP is in Downloads. They create a fresh directory and start guest mode without needing a database or API key.

```powershell
$zip = Join-Path $HOME 'Downloads\NEXORA-CARE-v0.8.zip'
$dest = Join-Path $HOME ('Nexora8-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
Expand-Archive -LiteralPath $zip -DestinationPath $dest
Set-Location (Join-Path $dest 'NEXORA-CARE')
node --version
.\START-DEMO.cmd
```

Open [guest website](http://127.0.0.1:4318) and choose **Ask NEXORA AI**. Use New chat for a different fictional person. Keep the terminal open. Guest mode does not provide account services.

For a temporary database and local test OTP, start Docker Desktop, stop guest mode, and run the following in the same folder. First setup needs npm and network access.

```powershell
.\START-PRACTICE.cmd
```

Open [practice website](http://127.0.0.1:5175). Use only fictional records and test addresses. The practice database is temporary.

For the original account database use **one** of the following launches. Keep a backup of the existing database, original encryption keys, uploads and settings before running the existing migration launcher. The source backup made for this release does not contain your live database. Keep the old working installation. The launcher searches for an existing backend configuration, including v0.5. Use the explicit path if the working backend is elsewhere.

```powershell
.\START-CARE.cmd
```

Or point to the existing backend directory that contains the working .env. Change this path to match your old installation.

```powershell
.\START-CARE.cmd "$HOME\Downloads\NEXORA-CARE-v0.7\NEXORA-CARE\backend"
```

Open [account website](http://127.0.0.1:5174) once ready. See README-START-HERE.md for PostgreSQL, ports, upload location, SMTP and consent. New real email OTP delivery requires a working sender. Shunya voice and cloud translation need a valid key, connectivity and consent. Enter keys only in the existing local prompt. The screening flow itself needs no paid API.

## What changed

Before editing, the v0.7 code was traced from React Studio through the Express studio router and the local demo launcher to the shared assistant handler. The older open-ended intake kept a short recent history and assigned answers to the current topic. In a baseline run, the third line below went into the sleep field. The next prompt asked for other symptoms. The separate named risk calculators and structured organ checks are still intentional guided workflows.

The following are actual local HTTP results from the updated website. Send each message separately in the same chat with English selected.

| Patient message | Observed next question |
| --- | --- |
| I am feeling very tired. | When did the tiredness begin? |
| Almost one month. | Is the tiredness there all day, or does it come and go? |
| Throughout the day. I also lost weight. | Along with the tiredness and weight loss, have you felt unusually thirsty? |
| Yes | Since the thirst and tiredness began, have you been urinating more often than usual? |

In a new chat try **I am feeling tired for one month, all day. I have no weight loss.** The engine instead asked about severity and daily activities. Open **Sources & supporting text** to inspect the retrieved summaries. The examples demonstrate software behavior only.

## How the interview works

1. The handler checks direct danger phrases before translation and checks the translated text again. The engine also evaluates combinations across answers before normal routes. An emergency closes the active interview and suppresses routine follow-ups.
2. The parser separates reported symptoms, denials, uncertainty, family history, age, sex, timing, severity, changes, selected medicines, habits and reported lab values. It records which question a reply answered and keeps updates for the current session. Reports are not automatically imported or clinically verified. Profile condition codes are considered only when the existing interface supplies them.
3. The new evidence index contains 22 authored entries linked to a registry of 24 NHS references including safety topics. It looks up positive concepts, checks required symptom combinations and uses the existing 3,426-entry search catalogue's lexical and vector matches as a small tie-breaker. Up to three distinct summaries are shown with numbered links. Emergency references may be added. The registry stores page review dates, URLs and access dates. Topic, context, intended audience and limitations are joined at retrieval time. The summaries are educational adaptations of UK public information. Their applicability to Indian clinical practice needs review.
4. Evidence support, current symptoms, explicit negatives and information gaps guide question selection. The rank represents retrieval relevance. It has no probability interpretation. The engine composes one question from known context and a missing detail. It can pause to clarify a contradiction. Questions already addressed or skipped are excluded. Unknown, reported and inferred information stay separate. No new disease probability or prescription is generated.
5. If a supported local Ollama model is selected, it can suggest a supported concept from unfamiliar first-person wording for user confirmation, or choose among closely ranked nonurgent questions. Output is restricted to the allowed keys. The model cannot set urgency or author a diagnosis. The clinical branch works without it. Existing research mode can request supplementary papers for mapped public topics. The topic itself can reveal a health interest. Only enable online features with permission.
6. The multilingual interface retains the existing voice and translation pipeline. Selected common exchanges have local Telugu, Hindi and Tamil summaries in addition to English evidence. Free-form coverage in other languages still depends on verified translation and service availability. The existing fixed risk and organ workflows remain accessible. The separate legacy API at `/api/ai/chat` retains its own model dependency. The website and standalone assistant use the upgraded Studio handler.
7. Session memory is server-side and scoped to the current chat. Inactive sessions expire after about 15 minutes. Closing or resetting a session does not resume clinical reasoning from old encrypted records. The existing account vault format and consent flow are unchanged. A browser run logged one transient HTTP 500 while leaving the chat. Small encrypted writes now request browser keepalive. The rerun checked for a second saved entry before navigating and completed without a 500. Wait for the saved count before leaving, especially for large histories. The exact initial cause was not established. Keep session IDs private and use New chat when changing patients.

## Verification

Tests used synthetic conversations and fictional accounts on Linux with Node.js 24.24.0, Chromium and an isolated local PostgreSQL database. The email server was a loopback test receiver. No real mail, patient records or paid speech requests were used. The exact v0.7 source was backed up before changes. Its SHA-256 is `1613489517c3888c222c3dae6489dda3bc985e9b51ce183ce9c68727d92726a4`.

| Test | Expected behavior | Observed result | Status |
| --- | --- | --- | --- |
| A · Related descriptions | Recognize thirst while keeping dryness and water intake distinct | Three thirst variants prompted urination questions. Dryness and extra drinking prompted thirst clarification | Pass |
| B · Language | Recognize English, Telugu, Hindi and Tamil including Roman variants | Seven inputs mapped to the same concern and the selected native-script summaries were present | Pass |
| C · Spelling and fragments | Understand incomplete phrases | “tierd”, “2 weeks” and “thristy” produced the intended questions | Pass |
| D · Multiple symptoms | Preserve two timelines and history | Two weeks of cough, fever since yesterday, age 45, sex, mild severity, family diabetes, metformin, sedentary lifestyle and reported HbA1c 7.1% stayed distinct | Pass |
| E · Change | Update current complaints | Resolved fever was removed from active symptoms and worsening cough flagged | Pass |
| F · Adaptive questions | Branch on new information | Weight loss changed the next question. A negative control took a different branch | Pass |
| G · Contradiction | Confirm an unexplained reversal | Fever was clarified before the negative answer was retained | Pass |
| H · Missing details | Avoid invented facts | Unsure left the duration unknown and no age or score appeared | Pass |
| I · Retrieval | Return topic-matched evidence | Twelve topic cases returned relevant HTTPS references, reviewed dates, context, population and limitations | Pass |
| J · Explanation | Offer alternatives with uncertainty | Combined thirst and urination produced glucose review guidance, alternatives and no percentage | Pass |
| K · Emergency | Interrupt normal interview | Direct danger phrases, a later report of confusion and sudden-onset confirmation ended routine questions. Explicit chest pain denial was distinguished | Pass |
| L · Isolation | Retain facts past five replies and isolate people | Age and history persisted. Reset returned 409 for a stale ID. A second authenticated account could not continue the first interview | Pass |
| M · Accounts | Register, verify, login and sign out | Local OTP, login, password reset, consent and logout assertions passed against isolated PostgreSQL | Pass locally |
| N · Languages | Preserve switching and guided paths | Browser switched English and Telugu. 23 language paths and 69 emergency fixtures passed. 21 languages still lack 66 fixed labels each | Partial coverage |
| O · Voice | Preserve mic, interruption and resume | Simulated Telugu speech, interruption and resumed listening passed in Chromium. No live Shunya audio or pronunciation evaluation | Partial coverage |
| P · Website | Exercise guest and signed-in routes | React build, API build, symptom responses, 3D handoff, mobile width, PDF report handoff, journal and encrypted vault reload passed | Pass locally |

The assistant suite passed 107 tests, including 9 new clinical regression tests. Backend rules and explainability passed 10 tests. The A–L guest HTTP suite recorded 66 replies. The separate account and report integration run printed 95 pass entries including expected error statuses and summary assertions. Do not add these figures into a clinical accuracy statistic.

## Reproduce checks

Stop the website before running the following from the extracted NEXORA-CARE directory. These commands use local fixtures. The HTTP tests start and stop their own listeners on 4317 or 4318.

```powershell
Push-Location .\assistant
node --test "test/*.test.mjs"
node .\test\clinical-http.mjs
node .\test\http.mjs
node .\test\check-23.mjs
node .\test\model-check.mjs
Pop-Location
```

The model check sees only locally installed supported models and exercises two short synthetic probes. The test host had 9 available CPU threads and 9.7 GiB RAM with no eligible local model service detected. The existing small Qwen option and larger 4B or 8B options remain available if installed. Compare response time and memory locally before choosing. There was no live inference comparison, model retraining or fine-tuning. Backend integration tests require an isolated database named nexora_test, a loopback SMTP receiver and the test environment described in the project. Do not run those tests against a real account database.

## Scope and remaining checks

- Unsupported phrasing, mixed languages, negation, timing, medication names and simultaneous conditions can be misread. Review displayed facts. The rule set can miss emergencies or over-escalate. No clinician-led validation, prospective evaluation, sensitivity, specificity or calibration study was conducted.
- Clinical knowledge is bounded. Index links and educational summaries do not amount to a clinical guideline system. Verify current local guidance and review the question logic with qualified clinicians before any patient use.
- Windows launchers were preserved. Local testing used the underlying Node entry points with temporary PostgreSQL and a test mail receiver. The user's actual Windows database, Docker startup, real SMTP, live Shunya, online research and installed Ollama models were not exercised.
- The build warns about large JavaScript chunks, including the 3D model viewer. Browser checks also showed a Three.js deprecation notice and the expected signed-out account check returning 401. These did not prevent the tested flows from completing.
- Historical v0.7 documentation and earlier test results are retained. See verification/v0.8 for this release's transcripts and checks.

## Files changed from v0.7

- `NEXORA-QUICKSTART.md`
- `README-START-HERE.md`
- `assistant/handler.mjs`
- `assistant/src/engine.mjs`
- `assistant/src/languages.mjs`
- `assistant/src/model.mjs`
- `assistant/src/triage.mjs`
- `assistant/ui/memory.js`
- `assistant/ui/voice.js`
- `backend/tests/guest-browser.cjs`
- `backend/tests/integrated-browser.cjs`
- `backend/tests/integration.mjs`

## New files

- `BRAIN-UPGRADE.md`
- `assistant/data/clinical-references.json`
- `assistant/src/clinical/context.mjs`
- `assistant/src/clinical/evidence.mjs`
- `assistant/src/clinical/interview.mjs`
- `assistant/src/clinical/locale.mjs`
- `assistant/src/clinical/safety.mjs`
- `assistant/test/clinical-http.mjs`
- `assistant/test/clinical.test.mjs`
- `assistant/test/model-check.mjs`
- `verification/v0.8/account-api.txt`
- `verification/v0.8/account-browser.txt`
- `verification/v0.8/assistant-http.txt`
- `verification/v0.8/assistant-tests.txt`
- `verification/v0.8/backend-tests.txt`
- `verification/v0.8/clinical-http.txt`
- `verification/v0.8/conversations.json`
- `verification/v0.8/guest-browser.txt`
- `verification/v0.8/language-paths.txt`
- `verification/v0.8/languages.json`
- `verification/v0.8/model-check.txt`
