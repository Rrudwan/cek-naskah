# Website release-gate evidence matrix

Status: project-control document. This matrix records what is documented versus what has been implemented and verified. It does not authorize production work, customer uploads, payments, or deployment.

## Status vocabulary

- **DOCUMENTED** — a design or requirement exists; this is not proof of implementation.
- **IMPLEMENTED / NOT VERIFIED** — code or configuration exists but required tests/evidence have not passed.
- **VERIFIED** — the specified evidence has been reviewed against the acceptance criteria on the release candidate.
- **BLOCKED** — a required decision, dependency, or control is still missing.
- **NOT STARTED** — no implementation evidence is recorded.

A gate is not complete merely because its design document exists. A status may be promoted to VERIFIED only with a commit/release reference, test evidence, and reviewer sign-off.

## Release decision

**Current decision: NOT READY FOR CUSTOMER LAUNCH.**

The repository contains a static website prototype and supporting designs. It does not currently establish a working production checkout, QRIS verification, secure upload, document-processing service, private report delivery, or deletion operations. Keep order/checkout controls inactive and do not accept real customer documents or payments.

## Gate matrix

| ID | Gate | Current evidence/status | Evidence required to pass |
|---|---|---|---|
| G01 | Product catalog and pricing | DOCUMENTED. Prototype prices and package names exist; final catalog synchronization is not verified. | One approved server-side catalog; automated parity checks across website display, order review, payment amount, and receipt; explicit confirmation of Regular/Express semantics. |
| G02 | Customer journey and accessible UI | DOCUMENTED / prototype only. Static landing page exists; no end-to-end browser acceptance evidence recorded. | Mobile and desktop tests for service selection, price clarity, errors, keyboard navigation, screen-reader labels, and all nonfunctional states. |
| G03 | Guest identity and order ownership | DOCUMENTED. Guest ownership and narrow database-operation designs exist; no production migration/role/route is approved or recorded. | Reviewed schema and threat model; least-privilege service identities; RLS and negative cross-order authorization tests; idempotent atomic order creation; independent review. |
| G04 | QRIS payment integrity | BLOCKED. QRIS is the approved direction, but no live provider integration is verified. | Provider selection and contract; signed webhook verification; replay protection; order/amount/currency matching; reconciliation; duplicate/out-of-order event tests; refund and expiry behavior. |
| G05 | Upload and storage safety | DOCUMENTED. Quarantine and storage design exists; no live upload endpoint or storage integration is verified. | Private bucket/container; authorization scoped to paid order; file signature/content validation; limits; encrypted storage; lifecycle policy; access tests; rejected-file cleanup tests. |
| G06 | Malware scanning and parser isolation | DOCUMENTED. Operational design exists; no scanner or isolated worker is verified. | Selected scanner and update/health policy; fail-closed outage tests; isolated non-root worker; resource limits; default-deny network; cross-order isolation tests; safe parser failure behavior. |
| G07 | Matcher and report generation | BLOCKED for customer use. Engine research and experimental matcher branches exist separately; production website integration and rights-cleared corpus validation are not established. | Approved engine version; canonical-result parity tests; rights-cleared corpus evaluation; extraction-quality tests; source provenance; load/resource tests; rollback plan; independent review. |
| G08 | Turnitin comparison and public claims | BLOCKED. A paired benchmark protocol is required; no validated equivalence result is recorded. | Same-document, settings-aligned paired evaluation; held-out test set; score deltas and passage/source agreement metrics; documented limitations. No equivalence claim without evidence. |
| G09 | AI Writing detector | BLOCKED. No validated detector release is recorded. | Separate detector validation with false-positive/false-negative analysis, representative held-out data, calibration/limitations, and approved cautious report wording. |
| G10 | Private result access and PDF integrity | DOCUMENTED. Capability-link and immutable-report requirements exist; no production route is verified. | High-entropy capability generation and hashed verifier; expiry/revocation; rate limits; no token leakage; authorization tests; immutable finalized report version; web/PDF parity tests. |
| G11 | Retention, deletion, and privacy | BLOCKED. Data lifecycle design exists, but exact retention periods and provider/backup decisions remain open. | Approved retention schedule by data class; deletion of originals, extracted text, intermediates, reports, caches, object versions, and backup expiry; deletion audit/retry tests; privacy notice and legal review. |
| G12 | Customer policies and support | BLOCKED. Final service limits, turnaround, retry, refund, complaint, and support commitments are not approved. | Published terms and privacy notice; verified service limits; clear refund/retry rules; staffed support ownership and escalation; customer communication templates; complaint handling and incident contact. |
| G13 | Operations, monitoring, and incident response | DOCUMENTED. Runbook exists; no production monitoring, on-call ownership, or recovery drill is verified. | Metrics/alerts without document contents or secrets; operational owner; incident and restore drills; queue/deletion backlog alerts; auditable access and state transitions. |
| G14 | End-to-end security and release validation | NOT STARTED as a production release gate. Existing engine CI does not validate the whole website service. | Automated integration, authorization, payment, upload, scanner, processing, report, deletion, accessibility, mobile/desktop, and failure-recovery tests on a release candidate. |
| G15 | Deployment and rollback | BLOCKED. No deployment authorization or verified production plan is recorded. | Reviewed infrastructure/configuration; secret management; backup/restore; migration plan; staged deployment; rollback rehearsal; monitoring; explicit owner approval. |

## Required evidence record

For each gate, maintain a review record with:

- gate ID and exact acceptance criteria;
- implementation repository, branch, and commit SHA;
- environment and configuration version tested;
- test command or workflow run URL and final conclusion;
- negative/failure-path results, not only happy-path results;
- reviewer and review date;
- known limitations and follow-up items.

Do not put customer document contents, raw capability tokens, payment secrets, signed URLs, or personal contact details in this evidence record.

## Dependency order

1. Approve product behavior, package catalog, policies, and data lifecycle decisions.
2. Review guest ownership, database permissions, and atomic order/payment design.
3. Implement and verify payment integrity before enabling upload authorization.
4. Implement private storage, quarantine, scanning, parser isolation, and deletion.
5. Validate the engine and detector independently; keep Similarity and AI Writing evidence separate.
6. Implement capability-based report access and immutable web/PDF artifacts.
7. Complete end-to-end, security, accessibility, operational, and recovery testing.
8. Review the release candidate and rollback plan; obtain explicit launch authorization.

A later gate cannot compensate for a failed earlier gate. In particular, a successful engine unit-test suite does not establish payment security, upload safety, customer-data isolation, deletion correctness, or production readiness.

## Report presentation follow-up

A design-only report presentation and web/PDF parity acceptance specification was added at `docs/REPORT_PRESENTATION_AND_PARITY_ACCEPTANCE.md` (commit `aa9c81cbe562ef28c9b97a144fcfe55fdea5d8cd`). It defines customer-facing report sections, complete/partial/failed states, similarity provenance, extraction transparency, AI Writing safeguards, immutable web/PDF parity, privacy-safe rendering, and 14 acceptance tests.

This is documentation evidence only. It does not promote G07, G09, G10, G11, or G14 to VERIFIED. No report renderer, PDF generator, customer route, upload, payment, or production feature was implemented.

## Real-document evaluation follow-up

The engine repository now contains `docs/REAL_DOCUMENT_CORPUS_AND_PAIRED_EVALUATION_PROTOCOL.md` (commit `21287934d4a31b937f5a0eb9afbcf58a280cfcb5`). It defines rights and privacy controls, source-family split rules, annotation methodology, paired Turnitin conditions, score and passage/source agreement metrics, pipeline reliability reporting, and pre-registered release gates.

This is protocol documentation only. No corpus has been collected, no private/student/customer files have been used, no Turnitin comparison has been run, and no accuracy threshold or equivalence claim has been established. G07 and G08 remain BLOCKED.

## Explicit non-goals

This matrix does not authorize:
- enabling order, checkout, payment, upload, report, or download routes;
- collecting real customer documents or payment data;
- deploying or publishing the website;
- merging experimental engine code into a production branch;
- making Turnitin equivalence or AI-authorship accuracy claims.

Reassess this matrix when new implementation evidence is available.

## Integration contract follow-up

A design-only engine–website integration contract was added at `docs/ENGINE_WEBSITE_INTEGRATION_CONTRACT.md` (commit `efa7f2deb2b97ed71d80bbf0496740a414574f2a`). It specifies the isolated worker boundary, versioned job/result envelopes, document-digest binding, idempotency and failure states, provenance validation, immutable report snapshots, web/PDF parity, privacy-safe observability, and acceptance tests.

This is documentation evidence only. It does **not** promote G05, G06, G07, G08, G10, G11, or G14 to VERIFIED, and it does not change the NOT READY FOR CUSTOMER LAUNCH decision. No runtime integration or customer-facing capability was enabled.
