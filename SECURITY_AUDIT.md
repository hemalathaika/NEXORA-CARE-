> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Historical component notes.** These earlier notes may describe different launchers or test runs. The v0.7 guide above takes precedence.

> **Local AI update** · Start with [AI_START.md](AI_START.md) and [AI_RELEASE.md](AI_RELEASE.md). They supersede the earlier chat, setup and test details below.

# Security and privacy review

Engineering review for a local educational prototype. This release carries no security, medical or legal certification. Use non-identifiable test material only.

| Area | Implemented and checked | Residual work |
|---|---|---|
| Authentication | bcrypt, peppered OTP digests, expiry, cooldown, limits, signed HTTP-only session cookie, hashed server-side sessions and revocation. Tested with local SMTP and PostgreSQL | Verify provider delivery, account recovery, anti-enumeration, shared rate limits and operator MFA |
| Authorization | Session-derived user IDs, parameterised SQL, owner checks for documents, reminders and notices. Separate operator-only aggregate endpoint. Two-account tests and denied operator request passed | Role grants require an audited administrator. Review every endpoint and session race independently |
| Browser and transport | React text rendering, Helmet, configured origin, cookie settings, unsafe cross-site request rejection, production origin requirement and proxy template | Enforce a single trusted proxy, HTTPS, HSTS after validation, strict CSP and private networks. Test actual headers and expiry |
| Reports | Size and type checks, image decoding cap, rejection of selected active PDF actions, configurable ClamAV and mandatory production scan, authenticated encryption for new originals | PDF signatures and simple pattern checks are incomplete. Run parsers in isolated low-privilege workers. Test scanner availability and signatures. Temporary plaintext and legacy files require encrypted disks and orphan cleanup |
| Data and models | Purpose-specific consent, optional saved screening context, local default model, no automatic diagnostic image predictions, server-only secrets, audit event records | Prompts, records, lab values and AI summaries remain readable in PostgreSQL. Require volume encryption, least privilege, independent key custody, tested rotation, provider contracts, prompt-injection review and clinician governance |
| Operations | Protected backup and isolated restore exercise, source status CLI and aggregate errors. Package audit found zero known issues in both updated trees at scan time | Audit logs are best effort. Add tamper-resistant event storage, incident alerting, load tests and independent penetration testing |

## Data lifecycle

Minimise collection. Keep the service private. Do not put real patient details in prompts, file names, browser downloads or search queries. A downloaded summary leaves application control. Withdrawal stops processing behind the relevant consent gate. Existing history is retained until deletion. DELETE /me removes the account and cascading records. File deletion is best effort. A failed cleanup needs secure operator reconciliation. Backups, audit events and third-party records have separate lifecycles. The prototype does not automatically expire all historical snapshots. Before real use, document retention periods by purpose, enforce a deletion schedule, test restoration against erasure requests and assign a response owner. Pause writes for backup. Store keys separately.

## India review required

Consult the [Digital Personal Data Protection Act](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf) and [Rules and commencement provisions](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf). Have counsel check the actual commencement dates, applicable health-sector and medical-device obligations, fiduciary and processor roles, age controls, language access, lawful purpose, notices, withdrawal, correction, erasure, grievances, breach procedures, cross-border processing and vendor retention. Consider ABDM rules if participating. Self-attestation is inadequate for verified parental consent. The supplied privacy notice is a template. Release requires qualified legal review.
