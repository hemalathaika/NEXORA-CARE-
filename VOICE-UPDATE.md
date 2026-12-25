# NEXORA-CARE v0.8.2 • AI chat languages and voice

## Try it on Windows

1. Stop the old server with Ctrl+C. Extract the new ZIP into a new folder. Keep your old folders, settings, database and uploads.
2. Use Node.js 24 or newer. Open START-VOICE-DEMO.cmd for guest speech at http://127.0.0.1:4318 or START-CARE.cmd for the existing account setup. If your original backend settings are outside the usual path, pass the original backend directory as the first quoted argument to START-CARE.cmd. See NEXORA-QUICKSTART.md. START-PRACTICE.cmd and START-DEMO.cmd do not enable live speech by default.
3. For live speech, enter the Shunya Labs key only in the local hidden prompt. In an account check Profile permissions for health, AI and cloud voice. Open Ask NEXORA AI and select a language inside chat. Review the Shunya consent before enabling it. Allow the microphone and choose Start voice. Service charges can apply. Use fictional adult examples only.
4. In a new chat say “I am feeling very tired.” Expect one follow-up and a listening microphone. A safety warning interrupts this cycle. Stop voice or start a new chat to cancel.
5. In a separate chat try “I am 48 years old, male. I smoke. I have hypertension. My mother has type 2 diabetes. I rarely exercise. Future risk”. For a visual test, type this in English and switch the chat language. For a spoken result, use Start voice first and speak the example. Expect four risk rows, evidence links and prevention details on screen. The voice gives one brief summary, then the microphone stops. Start voice again to speak a new message. A typed turn alone does not request speech.

## Scope and limitations

The assistant uses its existing dictionaries plus local phrase translations and templates. The new drafts use AI4Bharat IndicTrans2 en-indic dist 200M via the adalat-ai CT2 conversion, with manual corrections. See assistant/data/IndicTrans2-LICENSE.txt. Model weights are not required or included. The existing clinical scoring, screening logic and model weights are unchanged.

The 165 registered assistant labels have entries for all 23 language choices. This count covers a fixed set inside AI chat. Free text, unrelated website pages, references, account-specific labels and generated replies may still include English. Expand English on a translated card to compare. Only known complete phrases and built-in parsing work locally. Unrecognized input can require cloud translation. With consent, each turn can request up to four additional translations for missing reply fields. Numbers and script are checked before accepting translations. A failure retains the original field. These checks cannot establish medical accuracy, correct negation, dialect or pronunciation.

Live Shunya voice, microphone hardware, actual charges and native-speaker review are unverified. The browser speech tests use simulated audio. No clinical validation or model training was performed. This is a research preview for fictional examples.

## Reproduce the checks

Run these commands from the assistant directory with other local NEXORA servers stopped. Browser checks require Playwright with Chromium installed. See verification/v0.8.2 for recorded results.

    node --test test/*.test.mjs
    node test/http.mjs
    node test/check-23.mjs
    node test/clinical-http.mjs
    node test/voice-languages.cjs
