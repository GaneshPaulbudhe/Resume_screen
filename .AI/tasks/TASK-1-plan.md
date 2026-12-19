# TASK-1 — Independent validation and coverage

Status: Blocked on data permission and reviewer ownership.

## 1. Establish an independent evaluation set

- Identify permitted or consented examples and reviewers. Document permission, provenance, de-identification, and a rubric before using candidate material.
- Record requirement relevance, source evidence, rewrite factual preservation, and reviewer agreement. Reserve independent evaluation data and prevent résumé or job leakage across splits.
- Acceptance: the dataset manifest records permissions and splits, and a designated reviewer owns adjudication.

## 2. Evaluate matching, review, and rewriting

- Compare recognized skill coverage and semantic retrieval on the same held-out examples. Report false positives, missing qualifications, quote grounding, and errors by occupation.
- Review rewritten bullets for factual preservation and writing quality. Include negation, ownership, dates, numbers, and unsupported qualification cases.
- Acceptance: publish separate metrics, error examples using permitted excerpts, and limitations. Set thresholds with the reviewer before measuring them. Use [historical evidence](../reports/README.md) as a comparison only.

## 3. Evaluate career matching and extend India salary coverage

- Compare career results with a simple skill overlap baseline and label the supporting résumé evidence. Document coverage and unsupported occupations independently of GraphSAGE.
- Add only attributable India benchmarks with source date, occupation, geography, experience, currency, pay period, and basis where available. Check situations where an offer cannot be compared.
- Acceptance: a dated report separates career relevance from salary source coverage and lists cases where each tool should abstain.

Public deployment and native mobile have separate prerequisites. See the [gaps page](../context/gaps-and-next-steps.md).
