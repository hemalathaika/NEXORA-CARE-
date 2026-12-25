> **Royal release** · [Start here](README-START-HERE.md) · [Current changes, tests and limitations](ROYAL.md). The following material is historical. Older navigation, model options and screenshots do not describe the current website.

# NEXORA-CARE v0.9

**3D Anatomy ↔ NEXORA AI ↔ Screenings · Optional report context**

Local research preview for fictional adult examples. This release updates the website supplied as v0.8.2. Keep the previous folder, database, original backend settings and private uploads backed up together. No credentials or model weights are included.

## Windows lo open cheyyadam

1. Paatha NEXORA terminal lo Ctrl+C nokkandi. Docker Desktop lo existing nexora-care-postgres start cheyyandi. Ollama open cheyyandi. Mee existing qwen3:1.7b model saripothundi.
2. ZIP meeda Extract All select chesi C:\Nexora9 lo extract cheyyandi. VS Code lo C:\Nexora9\NEXORA-CARE folder open cheyyandi.
3. Run **START-CARE.cmd** by double-clicking it, or use the VS Code PowerShell terminal.

    ```powershell
    Set-Location "C:\Nexora9\NEXORA-CARE"
    .\START-CARE.cmd
    ```

4. Keep the terminal open. Node 24+ and npm are required. First run may download dependencies. If you have an existing verified login or saved mail configuration, press Enter at the Gmail sender prompt. New OTPs require a working sender. Enter your Shunya key only at the local hidden prompt for optional speech, or press Enter to skip. Review the service consent and charges before using it.
5. Once the server is ready, open [the local website](http://127.0.0.1:5174). Sign in, then review **Profile → Health records** and **AI assistance**. Use **NEXORA AI** in the main navigation. The linked features are in the integrated assistant. The Classic chat tab has separate history and settings.

If your setup is elsewhere, pass the original backend folder directly. The [Windows guide](README-START-HERE.md) covers recovery, uploads and mail configuration. Keep the same FILE_KEY and upload directory. Do not replace working settings with the example file.

```powershell
.\START-CARE.cmd "$env:USERPROFILE\Downloads\NEXORA-CARE-Updated\NEXORA-CARE\backend"
```

For the prebuilt guest demo, open START-DEMO.cmd and [the guest website](http://127.0.0.1:4318). Use the full launcher for account reports. Opening index.html directly cannot run server features.

## Try the links

- **3D Anatomy → Pancreas**. Select **Focus on pancreas**, then **Diabetes screening** or **Ask NEXORA about pancreas**. A separate action explains how the organ works. Thyroid also has its own model selection and AI guide.
- **Screenings → Diabetes**. Use fictional information, choose **See guidance**, then **Explain in NEXORA AI**. Review and send the prepared question. The website recomputes the result from these answers. Use **What is missing?** to see unanswered or uncertain fields. **Review Diabetes screening** reopens the last shared form in the current tab. Use Save to history separately if desired.
- **AI → 3D Anatomy or screening**. Try “What is asthma?” or “What is the function of the thyroid?” Choose a suggested destination. Returning to the integrated assistant in this tab retains the conversation. Sending a prepared website question starts a new topic. Editing it discards the selection. Leaving chat stops the microphone. New chat clears the conversation, report switch and linked draft.
- **Reports → Medical report**. Upload the fictional Example-report.jpg supplied next to START-CARE.cmd. Verify the reading against the original. Choose **Discuss this result in NEXORA AI** beside fasting glucose. Review the selection and press Send. Check the printed interval, date, educational source and question for a clinician. **Open source report** returns to the original record. **Ask about this test · name only** remains available.
- **Automatic matching**. Turn on **Use my reports** for this chat. Try “What was my glucose result?”, “నా షుగర్ ఎంత?” or “na sugar entha?”. The **Show my lab report** button also works without typing. A new question about asthma should have no glucose attachment. Switch automatic matching off to stop additional searches. Use New chat to clear previous cards and selected-row follow-ups.
- **Follow-up questions**. In a new English chat try “I feel very tired”, then “for three weeks” and “every day”. The Settings menu shows the available local model. Compare “ECG vs echocardiogram” in a fresh chat. An incomplete evidence match can lead to a request for clarification.

## Boundaries and privacy

The five website checklists and the guided chat pathways have different scopes. The respiratory and TB checklist, eye and skin checklists, and educational guides do not calculate personal disease probabilities. A linked cardiovascular checklist associated with kidney or stroke topics covers related factors only. Existing published scores retain their own eligibility requirements. The software is not clinically validated. It cannot cover every condition, guarantee safe responses, or diagnose disease. Urgent symptoms require professional attention without waiting for the app.

Report access is off initially. A selected report action authorizes the chosen row and related follow-ups. Automatic matching uses the signed-in account's 20 most recent lab uploads by upload time. One matching document contributes up to three supported rows, prioritizing flags. Upload order may differ from collection order. Results are compared only with the printed interval. Range, unit and topic filters can miss a relevant test. A partial read, conflicting flag, missing interval, unsupported test, old format or changed revision may prevent use. Review such records directly in Reports. OCR can still misread a number. The feature does not interpret skin or eye photos, imaging studies or arbitrary prose.

The server rechecks account access for each request. Retrieved measurements stay in a separate card and never change the checklist answers. The app does not add those rows to cloud speech, public search, local model prompts or the optional saved chat vault. The site keeps uploaded reports in the existing account system. Extracted text and findings are readable in the local database. The chat can show earlier results until you clear it. Typed or spoken content is separate and may be processed by enabled services. Use fictional examples only. Avoid identifiers in chat and report names.

Ollama can select a missing detail and phrase one English follow-up within supported contexts. Rules keep priority for safety questions and provide a fallback when output is unsuitable or the model is offline. New weights were not trained. Local translations cover fixed phrases, including report controls and two report intents in all 23 chat languages. Some answers, reference names and website elements remain in English. Machine translations are drafts. Compare with the original. See [voice notes](VOICE-UPDATE.md) and [verification](verification/v0.9/README.md).
