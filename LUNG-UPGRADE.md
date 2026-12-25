# NEXORA-CARE Royal • Lung screening 1.1

Use fictional data only. This development build has no clinical validation. The older Royal reports describe the baseline.

## Try the new screen

In PowerShell from the folder containing this file, run .\START-DEMO.cmd with Node 24 or later and open http://127.0.0.1:4318. Keep the terminal open. Choose Lung and expand the history and spirometry sections. For a fictional example, enter 10 cigarettes per day over 24 years. The result should show 12 cigarette pack-years. A paired, quality-confirmed post-bronchodilator test with FEV1 of 1.8 L and FVC of 3 L should show 0.6000. Select See guidance. A ratio alone cannot establish a diagnosis.

For accounts, reports and history, back up the original database and keys, then run .\START-CARE.cmd with the original configured backend folder as its argument. Use the URL printed by the launcher. The existing database credentials must work. No new database schema is required by Lung 1.1. Never replace existing encryption keys without a recovery and migration plan.

## Scope and limits

- The questionnaire checks smoking history, BMI inputs, symptoms, TB exposure and relevant history. Explanations and follow-up guidance are rule based. There is no calibrated COPD probability.
- Use manual litres or confirmed report values with supported units. Check date, pairing, test quality and bronchodilator phase against the source. User confirmations cannot verify the actual manoeuvre. The GOLD fixed ratio comparison is limited to qualified post-bronchodilator values.
- Sign in, consent and save screenings for history. The API reviews up to 200 recent records for the account, separates test phases and excludes ambiguous same-day duplicates. It reports measured change and fits a descriptive linear slope in mL/year for at least three eligible dates spanning at least five years. This local display rule is unvalidated. It does not forecast future decline.
- TB guidance uses questionnaire responses. No X-ray is interpreted. CAD requires an evaluated product, local operating threshold and confirmatory testing pathway.
- backend/research/plco2012.mjs contains an isolated six-year PLCOm2012 research calculation for synthetic examples. No clinical API or UI exposes a percentage. Indian cohort suitability, calibration, discrimination and subgroup performance remain untested.
- New labels may fall back to English. Clinical translation review remains pending.

## Verification

Both builds passed. In backend run npm run build then node --test tests/lung.mjs tests/royal.mjs (9 passed). The integration suite ran against disposable PostgreSQL with synthetic accounts, including a known −100 mL/year trend and a second account with no access to it. Never run integration tests against personal data. With the local development servers running, use Python Playwright and royal-review/lung-browser.py to repeat the 1280 px light and 390 px dark checks. Set CHROMIUM_BIN if using an external Chromium executable. Windows startup and the user's database were not tested.

## References

- [GOLD 2026 report](https://goldcopd.org/wp-content/uploads/2025/12/GOLD-REPORT-2026-v1.3-8Dec2025_WMV.pdf)
- [WHO tuberculosis overview](https://www.who.int/news-room/fact-sheets/detail/tuberculosis) and [CAD policy](https://www.who.int/publications/i/item/9789240110373)
- [PLCOm2012 paper](https://doi.org/10.1056/NEJMoa1211776) and [supplement, Table S3](https://pmc.ncbi.nlm.nih.gov/articles/instance/3929969/bin/NIHMS547647-supplement-supplement_1.pdf)
- [ATS spirometry technical standards](https://www.thoracic.org/statements/resources/eold/OccupSpiromTechStds.pdf)
