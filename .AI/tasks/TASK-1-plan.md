# TASK-1 — Independent validation and coverage

Status: Reviewers available for the [fictional Task 5 exercise](../../evaluation/TASK-5-review.md). Independent real-world evaluation remains blocked on permission, data and adjudication.

## 1. Establish an independent evaluation set

- Identify permitted or consented examples and reviewers. Document permission, provenance, de-identification, and a rubric before using candidate material.
- Record requirement relevance, source evidence, rewrite factual preservation, and reviewer agreement. Reserve independent evaluation data and prevent résumé or job leakage across splits.
- Acceptance: the dataset manifest records permissions and splits, and a designated reviewer owns adjudication.

## 2. Evaluate matching, review, and rewriting

- Compare recognized skill coverage and semantic retrieval on the same held-out examples. Report false positives, missing qualifications, quote grounding, and errors by occupation.
- Review rewritten bullets for factual preservation and writing quality. Include negation, ownership, dates, numbers, and unsupported qualification cases.
- Acceptance: publish separate metrics, error examples using permitted excerpts, and limitations. Set thresholds with the reviewer before measuring them. Use [historical evidence](../reports/README.md) as a comparison only.

## Challenge evaluation proposal for CL-08

Use the [existing protocol](../reports/2026-12-20-cpu-challenge.md#independent-evaluation-protocol). Freeze a baseline revision, a candidate revision, labeling rules and critical error definitions before scoring. Exclude demo examples and close variants. Split by person and job. Two reviewers should label independently before adjudication. Keep private material outside the repository.

| Proposed sample | Measure | Report |
| --- | --- | --- |
| At least 50 permitted résumé and job pairs | Compare keyword matching, baseline and candidate on the same requirements | Correct supported matches, misses, false positives and quote agreement with denominators by occupation |
| 100 unsafe and 100 useful factual edits | Track approvals, blocks and uncertain results separately by edit type | Unsafe approvals per unsafe edit, useful rejections per useful edit and uncertain counts. Include critical failures and disagreements |
| 5–10 new users | Give a goal without instructions. Start with the app open and stop at the correct downloaded PDF | Count unaided completions, correct explanations, time, assistance, device and drop-off point |

Proposed goals are zero critical unsafe approvals in the tested set and at least 80% unaided completion. Report time against the 90-second walkthrough goal separately. Record actual sample sizes and reasons for shortfalls. A scripted walkthrough cannot substitute for a user session. Track corrected failures separately from the frozen run.

## 3. Evaluate career matching

- Compare career results with a simple skill overlap baseline and label the supporting résumé evidence. Document coverage and unsupported occupations independently of GraphSAGE.
- The [local career report](../reports/2026-12-20-career-recommendations.md) compares the original retriever, evidence-aware hybrid and CPU fallback on fictional development cases. Independent reviewer judgments and permitted holdout examples remain required for general accuracy claims.
- Acceptance: a dated independent report separates occupation relevance, evidence quality and unsupported predictions, including cases where recommendations should be withheld.
- Expanded India salary coverage is removed from scope by user instruction. Preserve the existing salary comparison, dated references and local benchmark import.

Public deployment and native mobile have separate prerequisites. See the [gaps page](../context/gaps-and-next-steps.md).
