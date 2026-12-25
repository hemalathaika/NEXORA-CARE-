# NEXORA-CARE · Clinical evaluation record

**Release decision — Research only.** None of the eight fitted models is available for individual decisions. Independent clinical validation, clinician approval and independent assessment on Indian data are outstanding. Use synthetic examples only. The website does not import the research directory.

## What the new study measures

The eight experiments predict whether a target code will appear in the second year of a US household survey after no matching condition was recorded in the first year. They measure new documentation. A code may be recorded for a condition that started before observation. Lack of a code can reflect access to care, survey response or coding. The data do not establish onset, severity, treatment benefit or an individual prognosis.

**Development** used [AHRQ MEPS panel 26, HC-244](https://meps.ahrq.gov/data_stats/download_data_files_detail.jsp?cboPufNumber=HC-244) for 2021 to 2022. **Testing** used [panel 27, HC-252](https://meps.ahrq.gov/data_stats/download_data_files_detail.jsp?cboPufNumber=HC-252) for 2022 to 2023. The cohorts share one calendar year and come from the same survey system. Tests used different people. Participant ID overlap was checked. Each condition file was filtered to its own panel before linkage. The test was conducted by the developer, without an independent clinical site.

The denominator includes adults 18–79 in scope with data in all five rounds, positive longitudinal weight, valid recorded sex and first-round self-rated health. Selection on completed follow-up excludes some people who died or left the sample. No population weighting or survey-design correction was applied. Baseline code exclusions differ by target. One individual can contribute to several rows.

| Target | Three-character codes | Train positives / n | Test positives / n | AUROC | Missed | False positives |
|---|---|---:|---:|---:|---:|---:|
|Diabetes|E11|46 / 4322|62 / 5208|0.702|14|2357|
|Heart|I20, I21, I25|65 / 4679|34 / 5718|0.829|13|1146|
|Kidney|N18|3 / 4890|5 / 5934|0.911|2|155|
|Liver|K74, K76|24 / 4866|17 / 5898|0.574|3|3779|
|Stroke|I63|14 / 4894|11 / 5930|0.729|4|1609|
|Thyroid|E03, E04, E05, E06, E07|48 / 4465|62 / 5468|0.752|9|2885|
|Respiratory|J43, J44, J45|107 / 4529|82 / 5477|0.675|22|2757|
|Cancer|C*|102 / 4640|92 / 5659|0.779|21|1720|

**Why these scores cannot be deployed.** The kidney experiment has only three development positives and five test positives. Its ranking statistic is highly unstable. The liver model is weak and flagged thousands of people incorrectly. The diabetes threshold missed 14 of 62 positives and flagged 2,357 negatives. AUROC measures ranking across thresholds. It cannot be interpreted as the probability a given answer is correct.

The labels approximate type 2 diabetes, selected ischemic heart disease, chronic kidney disease, selected liver disease, cerebral infarction, selected thyroid disorders, emphysema/COPD/asthma and any code beginning with C. A broad cancer group is unsuitable for organ-specific screening. A stroke code cannot guide acute triage. The other labels also cover only part of each disease family.

## Error analysis and explanations

The model is a separate L2-regularized logistic regression per endpoint, fitted with C = 0.25 on development-standardized features. The decision threshold is the 20th percentile of scores among development positives. It has no clinical endorsement. The Brier score is mean squared error of the fitted probabilities. Baseline uses the constant development event rate. Lower is better.

|Target|Sensitivity|Specificity|Positive predictive value|Brier / baseline|Two largest standardized coefficients|
|---|---:|---:|---:|---:|---|
|Diabetes|77.4%|54.2%|2.0%|0.0117 / 0.0118|age +0.42, health +0.42|
|Heart|61.8%|79.8%|1.8%|0.0061 / 0.0060|age +1.32, health +0.42|
|Kidney|60.0%|97.4%|1.9%|0.0008 / 0.0008|health +0.52, condition count +0.45|
|Liver|82.4%|35.7%|0.4%|0.0029 / 0.0029|condition count +0.29, age +0.15|
|Stroke|63.6%|72.8%|0.4%|0.0019 / 0.0019|age +1.10, health +0.27|
|Thyroid|85.5%|46.6%|1.8%|0.0111 / 0.0112|age +0.39, female +0.29|
|Respiratory|73.2%|48.9%|2.1%|0.0147 / 0.0148|condition count +0.26, hypertension +0.24|
|Cancer|77.2%|69.1%|4.0%|0.0158 / 0.0160|age +1.06, health -0.29|

Inputs are baseline age, female sex indicator, first-round self-rated health (higher means poorer), count of distinct recorded three-character condition codes, recorded I10 and E78. Magnitudes show conditional changes in fitted log odds per one training standard deviation. These associations include care-seeking and recording patterns. They do not establish causation. Each contribution equals the signed coefficient times the standardized input. Summing contributions and intercept reproduces the score on the log-odds scale. Saved coefficients were used to recompute all test counts, AUROCs and Brier scores without refitting.

## Before considering patient use

1. Have a clinical lead specify intended use, reference standards, thresholds, acceptable harm rates and appropriate follow-up for each pathway. Select the precise condition and prediction horizon first.
2. Obtain suitable approved longitudinal clinical data from independent sites. Confirm baseline status and subsequent outcomes clinically. Evaluate attrition, ascertainment, timing and missingness. Keep a final test cohort untouched after development.
3. Review calibration, sensitivity, missed emergencies, subgroup performance, false referrals, clinical utility and confidence intervals at each site. Benchmark against existing care. Include a prospective silent evaluation.
4. Run human language review with accent, negation, number, unit and interruption tests. Validate OCR and the complete interaction workflow separately. Document physician review, safety monitoring, privacy and regulatory decisions before any release.

## Reproduce

The program uses Python 3.12, pandas, numpy and scikit-learn. Install the pinned packages from assistant/research/clinical/requirements.txt in a separate environment. From the project root use an empty directory called meps-cache. All public-use files must be handled under the original terms. No individual rows are distributed. Work on a separate copy when retraining.

```powershell
New-Item -ItemType Directory -Force meps-cache
python research/longitudinal/panel.py meps-cache --verify
python research/longitudinal/panel.py meps-cache
```

results.json contains aggregate metrics, preprocessing parameters, coefficients, hashes and exact data URLs. In verification mode the program checks the stored hashes and reloads weights. The same loading and feature definitions are used for both runs.

Data source — Agency for Healthcare Research and Quality, Medical Expenditure Panel Survey public use files. No endorsement is implied.

- [HC-231 documentation](https://meps.ahrq.gov/data_stats/download_data_files_detail.jsp?cboPufNumber=HC-231) · [Original data](https://meps.ahrq.gov/data_files/pufs/h231/h231dta.zip)
- [HC-241 documentation](https://meps.ahrq.gov/data_stats/download_data_files_detail.jsp?cboPufNumber=HC-241) · [Original data](https://meps.ahrq.gov/data_files/pufs/h241/h241dta.zip)
- [HC-244 documentation](https://meps.ahrq.gov/data_stats/download_data_files_detail.jsp?cboPufNumber=HC-244) · [Original data](https://meps.ahrq.gov/data_files/pufs/h244/h244dta.zip)
- [HC-249 documentation](https://meps.ahrq.gov/data_stats/download_data_files_detail.jsp?cboPufNumber=HC-249) · [Original data](https://meps.ahrq.gov/data_files/pufs/h249/h249dta.zip)
- [HC-252 documentation](https://meps.ahrq.gov/data_stats/download_data_files_detail.jsp?cboPufNumber=HC-252) · [Original data](https://meps.ahrq.gov/data_files/pufs/h252/h252dta.zip)

The earlier NHANES and UCI experiments are documented separately in assistant/NEXORA-RESEARCH.md. Their outcomes and populations differ from these longitudinal proxies. The published WHO chart and MDRF-IDRS tool use their published inputs, separate from all these experiments.