# Clinical safety and validation gate

This project is currently a health-information intake and educational platform. It does not diagnose, prescribe, provide a clinically verified individual prognosis or replace professional care.

## Current safeguards
- The assistant is instructed not to diagnose or prescribe.
- A small emergency-language screen can display urgent-care guidance; it is not a complete triage system and may miss emergencies.
- New assessments record an educational follow-up category and reasons. Legacy records keep their original status.
- The interface explains the limits of each screening. The WHO estimate is separate from the checklist. Read MEDICAL_MODEL_REPORT.md before use.
- The deterministic parser does not infer missing ranges. Generated explanations may be wrong and require review.
- AI/report/voice workflows require recorded consent.
- Patient-specific records are scoped to the authenticated account.

## Before enabling a disease-risk model
For each disease pathway, require all of the following:
1. A precisely defined intended use, target population, inclusion/exclusion criteria and clinical endpoint.
2. A documented model specification, feature definitions, missing-data handling and provenance of training data.
3. Independent external validation on representative Indian populations, with subgroup performance analysis.
4. Calibration analysis, discrimination metrics, sensitivity/specificity, predictive values and confidence intervals.
5. Prospective clinical evaluation and a clinician-approved threshold/decision pathway.
6. Monitoring for dataset shift, drift, adverse outcomes and model updates.
7. Human-factors evaluation and a documented clinical governance sign-off.
8. Regulatory and privacy review appropriate to the intended deployment.

Keep clinical deployment disabled pending these gates. Do not substitute heuristic scores, LLM-generated probabilities or generic risk labels.

## Emergency handling
The keyword rules in the API are only a limited precaution. They are not a validated triage model. The interface must never encourage a person with emergency symptoms to wait for an AI response. Emergency escalation wording and local emergency numbers must be reviewed for each deployment location.

## Clinical review
All educational anatomy and AI-generated report explanations require review by qualified clinical professionals before being represented as clinically verified content. References are not proof that every statement is correct or applicable to a particular patient.
