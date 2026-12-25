# NEXORA-CARE v0.8.1

**Future health risks in Ask NEXORA AI** · 21 December 2026

This is an adult educational prototype for fictional cases. The new ending in ordinary symptom chat connects reported factors to future risks, explains those links and suggests prevention. No blanket consultation sign-off is appended. Specific medical warnings, emergency guidance and the existing guided organ checks are still available. Do not use the absence of a warning to rule out a serious problem.

## Try the update

Extract the complete ZIP into a new folder. In the NEXORA-CARE folder open PowerShell with Node.js 24 or newer.

```powershell
.\START-DEMO.cmd
```

Open [the guest website](http://127.0.0.1:4318) and select **Ask NEXORA AI**. Send **Future risk** or **Naa future health risks enti?**. You can also share multiple facts in one message. Select Telugu for local Telugu outlook summaries. For the existing account or practice launch see README-START-HERE.md. Earlier version notes in BRAIN-UPGRADE.md refer to v0.8.

Try this fictional example in a new chat.

> I am 48 years old, male. I smoke. I have hypertension. My mother has type 2 diabetes. Future risk

The browser test found four areas, with the relevant reported factors and links. Try **Actually I quit smoking** to remove current smoking as a factor. That correction does not imply that past exposure has no effect. The approach is a limited rule-based matching system. It does not rank the conditions by likelihood, provide onset dates or establish that any will occur.

The optional **10-year heart estimate** opens the existing WHO South Asia chart with recognized age, sex and smoking fields prefilled for review. It still checks eligibility, asks for remaining measurements and requires confirmation. The output refers to a first heart attack or stroke combined. This app limits the chart to adults aged 40–74 in its five supported countries outside pregnancy and without known diabetes or cardiovascular disease. A population chart cannot predict an individual's outcome. Local clinical calibration has not been established.

**Will I get diabetes?** now opens the risk-factor conversation. **Diabetes screening** remains the separate Indian score for potentially undiagnosed diabetes. The original score regression test now invokes the explicit screening command. New tests check that the future question is routed separately.

## Evidence links

- [CDC diabetes risk factors](https://www.cdc.gov/diabetes/risk-factors/index.html)
- [WHO cardiovascular diseases](https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds))
- [CDC chronic kidney disease risk factors](https://www.cdc.gov/kidney-disease/risk-factors/index.html)
- [WHO chronic obstructive pulmonary disease](https://www.who.int/news-room/fact-sheets/detail/chronic-obstructive-pulmonary-disease-(copd))
- [WHO South Asia chart, page 2](https://www.who.int/docs/default-source/cardiovascular-diseases/south-asia.pdf#page=2)
- [ICMR–INDIAB evaluation of the diabetes screening score](https://pmc.ncbi.nlm.nih.gov/articles/PMC10438401/)

## Checks and limits

The v0.8.1 results in verification/v0.8.1 include 117 assistant tests, 12 groups of local HTTP conversation checks, 23 guided language paths, and a Chromium guest end-to-end test. The browser run verified the four-area example, chart confirmation with synthetic readings, reset, a family history question and an emergency interruption. The chart and risk-factor matches operate without a paid provider. Run the following from the project root after stopping the demo.

```powershell
Push-Location .\assistant
node --test "test/*.test.mjs"
node .\test\clinical-http.mjs
node .\test\http.mjs
Pop-Location
```

The optional browser test needs Playwright and Chromium and a running guest demo. Current checks did not test real users, Windows launchers, signed-in database integration, live Ollama, Shunya pronunciation or cloud translation. Earlier v0.8 tests remain separate. Guided translation tests do not establish full language coverage. Free text, negations and mixed-language history may be misread. Confirm all details before interpreting results. Unsupported conditions and missing risk factors must not be interpreted as evidence of low risk.

No model retraining or clinical validation was performed. The website layout, authentication, database and report reader are unchanged.
