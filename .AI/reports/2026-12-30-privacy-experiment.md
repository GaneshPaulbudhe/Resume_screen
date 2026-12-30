# Privacy preview experiment · 30 December 2026

**Local validation only.** CareerLens provides a best-effort masked preview to the person who submitted the documents. A preview cannot authorize Gemini processing. Neither the preview nor its replacement map is a safe substitute for restricting external calls to fixed fictional fixtures. This test made no provider calls.

## Results

Thirty [constructed pairs](../../scripts/privacy_experiment.py) covered technology, finance, education, marketing, operations and other roles. Each used a distinct task and job requirement with repeated layouts and a limited set of invented identifiers. No private document was used. Each pair was scored against the same app's original rules. These agreement figures do not measure hiring accuracy or model quality.

| Measurement | Name and contact patterns | Wider privacy preview |
| --- | ---: | ---: |
| Seeded values absent from both previews | 126/180 | 180/180 |
| Original recognized skills retained | 31/31 | 31/31 |
| Qualification statuses matching the original when rerun on masked text | 95/95 | 65/95 |
| Agreement when retaining original duration decisions | 95/95 | 95/95 |
| Exact résumé round trips | 30/30 | 30/30 |
| Approved lead-verb transformations after restoration | 30/30 | 30/30 |
| Unsafe edits adding 999 teams accepted | 0/30 | 0/30 |

Each seeded value is counted once per pair, even if it occurs multiple times. The six checks cover the invented name, email, telephone, one extra labelled field, profile URL and recruiter email. The extra fields rotate through mock Indian ID numbers, address, banking, health and other labels. Tests use literal containment and cannot detect indirect identification, partial disclosure or undiscovered identifiers. Wider masking also attempts to cover education, employers, projects, dates and locations. No external eligibility is inferred from a zero count or a successful mask.

All 30 lost decisions were duration checks. The production analysis continues to inspect the original, and the experiment explicitly splices its original duration decisions into the masked results to illustrate what can be retained. This is not independent recovery of dates by an AI. The production workflow validates changes against the original, without persistent mapping storage. The experiment separately checks exact placeholder ordering and restores masked text in memory for fact verification.

On this Windows development machine the final median was 0.423 ms per pair for the masking functions alone. A separate run with the installed private profile's spaCy pipeline took roughly 8.82 seconds to import and initialize, then 9.83 ms median per pair, with the same 180/180 seeded values absent and 31/31 skills retained. Default previews use the lightweight recognizers. Presidio was absent and its CPU and memory cost remains unmeasured.

## Issues and retests

- A project suffix adjacent to a date looked like a telephone number. A project label also masked the skill Project Management. Tightened these rules and repeated all 30 cases.
- A separate synthetic one-page image PDF processed through real RapidOCR joined two name words. The first pass missed that header. A conservative single-token header rule now masks the probable name and marks the preview uncertain. Repeating extraction masked the name, email, phone, employer and dates while retaining SQL and the four-team metric. The regression test covers the OCR string, not OCR quality across layouts.
- Eight unit tests passed, including existing placeholder collisions, changed tokens, repeated values, exact metric validation and the offline experiment with network access blocked at the Requests boundary.

## Reproduction and remaining work

From the repository root with the project Python environment active run `python -m unittest tests.test_document_privacy` and `python -m scripts.privacy_experiment`. These commands use no API key.

The separate opt-in research commands `python -m scripts.privacy_experiment --live qwen --case 1` and `python -m scripts.privacy_experiment --live gemini --case 1` select a fixed case number from 1 to 30. Each requests a review and rewrite for three variants. They do not accept external documents. Use only a private environment with the selected local model or an eligible, confirmed free-tier Gemini configuration. Keep a separate budget for these experiments. The Gemini script waits 62 seconds between pairs of operations and stops on error. Its limiter is process-local. Account for all other requests across processes, observe the provider quota and do not exceed three complete six-call cases in a rolling day with a dedicated 20-call allowance. No live calls for this expanded set have been performed. The benchmark prints aggregate checks and timings, which do not establish writing quality. A separately reviewed evaluation and provider clearance would be needed before any expansion of the approved data boundary.
