# Report presentation and web/PDF parity acceptance

Status: design and acceptance specification only. This document does not implement a report renderer, PDF generator, report route, customer upload, or production capability.

## 1. Customer-facing report structure

The browser report and its PDF rendering must use the same canonical, immutable report snapshot and present these sections in this order:

1. **Report identity** — public report reference, report version, finalized timestamp, and report status. Never display internal database IDs, storage paths, job secrets, or capability tokens.
2. **Document and analysis scope** — safe display filename, document digest reference (shortened or opaque), detected format, engine version, analysis-policy version, and extraction status.
3. **Scope and limitations** — included/excluded content categories, reasons for exclusions, parser warnings, and whether the report is complete, partial, or failed.
4. **Similarity summary** — label as “Similarity”; show the score only with its approved scale, denominator, and calculation version. Explain that it measures matches found in the searched corpus under the displayed policy, not a plagiarism verdict.
5. **Matched passages** — each evidence item must link a submission passage to a stable source reference, show enough surrounding context for interpretation, and provide source metadata only when verified and available.
6. **Source list** — one stable entry per source identifier, deduplicated without merging distinct source records. Missing or invalid provenance must block report finalization.
7. **AI Writing** — separate section and separate detector/version/validation gate. If the detector has not passed its gate, show “Belum tersedia” with a brief explanation; never substitute a similarity score.
8. **Interpretation guidance** — neutral advice to review quotations, paraphrases, citations, common phrases, and institutional rules. Never label a person dishonest.
9. **Technical notes** — concise warnings and definitions that help interpret the result without exposing internal infrastructure.

## 2. Required status semantics

| Status | Required presentation | Forbidden presentation |
|---|---|---|
| COMPLETED | Finalized report with complete extraction and validated sections. | Claiming broader source coverage than the actual corpus. |
| PARTIAL | Prominent “Laporan parsial” label; list unreadable, unsupported, or excluded content and explain it was not assessed. | Presenting the score as if the whole document was assessed. |
| FAILED | Clear failure state and customer-safe next-step message; no final similarity or AI score. | Rendering partial internal output as a completed report. |
| AI_UNAVAILABLE | Similarity may remain visible if valid; AI Writing section says it is not available/not validated. | Empty placeholder represented as 0%, or inferred AI score. |

A failed or partial run must not silently replace a prior finalized report. Any re-analysis creates a new report version and explicitly identifies the superseded version.

## 3. Similarity evidence requirements

- Every displayed match has a stable match identifier, submission start/end offsets, normalized-text version, source identifier, source offsets when available, and evidence provenance.
- Offsets must resolve against the exact normalized text version named by the report.
- Matched passages must be rendered with safe escaping; never interpret document text as HTML or script.
- Source metadata must be traceable to the source catalog. Do not invent title, author, publication, URL, or date.
- If the source is unavailable or metadata is incomplete, disclose that limitation rather than fabricating a citation.
- Similarity denominator, treatment of excluded references/quotes/tables, and policy version must be visible in understandable language.
- No-match wording must be: “Tidak ditemukan kecocokan pada sumber yang ditelusuri dalam pemeriksaan ini,” or an equivalent approved phrase. It must not say “orisinal”, “bebas plagiarisme”, or “100% aman”.

## 4. Extraction transparency

The report must state:
- detected file type and whether extraction completed;
- which segment categories were included and excluded;
- the reason for each material exclusion or extraction warning;
- whether page, table, image, footnote, reference, or other content was unsupported, where that information is available;
- that unextracted content was not assessed.

Do not invent an extraction-coverage percentage. Show measured counts only when the parser can reliably produce them and the denominator is defined.

## 5. AI Writing safeguards

- AI Writing is not a plagiarism measure and must never be blended into the Similarity percentage.
- Show detector name/version and validation-policy version only when approved for disclosure.
- Describe results as probabilistic indicators with false-positive and false-negative risk.
- No person-level accusation, disciplinary conclusion, or certainty of AI authorship.
- If detector validation is blocked, show AI Writing as unavailable rather than estimating or fabricating a result.

## 6. Immutable web/PDF parity

Both renderers consume one canonical report snapshot. The following fields must match exactly:
- report public reference and version;
- document digest reference;
- engine and analysis-policy versions;
- extraction status and warnings;
- Similarity score, scale, denominator, and matches;
- source identifiers and displayed metadata;
- AI Writing availability/result and detector version;
- finalized timestamp and interpretation text version.

PDF generation must not independently recalculate scores, reorder evidence, omit warnings, or use a different report snapshot. Record renderer version and artifact checksum. A report is downloadable only after the PDF checksum and canonical snapshot reference are committed.

## 7. Privacy and safe rendering

- Do not put raw capability tokens in HTML, PDF metadata, logs, analytics, referrers, or filenames.
- Do not expose internal IDs, private storage locations, signed URLs, or other customers' source/document details.
- Escape all document-derived text and validate all links before rendering.
- Apply the approved retention/deletion policy to canonical snapshots, PDFs, previews, caches, and object versions.
- A downloaded PDF is an independent copy and cannot be remotely revoked; disclose this beside download controls.

## 8. Acceptance test matrix

| ID | Test | Expected result |
|---|---|---|
| RPT-01 | Same canonical snapshot rendered in web and PDF | Report identity, score, matches, sources, warnings, settings, and timestamp are identical. |
| RPT-02 | Partial extraction | Prominent partial status; unreadable content is listed and explicitly not assessed. |
| RPT-03 | Failed extraction/engine run | No final score or completed report is exposed. |
| RPT-04 | No matches | Corpus-scoped no-match wording; no originality/plagiarism-free claim. |
| RPT-05 | Missing or forged source provenance | Finalization is rejected; no invented source appears. |
| RPT-06 | Duplicate source evidence | Stable source list is deduplicated without losing distinct match spans. |
| RPT-07 | Excluded references/quotes/tables | Exclusions and policy reasons are visible; denominator matches the approved calculation. |
| RPT-08 | AI detector not validated | AI Writing says unavailable; no zero score or inferred result. |
| RPT-09 | Malicious HTML/script in document text | Text is safely escaped in browser and PDF; no script executes. |
| RPT-10 | Re-analysis after a completed report | New version is created; old finalized report remains immutable. |
| RPT-11 | Capability token inspection | No raw token appears in page source, PDF metadata, logs, analytics, referrers, or filenames. |
| RPT-12 | PDF metadata inspection | No private storage path, internal secret, or unrelated personal data is present. |
| RPT-13 | Download and revocation explanation | Customer is told downloaded copies cannot be recalled. |
| RPT-14 | Source URL unavailable | No fabricated URL or metadata; limitation is explained. |

## 9. Release boundary

All items above are design requirements until implemented and tested against a release candidate. This document does not satisfy G07 (matcher/report generation), G09 (AI Writing validation), G10 (private report access/PDF integrity), G11 (retention/deletion), or G14 (end-to-end security/release validation). Those gates remain blocked or documented as recorded in the release evidence matrix.

No report route, upload, payment, download, customer document processing, deployment, or production integration is authorized by this specification.
