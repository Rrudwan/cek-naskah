# Document processing operations and incident runbook

Status: design-only operational specification. It does not create workers, queues, scanners, storage buckets, customer routes, or production credentials. No real customer document may be accepted until the release gates in this document and the other website security specifications are implemented and tested.

## 1. Operating principles

- Fail closed: if payment verification, upload authorization, file validation, malware scanning, worker isolation, report finalization, or storage authorization is unavailable or uncertain, do not advance the order.
- A customer-facing status must describe what is known, not what the system hopes will happen.
- Every processing attempt is durable and identifiable. A retry creates a new attempt and never silently overwrites the original upload or a finalized report.
- Customer documents and extracted text are confidential job data, not application logs, analytics events, or training data.
- Operators should be able to diagnose an order without opening its document contents by default.
- Do not expose stack traces, internal hostnames, bucket names, storage keys, queue identifiers, or scanner internals to customers.

## 2. Processing lifecycle and ownership

The authoritative state transition belongs to the backend, not the browser.

```text
PAID
  -> UPLOAD_AUTHORIZED
  -> RECEIVING
  -> QUARANTINED
  -> VALIDATING
  -> SCANNING
  -> ACCEPTED
  -> QUEUED
  -> PROCESSING
  -> REPORT_FINALIZING
  -> COMPLETED

Any eligible state may transition to a terminal rejection, expiry, or failure state
through a validated server-side transition with an audit event.
```

Each transition records the order, attempt, prior state, next state, actor/service identity, policy version, timestamp, and a safe reason code. Do not record document text, raw capability tokens, signed storage URLs, or secrets in transition metadata.

## 3. Queue, retries, and idempotency

- Enqueue work through a transactional outbox or equivalent durable mechanism so a committed paid/upload state cannot be separated from its processing command.
- Use a stable idempotency key scoped to the order and processing attempt. Duplicate delivery must not create a second active processing attempt.
- Workers claim jobs with a lease and heartbeat. An expired lease permits recovery only after the prior worker can no longer publish output for that attempt.
- A worker writes outputs to an attempt-specific private location. A compare-and-set finalization step decides which output becomes the finalized report version.
- Retry transient infrastructure errors with bounded exponential backoff and jitter. Do not retry deterministic invalid-file, unsupported-format, malware, or policy failures automatically.
- After the configured retry budget is exhausted, move the attempt to a visible failed/manual-review state and alert an operator. Do not leave customers waiting indefinitely.
- Dead-letter records must contain only safe identifiers and reason codes. Access is restricted and retention is defined separately.
- A customer retry must not cause another charge unless it is explicitly a new examination under the published service rules.

## 4. Scanner and parser failure behavior

- Scanner unavailable, timed out, unhealthy, or unable to return a definitive verdict: keep the file quarantined; do not accept or process it.
- Malware or suspicious-content verdict: reject/quarantine according to the approved response policy; do not send the file to the analysis worker.
- Parser crash, timeout, memory limit, archive expansion limit, or unsupported encryption: fail the attempt safely and preserve only the minimum diagnostic metadata.
- Partial extraction is allowed only if the product policy explicitly supports it. The report must identify the partial extraction status and the content not assessed.
- Never treat a missing scanner response, empty parser output, or worker crash as a clean file or a zero-similarity result.

## 5. Worker isolation and resource controls

Each job worker must have:
- a non-root runtime and a read-only base filesystem where practical;
- CPU, memory, process, file-size, page-count, archive-entry, decompression, and wall-clock limits;
- no general outbound network access by default;
- access only to the specific job's input and output locations;
- short-lived credentials scoped to that job and operation;
- temporary directories isolated per attempt and removed after completion or expiry;
- no ability to read payment secrets, unrelated orders, or the full customer corpus unless a separately reviewed role requires it.

Any exception to network or storage isolation requires documented purpose, narrow scope, expiry, and security review.

## 6. Monitoring and alerting

Monitor service-level signals without collecting document contents:
- queue age and oldest waiting job;
- number and age of quarantined uploads;
- scanner availability and verdict latency;
- parser/worker failure and timeout rates;
- retry and dead-letter counts;
- report finalization conflicts;
- storage authorization failures and deletion-job backlog;
- payment-to-upload and upload-to-result state durations;
- repeated capability failures, rate-limit events, and suspicious access patterns.

Alerts should identify the affected service, severity, time window, and safe correlation identifier. Avoid including customer document names or capability-bearing URLs in alert payloads.

## 7. Incident response

For suspected malware escape, unauthorized document access, capability leakage, cross-order data exposure, payment integrity failure, or deletion failure:

1. Declare an incident and assign an incident owner.
2. Contain the affected path: disable the relevant worker, route, credential, capability, or provider integration as appropriate. Do not destroy evidence needed for investigation.
3. Stop new intake for the affected operation if isolation or authorization cannot be trusted.
4. Preserve access logs, state-transition events, provider event references, and deployment/configuration versions while avoiding unnecessary copies of document content.
5. Determine affected orders and data classes using safe identifiers and auditable queries.
6. Revoke exposed capabilities and rotate compromised credentials where appropriate.
7. Assess notification and reporting obligations with qualified counsel and the relevant providers; do not make unsupported public assurances.
8. Restore service only after the root cause is corrected, regression tests pass, access boundaries are re-verified, and an authorized reviewer approves release.
9. Record timeline, impact, containment, root cause, corrective actions, and follow-up owners.

This is an operational checklist, not legal advice or a substitute for jurisdiction-specific incident-response obligations.

## 8. Customer communication states

Use plain Indonesian and distinguish:
- **Menunggu pemeriksaan keamanan** — file remains quarantined; no claim that it is safe yet.
- **File tidak dapat diproses** — provide a safe, actionable reason such as unsupported format or unreadable file.
- **Pemeriksaan tertunda** — explain that processing is delayed; preserve the order and do not request duplicate payment.
- **Pemeriksaan gagal** — explain the available retry/support/refund path according to approved service terms.
- **Hasil selesai** — provide only the finalized report version and its matching PDF.

Never expose internal stack traces, scanner signatures, worker names, or raw infrastructure errors.

## 9. Required acceptance tests before activation

- Scanner outage, timeout, malformed response, and unknown verdict all fail closed.
- A quarantined or rejected file cannot reach the analysis worker.
- Duplicate queue delivery and worker retry do not create duplicate final reports or duplicate charges.
- A worker with an expired lease cannot overwrite a newer attempt's output.
- Worker credentials cannot access another order's input/output or payment records.
- Parser resource exhaustion terminates within configured limits and does not affect other jobs.
- Outbound network is denied unless a reviewed allowlist explicitly permits it.
- Logs, traces, metrics, and alerts contain no document text, raw capability, signed URL, or unnecessary contact data.
- Customer-visible status remains consistent across refreshes and devices.
- Failed deletion, dead-letter, and incident alerts are surfaced to an operator and are auditable.

## 10. Activation blockers

Before enabling real uploads or processing, approve and verify:
1. supported file types and byte/page/text limits;
2. scanner product, update policy, health checks, and failure semantics;
3. worker runtime isolation and outbound-network policy;
4. queue/outbox, lease, retry, and dead-letter configuration;
5. storage provider, region, encryption, private access, and lifecycle controls;
6. retention and deletion schedule for originals, derived content, reports, logs, and backups;
7. operational ownership, on-call/support channel, incident escalation, and recovery drills;
8. automated integration/security tests and a reviewed deployment/rollback plan.

No item in this document is evidence that the control has been implemented or that the service is ready to accept customer documents.
