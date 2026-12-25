> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Historical component notes.** These earlier notes may describe different launchers or test runs. The v0.7 guide above takes precedence.

# Medical model and evaluation record

**Status — Educational implementation. Clinical release blocked.** No patient dataset, training, local clinical validation or regulatory determination was supplied. The referral checklists and the two separate numeric tools have different meanings. Five pathways are available. Emergency advice takes precedence. Missing or uncertain required items suppress estimates. Eligibility rules are conservative prototype restrictions. A clinician must check appropriateness and local practice. See EVIDENCE.md for symptom, blood pressure, glucose and HbA1c sources.

## Cardiovascular

The [WHO South Asia non-laboratory chart, page 2](https://www.who.int/docs/default-source/cardiovascular-diseases/south-asia.pdf#page=2) and [HEARTS risk management](https://iris.who.int/bitstream/handle/10665/333221/9789240001367-eng.pdf?sequence=1#page=22) inform backend/src/risk.ts. See the [WHO CVD Risk Chart Working Group study](https://doi.org/10.1016/S2214-109X(19)30318-3). The project uses numeric cells, no regression fitting or interpolation. Source SHA-256 is recorded in code. Confirm reuse terms before redistribution. No endorsement is implied.

The 35 rows use descending five-year age bands from 70–74 down to 40–44, with five descending systolic bands per age. Columns select sex category, current smoking and BMI below 20, 20 to under 25, 25 to under 30, 30 to under 35 or at least 35. At the overlapping printed boundary 35 the prototype uses the ≥35 column. Inputs in centimetres and kilograms are scaled before comparison to avoid decimal boundary drift. Results show row and column and the approximate 10-year risk of first fatal or nonfatal heart attack or stroke. Blood pressure follow-up and other factors are displayed independently.

Restricted to Bangladesh, Bhutan, India, Nepal and Pakistan, outside pregnancy, ages 40–74, no known cardiovascular disease or diabetes. Current smoking must be specified. Unknowns do not mean no. A very high reading routes to urgent advice and suppresses scoring. The prototype also withholds results below systolic 90, height 100 cm or BMI 12, or above BMI 65. These are data review guards. They are not WHO cutoffs. Clinical exclusions, measurement technique, relevant comorbidities and suitability of a laboratory-based tool require professional assessment.

## Diabetes

The [ICMR–INDIAB-15 evaluation, Table I](https://pmc.ncbi.nlm.nih.gov/articles/PMC10438401/) describes the MDRF-IDRS used here. The four-category activity variant is used consistently. Age contributes 0, 20 or 30 points at boundaries 35 and 50. Measured waist contributes 0, 10 or 20 at 80 and 90 cm for the female category, 90 and 100 cm for the male category. Activity adds 0, 10, 20 or 30 from strenuous to sedentary. Neither, one or both parents with diabetes add 0, 10 or 20. Below 30 is low, 30–50 moderate and 60 or more high. Scores occur in steps of ten. Points out of 100 must never be interpreted as a probability.

Limited to adults in India aged 20 or more outside pregnancy without known diabetes. Waist outside 40–200 cm is withheld for data review. Glucose and HbA1c are separate clinical discussion prompts. A low score cannot exclude disease. Contradictory history or activity answers can prevent scoring.

## Other pathways and images

Respiratory/TB, diabetic eye health and selected skin concerns use symptom, history and referral checklists only. TB requires professional evaluation and appropriate tests. Organ exploration supplies education and questions. No liver, renal, neurological, bone or additional metabolic risk prediction is implemented. New pathways need their own source register, intended users, exclusions, validated logic, referral policy and independent tests before registration in screening.ts.

JPEG/PNG skin and fundus uploads use Sharp with a decoded-pixel cap. Checks use EXIF orientation, a white alpha background, resizing to fit 512 pixels, greyscale mean and contrast. A short side below 512, mean below 25 or above 235, or standard deviation below 12 prompts a technical flag. These thresholds have no clinical validation and can mischaracterise normal content, including dark backgrounds. No test confirms anatomical content, disease or gradability. Original bytes remain separately encrypted.

Research leads include [EyePACS](https://www.eyepacs.com/data-analysis), [APTOS 2019](https://www.kaggle.com/competitions/aptos2019-blindness-detection/data) and [HAM10000](https://www.nature.com/articles/sdata2018161). Access, consent, publication and commercial rights for each dataset and corresponding weights must be separately verified. Dermoscopic images cannot establish performance on phone photographs. No dataset, model weights or patient predictions are included. MobileNet, ResNet and EfficientNet are candidates to benchmark under the same labels, independent sites and hardware budget. No ranking is asserted.

## Research-only evaluation

backend/research/evaluate.py is an isolated, untested ONNX binary classifier evaluation utility. Install its requirements in a separate restricted environment. Use only trusted models, permitted data and approved metadata. Fill manifest.example.json in a private copy with provenance, training method, permissions, ordered negative and positive labels, model hash, RGB size and channel means and standard deviations. Prepare CSV with subject_id, file, label, group, split. Include train, validation and test partitions. Run python research/evaluate.py metadata.json model.onnx records.csv in backend. Keep output private.

It checks subject and exact-image leakage, resizes bilinearly, normalises RGB in NCHW format and applies softmax to two logits. Only test rows run inference. The second label is positive at 0.5. Raw scores and distance from a tie are uncalibrated. It computes sensitivity, specificity, precision, recall, Brier score and calibration bins overall and by supplied group. Undefined denominators return null. Review near-duplicates, paired eyes, sites and label leakage manually. Prespecify referral thresholds on validation data and lock the model. Require independent clinical labels, confidence intervals, calibration review, subgroup and failure analysis, external validation and safety monitoring. This binary script cannot grade multiclass retinopathy or general skin disease. All clinical metrics remain unmeasured.
