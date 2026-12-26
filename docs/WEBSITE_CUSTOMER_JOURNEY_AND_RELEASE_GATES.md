# Website customer journey and interface contract

Status: product/UX specification for the static prototype. This document does not activate checkout, uploads, payment, report access, or production routes.

## Product principle

A customer should understand four things without learning the internal engine: what service is being purchased, how much it costs, what happens next, and how to retrieve the final report. Keep the interface in plain Indonesian and make mobile use the primary acceptance case.

## Approved customer journey

1. **Choose service** — select Similarity Classic, Similarity Enhanced, AI Writing, or the approved combination package; then select Regular or Express. Show the agreed price before checkout.
2. **Review order** — show the selected service, speed, price, and concise limitations. Do not imply an unverified turnaround time, word limit, supported file type, or accuracy level.
3. **Payment** — display a QRIS payment instruction only after a real payment provider is integrated. The server, not the browser, decides whether payment is verified from an authenticated provider notification and reconciliation.
4. **Upload** — enable document intake only after verified payment. Explain accepted file types and size limits from server configuration. Reject unsafe, malformed, encrypted/unsupported, or oversized files with a clear recovery message.
5. **Processing** — show a durable order status and last update. A refresh or browser close must not create a duplicate order or payment.
6. **Result** — show the finalized report version in the browser and offer a PDF download of that same immutable version. Do not expose draft or partially written artifacts as final.
7. **Optional notification** — offer email or WhatsApp notification only when the customer chooses it. Neither is required for order access or result retrieval.

## Guest access and privacy behavior

- No mandatory account, OTP, email, or WhatsApp is part of the approved customer journey.
- Result access uses a high-entropy private capability link. Treat it as a bearer secret: anyone who obtains it may access the order/report.
- Store only a verifier/hash of the capability server-side; never log or analytics-capture the raw token.
- The link must be revocable and have a clearly disclosed expiry policy before launch.
- Refreshing, closing a tab, reopening a valid link, or navigating away must not revoke access and must not trigger a second payment.
- Revocation is a deliberate, clearly named action with a confirmation step. It is separate from closing the page.
- A new examination is a new paid order. Reopening a valid report is not a new examination.
- A downloaded PDF is a copy outside the website's control and cannot be recalled.

## Required visible states

| Area | State | Customer-facing behavior |
|---|---|---|
| Payment | Waiting | Explain that payment is not yet verified; do not enable upload. |
| Payment | Failed/expired | Explain that the order is not paid; show the legitimate retry path without creating duplicate charges. |
| Upload | Ready | Show supported formats and limits sourced from server configuration. |
| Upload | Rejected | Explain the specific reason and how to correct the file; preserve the paid order where policy permits. |
| Processing | Queued/processing | Show status without exposing internal stack traces or infrastructure details. |
| Processing | Failed | State that processing failed, preserve an audit trail, and follow the published retry/refund policy. |
| Result | Completed | Show only the finalized report version and matching PDF download. |
| Access | Expired/revoked | Explain that the link no longer grants access and provide the published support/recovery process. |

## Pricing and claims

The current displayed prices are the agreed draft prices in the prototype. They must remain consistent between service cards, the estimator, order review, payment amount, and receipt. Any later price change must be made as one reviewed change across all surfaces.

Do not claim Turnitin equivalence, affiliation, access to proprietary databases, guaranteed accuracy, or guaranteed AI authorship detection. Similarity is evidence of text overlap, not an automatic plagiarism verdict. AI-writing indicators are probabilistic and are not proof of authorship.

## Backend and security release gates

Do not enable the order button or customer-facing routes until all of the following have been designed, implemented, and tested:

- Database ownership and row-level security for guest orders, including authorization boundaries and least-privilege database roles.
- Atomic order creation and idempotency so refreshes, retries, and duplicate provider events cannot create duplicate paid orders.
- QRIS provider integration, signed webhook verification, replay protection, amount/currency/order matching, and reconciliation for missing or delayed events.
- Private upload storage, MIME/content validation, size limits, malware scanning, isolated processing, and safe cleanup of rejected files.
- Capability generation, hashing, expiry, revocation, rate limiting, access audit, and prevention of token leakage in logs/referrers/analytics.
- Immutable report artifact versioning so browser view and PDF download resolve to the same finalized output.
- Retention and deletion execution, including backups and derived artifacts, with a documented policy.
- Privacy notice, terms, refund/retry rules, turnaround commitments, support channel, and incident response.
- Automated integration tests, security tests, mobile/desktop browser tests, and a reviewed deployment/rollback plan.

## Current implementation boundary

The website repository currently contains a static landing page and price estimator. It does not provide an active backend, checkout, QRIS verification, upload intake, processing queue, report endpoint, or PDF delivery. Buttons remain disabled intentionally. This specification is not permission to activate those features or deploy the site.

## Result-page interpretation contract

The result page must help a student or lecturer understand the evidence without turning a similarity percentage into an accusation.

### Similarity result

- Label the value **Similarity**, not "plagiarism percentage".
- Explain that the percentage represents matching text detected against the sources available to CEK NASKAH under the selected report settings.
- Show matched passages in context, with stable source references and the corresponding source details that are actually available.
- Distinguish matched text from excluded content and show when references, quotations, tables, or other segment types were excluded by the selected policy.
- Show the analysis settings/policy version and document extraction status so a reader can understand what was included.
- If extraction is partial, visibly label the report as partial and explain that unreadable or unsupported content was not assessed.
- If no matches are found, say that no matching passages were identified in the searched corpus; do not claim the document is original or plagiarism-free.
- Do not imply that CEK NASKAH searches Turnitin's private corpus or every publication, repository, website, or student submission.
- A similarity result is an evidence-finding aid. Academic judgment requires reviewing context, citation, quotation, common phrases, and institutional rules.

### AI Writing indicator

- Present AI Writing as a separate analysis from Similarity, never combine both into one unexplained score.
- Explain that an AI-writing indicator is probabilistic and may produce false positives and false negatives.
- Never label a student as dishonest or state that a document was certainly written by AI based only on this indicator.
- Show the model/engine version and analysis limitations when those details are available and approved for disclosure.
- Do not produce or display an AI Writing result when the relevant detector has not passed its own validation gate.

### Report integrity and download

- The web result and PDF must carry the same immutable report version, analysis settings, and finalized timestamp.
- Include a report identifier and version that support customer support and audit without exposing internal database IDs or secrets.
- Clearly distinguish a completed report from a partial, failed, or superseded processing attempt.
- Never silently replace a finalized report. A re-analysis must create a new version with a clear relationship to the prior version.
- Do not show unsupported confidence labels, accuracy percentages, or claims of equivalence to another service.

These are display and interpretation requirements. They do not authorize a new scoring method, public result route, or production report endpoint.
