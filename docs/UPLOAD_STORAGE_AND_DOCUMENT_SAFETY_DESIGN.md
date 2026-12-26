# Upload, storage, and document-safety design

Status: design specification only. No upload endpoint, bucket, database table, worker, malware scanner, or customer-facing upload control is implemented or enabled by this document.

## 1. Security objectives

The upload pipeline must ensure that:

- only a paid, valid, non-expired order can receive a document;
- a customer can upload only to the order authorized by that customer's private capability;
- untrusted document bytes never become executable application content;
- accepted files are bounded, validated, scanned, and processed in isolation;
- temporary, rejected, derived, and final files have explicit ownership and deletion rules;
- internal storage keys and filesystem paths are never exposed to customers;
- retries do not silently replace a previously accepted document or create duplicate processing jobs.

The upload capability is a bearer secret, not proof of a named person's identity. It must be scoped to one order and one permitted operation.

## 2. Proposed upload state machine

```text
ORDER_PAID
  -> UPLOAD_SLOT_ISSUED
  -> RECEIVING
  -> QUARANTINED
  -> VALIDATING
  -> SCANNING
  -> ACCEPTED
  -> PROCESSING

Any pre-acceptance state may transition to REJECTED or EXPIRED.
A processing retry must create a new attempt record, not overwrite the original upload.
```

Only the server may advance these states. Browser-provided status, MIME type, filename, size, payment state, or storage path is never authoritative.

## 3. Order and upload authorization

Before issuing an upload slot, the backend must:

1. Resolve the private order capability and validate its verifier, expiry, revocation state, and rate limit.
2. Confirm that the order is paid using the authoritative payment record.
3. Confirm that the order is in a state that accepts an initial upload or an explicitly permitted replacement.
4. Enforce one active upload reservation per order unless a reviewed product rule explicitly allows otherwise.
5. Generate a random upload identifier and an opaque server-side storage key.
6. Bind the upload reservation to the order, expected maximum size, allowed format policy version, and expiry.
7. Return only the minimum upload instructions needed by the browser.

The browser must not choose an order ID, tenant ID, owner ID, storage key, payment amount, upload state, or processing state. Do not put the long-lived order capability into a third-party upload URL or analytics event.

## 4. File acceptance policy

A launch policy must explicitly decide and publish the supported formats and maximum sizes. Do not infer or advertise these limits from frontend code.

For each received file:

- enforce request and streaming byte limits at the edge and application layers;
- reject empty files, oversized files, malformed containers, unsupported formats, encrypted/password-protected documents if the parser cannot safely handle them, and files with inconsistent extensions/content;
- treat the filename as untrusted display metadata; normalize it and never use it as a filesystem path or object key;
- validate file signatures and parse the actual container structure, not only the browser-supplied Content-Type;
- defend archive/container parsing against path traversal, excessive expansion, too many entries, recursion, and decompression bombs;
- impose CPU, memory, wall-clock, page, paragraph, and extracted-text limits on parsers;
- do not render uploaded HTML or active content in the website origin;
- do not execute macros, embedded scripts, external links, or embedded objects;
- record a cryptographic digest of the accepted original for integrity and audit, without using the digest as a public identifier.

The format allowlist, parser versions, limits, and rejection reasons must be versioned so a later policy change is auditable.

## 5. Quarantine, scanning, and isolated processing

- New bytes go to private quarantine storage, never a public bucket or web root.
- The quarantine object is inaccessible to customers and ordinary application read paths.
- Run malware scanning before parsing or processing. Scanner unavailable, timed out, or returning an indeterminate result means fail closed; do not silently skip scanning.
- Process documents in a separate worker/container identity with no general application credentials, no outbound network by default, read-only runtime filesystem where practical, and strict CPU/memory/time limits.
- Disable external entity resolution and network access in document parsers. Prevent SSRF through embedded references, remote templates, external images, or linked resources.
- Use per-job temporary directories and clean them after success, failure, timeout, and worker termination.
- Promote a file from quarantine to accepted storage only after all required validation and scanning checks pass.
- Keep scanner name/version, parser name/version, policy version, digest, timestamps, and terminal decision in an audit record.

A clean scan is not a guarantee that a file is harmless. Isolation and parser hardening remain mandatory.

## 6. Storage and access boundaries

- Use private object storage with encryption in transit and at rest.
- Separate quarantine originals, accepted originals, extracted text, intermediate artifacts, and final report artifacts by access policy or bucket/prefix policy.
- Deny public listing and public object reads. Do not rely on unguessable object names as the access-control mechanism.
- Application access must use narrowly scoped service identities and short-lived internal access grants.
- Never expose bucket names, object keys, filesystem paths, scanner output, stack traces, or internal job IDs in customer responses.
- Avoid logging document contents, raw capability tokens, signed URLs, or personal contact details.
- If signed URLs are used internally, keep their lifetime short, scope them to one object and one method, and ensure they cannot be reused to overwrite accepted content.
- Verify storage ownership and tenant/order binding on every read, write, copy, and delete operation.

## 7. Idempotency, retries, and immutability

- Upload reservation creation must be idempotent for a stable client request key and order.
- A completed upload reservation cannot be reused to overwrite its object.
- Duplicate completion callbacks must resolve to the same upload record and must not enqueue duplicate processing.
- A retry after a rejected or failed upload creates a distinct attempt linked to the same order, preserving the earlier audit trail.
- Accepted originals are immutable. Reprocessing creates a new processing attempt and new derived artifacts.
- Final reports are immutable versioned artifacts. A published report version must reference the exact accepted upload digest and engine/configuration version used to produce it.
- Browser view and PDF download must resolve to the same finalized report version.

## 8. Deletion and retention

Before launch, publish a retention schedule for:

- abandoned upload reservations;
- quarantined and rejected files;
- accepted originals;
- extracted text and intermediate artifacts;
- processing logs and audit metadata;
- final report artifacts;
- backups and disaster-recovery copies.

Deletion must be a tracked workflow with retry and verification, not a best-effort request. It must cover primary storage, derived artifacts, caches, and backup expiry according to the published schedule. Keep only the minimum legally and operationally necessary audit metadata after content deletion. Do not claim immediate deletion from backups unless the backup design can prove it.

## 9. Required acceptance tests

### Authorization and order state
- unpaid, pending, expired, refunded, cancelled, and revoked orders cannot obtain an upload slot;
- a capability for order A cannot upload to or inspect order B;
- a revoked or expired capability is rejected consistently;
- changing browser-supplied order, tenant, owner, price, MIME, size, or state fields has no effect;
- concurrent upload-slot requests cannot create unintended parallel active uploads.

### File validation
- valid supported documents are accepted;
- empty, truncated, malformed, encrypted/unsupported, oversized, and mismatched-extension files are rejected;
- spoofed Content-Type and double extensions do not bypass validation;
- archive bombs, path traversal names, excessive entry counts, and parser resource exhaustion are safely rejected;
- parser errors do not expose stack traces or internal paths.

### Malware and worker isolation
- positive, unavailable, timed-out, and indeterminate scanner outcomes fail closed;
- no processing starts before the required scan and validation gates pass;
- worker cannot access unrelated orders or general secrets;
- external entity, remote resource, and SSRF fixtures cannot trigger outbound requests;
- timeout, crash, and cancellation clean temporary files and release reservations safely.

### Storage, retries, and deletion
- quarantine and accepted objects are not publicly readable or listable;
- object keys and signed URLs do not appear in customer HTML, analytics, or logs;
- duplicate completion events do not duplicate processing;
- retry does not overwrite an accepted original or finalized report;
- deletion removes or schedules removal of every content class and records verifiable outcomes.

## 10. Release blockers

Do not activate uploads until all of the following exist and have been reviewed:

- a signed-off format and size policy;
- selected storage provider, private bucket policy, encryption, backup, and deletion design;
- malware-scanning provider and fail-closed behavior;
- isolated parser/worker architecture and resource limits;
- database schema, RLS, least-privilege roles, and order-capability authorization;
- idempotent upload reservation and completion protocol;
- retention schedule and customer-facing privacy wording;
- automated authorization, adversarial-file, worker-isolation, and deletion tests;
- operational monitoring, alerting, incident response, and rollback plan.

This document does not authorize implementation against production data or activation of customer uploads.
