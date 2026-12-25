# NEXORA-CARE privacy notice — draft template

**This is a drafting aid, not a legally reviewed privacy notice.** Replace the bracketed operator details and obtain Indian privacy/legal review before collecting real patient data.

## Data controller
[Insert legal entity name, address and privacy contact.]

## Information the service may process
- Account identity and email address.
- Health information that a user chooses to submit, including symptom descriptions, assessment answers, uploaded reports and wellness entries.
- Audio recordings submitted for speech recognition, plus the resulting transcript.
- Technical and security events, including session and audit metadata.

## Purposes
- Account creation, verification, login and password recovery.
- Storing the user's own assessment, report and wellness records.
- Providing AI-generated health-information explanations when enabled and consented to.
- Searching public biomedical literature when the user submits a query.
- Speech transcription and synthesis when enabled and separately consented to.
- Security, abuse prevention, troubleshooting and audit.

## External service providers
Depending on configuration, submitted text may be sent to the configured AI provider; audio may be sent to Shunya Labs; and research queries may be sent to NCBI PubMed. Configure provider contracts, data-processing terms, retention and cross-border transfer safeguards before production. Do not assume that a provider's free tier is suitable for sensitive health data.

## User choices
The application records health-data processing, AI-assistance and voice-processing consent. A user can change the recorded consent settings in the profile. Revoking consent may prevent the associated feature from operating. Account deletion removes account-linked database records and attempts to remove stored report files.

## Security and retention
The development setup uses PostgreSQL, password hashing, HTTP-only cookies, rate limiting and private local report storage. Production must add managed encrypted storage, TLS, secrets management, malware scanning, backups, monitoring, defined retention periods and tested deletion workflows. The operator must publish actual retention periods and legal rights/contact routes.

## Children's data and sensitive use
[Insert the operator's age policy and safeguards.] Do not deploy this system for children or other vulnerable groups without a separate legal, clinical and safeguarding assessment.

## Rights and complaints
[Insert the actual process for access, correction, deletion, withdrawal, grievance redressal and statutory rights.]
