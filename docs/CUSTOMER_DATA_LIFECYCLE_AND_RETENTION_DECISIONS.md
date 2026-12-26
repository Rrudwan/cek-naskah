# Customer data lifecycle and retention decision register

Status: design and decision register only. This document does not publish a customer-facing retention promise and does not implement storage, deletion, or account features.

## 1. Purpose

Before accepting real customer documents, CEK NASKAH must define what data is collected, why it is needed, who can access it, how long each class is retained, and how deletion is executed and verified. A single blanket retention period is not sufficient because originals, derived text, reports, payment evidence, and security logs serve different purposes.

No customer upload or production processing may be enabled until the decisions in this register are approved, implemented, tested, and reflected in the privacy notice and terms.

## 2. Data inventory and lifecycle

| Data class | Examples | Purpose | Required control |
|---|---|---|---|
| Order metadata | Order ID, selected service, speed, price, timestamps, status | Fulfilment and customer support | Minimize fields; strict order authorization |
| Contact details (optional) | Email address or WhatsApp number | Customer-requested notification only | Collect only after opt-in; do not make required for access |
| Payment evidence | Provider reference, amount, currency, verified event metadata | Reconciliation, refunds, fraud prevention, accounting | Keep separate from document content; restrict access |
| Private access capability | Capability verifier/hash, expiry, revocation metadata | Guest access to order and report | Never store raw token; never log token; rate-limit and audit access |
| Original document | Uploaded file and cryptographic digest | Perform the requested examination and integrity checks | Private quarantine/accepted storage; immutable after acceptance |
| Extracted content | Text, segments, source offsets, extraction metadata | Similarity and AI-writing analysis | Same or stricter access than original; never public |
| Intermediate artifacts | Parser output, normalized text, temporary work files | Processing and retries | Isolated worker; automatic cleanup and bounded retention |
| Final reports | Report data, source evidence, PDF artifact, version metadata | Customer result viewing and download | Immutable version; private access; exact same version for web and PDF |
| Operational/security logs | Event type, timestamps, service outcome, request correlation ID | Reliability, abuse detection, incident response | No document text, raw capability, signed URL, or unnecessary contact data |
| Backups | Encrypted copies of databases and object storage | Disaster recovery | Document backup expiry; deletion must account for backup lifecycle |

## 3. Retention decisions required before launch

The product owner and technical owner must approve a duration and deletion trigger for each data class. Do not copy one duration across all classes.

| Data class | Decision required | Launch status |
|---|---|---|
| Abandoned upload reservations | Maximum lifetime and cleanup schedule | BLOCKED |
| Rejected/quarantined files | Deletion deadline after rejection or expiry | BLOCKED |
| Accepted originals | Retention period after report completion; whether customer-requested early deletion is supported | BLOCKED |
| Extracted text and intermediate artifacts | Retention period and retry/debug exception | BLOCKED |
| Final report and PDF | Access lifetime, retention period, and post-expiry handling | BLOCKED |
| Payment evidence | Retention period based on applicable accounting, provider, and legal requirements | BLOCKED — obtain appropriate review |
| Order metadata | Retention period for support and transaction reconciliation | BLOCKED |
| Optional contact details | Notification purpose, deletion trigger, and proof of opt-in | BLOCKED |
| Security/audit logs | Minimum useful fields and retention period | BLOCKED |
| Backups | Backup rotation/expiry and maximum time until deleted content ages out | BLOCKED |

Do not announce a specific number of days or claim immediate deletion until the underlying storage, backup, cache, and derived-artifact workflows can enforce and verify it.

## 4. Deletion workflow

A deletion request or scheduled expiry should create a durable deletion job with a unique internal identifier. The workflow must:

1. Authenticate and authorize the request against the order capability or an approved support procedure.
2. Determine which data classes are eligible for deletion and identify any documented legal/accounting retention exception.
3. Revoke report access where required, without treating browser close or page refresh as revocation.
4. Delete or schedule deletion of originals, extracted text, intermediate artifacts, reports, cached copies, and object versions according to the approved policy.
5. Record each target, attempt, outcome, timestamp, and retry state without copying document content or secrets into the deletion log.
6. Retry transient failures and alert operators when a deletion remains incomplete.
7. Apply backup expiry rules and disclose the actual backup deletion window in the privacy notice.
8. Retain only minimal audit evidence needed to prove the deletion workflow ran, subject to the approved retention schedule.

A deletion request must not be reported as complete merely because a database row was marked deleted. Completion requires verifiable outcomes across all applicable storage classes.

## 5. Access, separation, and minimization

- Guest order capability is a bearer secret. Anyone who obtains it may access the permitted order/report actions until expiry or revocation.
- Store only a cryptographic verifier/hash of the capability. Never place raw tokens in logs, analytics, support tickets, URLs sent to third-party services, or referrer data.
- Keep payment evidence separate from document content and restrict access by role.
- Workers receive access only to the specific job's input and output locations; they must not have broad access to unrelated orders.
- Optional email/WhatsApp details are not required for order creation, report access, or download.
- Do not collect a student's institution, student number, identity document, or other profile data unless a reviewed product requirement makes it necessary.
- Do not use uploaded documents to train models or expand a source corpus unless a separate, explicit, lawful permission and retention design has been approved. The service request itself is not consent for unrelated reuse.

## 6. Customer-facing disclosure checklist

Before checkout opens, the privacy notice must plainly state:

- categories of data collected and the purpose of each;
- which contact fields are optional and what happens when the customer declines;
- where documents and reports are stored and which service providers process them;
- retention periods or clear retention criteria for originals, extracted content, reports, payment records, logs, and backups;
- how to request deletion and what may be retained for legal/accounting/security reasons;
- how long backup deletion may take;
- what the private link allows, its expiry, and how revocation works;
- whether documents are ever used for model training or corpus development (default: no, unless separately approved);
- a real support channel and incident contact procedure.

Avoid vague claims such as "100% secure", "deleted immediately", or "only you can see it" when the bearer-link model means anyone holding the link may access it.

## 7. Required tests and operational evidence

- Deletion covers original, extracted content, temporary artifacts, report versions, caches, object versions, and backup expiry tracking.
- A failed storage deletion is retried and surfaced to operators; it is not silently marked complete.
- A revoked or expired capability cannot access report content even if storage objects still exist.
- Deleting content does not accidentally delete payment evidence that must be retained, and retaining payment evidence does not preserve document content unnecessarily.
- Optional contact details are absent when not supplied and are not inferred from payment metadata.
- Logs and telemetry contain no document text, raw capability, signed object URL, or unnecessary personal details.
- A support operator cannot read document contents by default merely to answer an order-status question.
- Retention policy changes are versioned and auditable.

## 8. Explicit launch blockers

The following decisions remain open and must be approved before accepting customer documents:

1. Retention duration for each data class in section 3.
2. Storage and backup provider capabilities, regions, encryption, object versioning, and expiry behavior.
3. Whether customers can request early content deletion and how identity/authorization is handled without mandatory accounts or OTP.
4. Treatment of payment/order records that must remain after document deletion.
5. Support contact, escalation, incident response, and deletion-failure monitoring.
6. Exact customer-facing privacy notice and terms reviewed for the applicable operating jurisdiction.

This register is not legal advice and is not a substitute for review of applicable privacy, consumer, tax, and payment obligations.
