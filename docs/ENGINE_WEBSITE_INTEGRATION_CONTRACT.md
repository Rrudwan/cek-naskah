# Engine–website integration contract

Status: design-only interface contract. No runtime adapter, API route, worker, queue, database migration, customer upload, report endpoint, or production integration is implemented by this document.

## 1. Boundary and trust model

The browser must never call the similarity engine directly and must never submit authoritative engine settings, payment state, tenant identity, or source-corpus references. The website backend authorizes an already-paid order; a separately isolated processing worker retrieves the accepted file from private quarantine/storage only after payment and upload validation gates pass.

The worker performs content inspection and malware scanning before extraction. Only accepted files enter the processing queue. The engine adapter runs inside the isolated worker boundary with explicit CPU, memory, wall-clock, file-size, and output-size limits. Network egress is disabled by default. The worker receives server-authenticated job context, not a customer-supplied identity claim.

The engine must not receive payment secrets, QRIS payloads, private-link capability tokens, optional contact details, or unrelated order metadata.

## 2. Versioned job request envelope

Use a versioned internal contract, not a public browser API. The conceptual envelope is:

| Field | Meaning | Authority |
|---|---|---|
| `contract_version` | Integration envelope version, e.g. `1` | Backend deployment |
| `job_id` | Opaque unique processing job identifier | Backend |
| `order_id` | Opaque order reference | Backend |
| `idempotency_key` | Stable key for one logical processing attempt | Backend |
| `engine_package` | Approved package/mode identifier | Server-side order catalog |
| `engine_version` | Exact engine build/version requested | Release configuration |
| `analysis_policy_version` | Immutable extraction and inclusion/exclusion policy | Release configuration |
| `document_ref` | Private storage object reference, never a public URL | Storage service |
| `document_sha256` | Digest of the immutable uploaded original | Ingestion service |
| `document_media_type` | Detected media type, not merely filename extension | Validating parser |
| `limits` | Approved time, memory, token, page, and output ceilings | Worker policy |
| `requested_at` | Server timestamp | Backend |

Do not place raw document bytes, extracted text, capability tokens, signed URLs, customer contact information, or payment credentials in the envelope, logs, or analytics. The worker resolves `document_ref` through a narrowly scoped service identity and verifies the digest before processing. The reference must be bound to the paid order and accepted upload record.

## 3. Processing lifecycle and idempotency

Expected internal stages:

`AUTHORIZED → FETCHED → DIGEST_VERIFIED → EXTRACTED → MATCHED → REPORT_FINALIZING → COMPLETED`

Terminal or recoverable outcomes must be explicit: `REJECTED_UNSAFE_FILE`, `UNSUPPORTED_FORMAT`, `EXTRACTION_FAILED`, `EXTRACTION_PARTIAL`, `ENGINE_TIMEOUT`, `RESOURCE_LIMIT_EXCEEDED`, `ENGINE_VERSION_UNAVAILABLE`, `INTERNAL_FAILURE`, and `CANCELLED`.

- Each job has one immutable input digest, policy version, and engine version.
- Re-delivery of the same job must be idempotent; it must not create a second paid order or silently replace a finalized report.
- A retry creates a recorded attempt under the same logical job only when the failure policy permits it. Attempt number, reason code, and timestamps are auditable.
- Lease expiry may permit another worker to claim work, but two workers must not publish competing final reports.
- Cancellation is accepted only through an authorized backend operation and is checked at safe processing boundaries.
- Timeouts, parser crashes, worker loss, and resource exhaustion fail closed; no partial output is presented as a completed report.
- Unknown contract versions and incompatible engine/policy versions are rejected rather than guessed or silently downgraded.

## 4. Typed result contract

The engine adapter returns a structured result, not presentation HTML. The conceptual result includes:

| Field | Meaning |
|---|---|
| `contract_version` | Result envelope version |
| `job_id` / `attempt_id` | Correlation identifiers |
| `document_sha256` | Digest of the exact input processed |
| `engine_name` / `engine_version` | Actual implementation used |
| `analysis_policy_version` | Actual extraction and inclusion policy |
| `extraction_status` | Complete, partial, or failed |
| `extraction_coverage` | Measured counts/coverage where available; never invent a percentage |
| `included_segments` / `excluded_segments` | Typed segment counts and reason codes |
| `similarity_score` | Similarity value with explicit scale, denominator, and calculation version |
| `matches` | Matched passages, submission offsets, source identifiers, source offsets, and evidence spans |
| `source_provenance` | Stable source reference and available metadata for every displayed match |
| `warnings` | Structured limitations, extraction warnings, and unsupported content |
| `result_status` | Completed, partial, or failed |
| `completed_at` | Server timestamp |

All offsets must refer to the exact normalized text version named by the result contract. Source references must resolve through an authorized source-catalog layer; do not expose private source storage paths or internal credentials. If provenance is missing or inconsistent, reject finalization rather than inventing a source label.

### Similarity and AI Writing are separate products

Similarity output contains overlap evidence and source provenance. It must not be labelled a plagiarism verdict. A zero/no-match result means only that no matching passages were found in the corpus actually searched under the displayed policy; it is not proof of originality.

AI Writing is a separate result contract, detector version, validation gate, and report section. It must not be inferred from similarity matches or generated by the similarity matcher. Until a detector has passed its independent held-out evaluation, the adapter must return AI Writing as unavailable/not enabled, not a fabricated score. Any future indicator must explain uncertainty and false-positive/false-negative limitations and must not claim proof of authorship.

## 5. Report finalization and immutable artifacts

The backend validates the result envelope, job/order binding, input digest, engine version, policy version, status, and provenance before accepting it. A canonical report snapshot is then written once with a unique report ID and monotonically increasing report version.

- Web view and PDF are renderings of the same canonical immutable snapshot.
- Both must carry the same report ID/version, document digest reference, engine version, policy version, extraction status, settings, and finalized timestamp.
- A failed or partial attempt cannot overwrite a completed report.
- Re-analysis creates a new report version with an explicit relationship to the prior version; it never silently mutates a prior artifact.
- PDF generation is deterministic for the same canonical snapshot and renderer version to the extent supported by the chosen PDF toolchain.
- A report is not exposed until artifact checksums and both required artifact states are finalized.

The report-access service independently enforces the customer's private capability, expiry, and revocation policy. The engine worker never sees or issues that capability.

## 6. Security, privacy, and observability

Never log raw documents, extracted text, matched passage text, private capability tokens, QRIS/payment secrets, signed URLs, personal contact details, or unrestricted storage references. Logs may contain opaque job/order/report IDs, version identifiers, durations, byte/count metrics, structured reason codes, and sanitized exception classes.

Use separate least-privilege identities for storage read, engine execution, result publication, and report rendering. No worker identity may mark an order paid, change an order price, read other customers' orders, issue report capabilities, or access payment-provider credentials.

All result and artifact references are tenant/order scoped and checked server-side. Apply retention and deletion policy to originals, extracted text, intermediate data, index/cache entries, canonical results, PDFs, and logs. Deletion must account for retries, object versions, caches, and backup expiry. Customer documents must not be added to a training corpus or shared corpus without separate explicit authorization and rights review.

## 7. Compatibility and acceptance tests

Before any runtime implementation, define and test:

1. Schema validation for supported and unknown contract versions.
2. Job/order/document digest binding and cross-order access denial.
3. Duplicate delivery, worker lease expiry, retry, cancellation, and competing-finalizer races.
4. Complete, partial, failed, malformed, encrypted, oversized, and unsupported document extraction.
5. Engine timeout, crash, resource exhaustion, and unavailable-version behavior.
6. Full-result matcher parity against the approved canonical matcher, including spans, source provenance, segment exclusions, offsets, and deterministic ordering.
7. Missing/forged/ambiguous provenance rejection.
8. Similarity and AI Writing isolation, including AI Writing unavailable behavior.
9. Immutable report versioning and web/PDF snapshot parity.
10. Redaction tests proving logs and telemetry do not contain document content, tokens, signed URLs, or payment secrets.
11. Deletion coverage for originals, extracted data, intermediates, indexes/caches, results, PDFs, and object versions.
12. End-to-end authorization and operational recovery tests in a non-production environment.

The Turnitin paired benchmark remains an independent release gate: identical rights-cleared documents, aligned settings, held-out sources, score deltas, passage precision/recall/F1, source agreement, extraction failures, and repeatability. Synthetic speed tests and matcher unit tests do not satisfy this gate.

## 8. Explicit implementation boundary

This contract is a design artifact only. It does not implement or authorize:

- an engine HTTP endpoint or browser-to-engine call;
- a worker, queue, storage bucket, scanner, parser sandbox, or database schema;
- customer uploads, checkout, QRIS payment, private report routes, or PDF downloads;
- corpus ingestion or use of customer documents for training;
- production credentials, deployment, or launch.

The release gate remains blocked until implementation, security review, rights-cleared corpus evaluation, end-to-end tests, and explicit release approval are complete.
