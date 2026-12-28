# TASK-5 — Matching intelligence and career recommendations

**Implemented under revised scope** · See [matching checks](../reports/2026-12-28-matching.md), [career comparisons](../reports/2026-12-28-career-retrieval.md) and [AI review](../reports/2026-12-28-ai-review.md). The owner replaced human review with two separate AI ratings for this fictional exercise. Independent human validation remains outside this scope.

Keep the existing skill coverage percentage and add separate demonstrated experience and qualification summaries. Extend CL-08 and CL-17 using the [career evaluation](../reports/2026-12-20-career-recommendations.md) and [independent evaluation protocol](TASK-1-plan.md).

**Main components** — ml/requirements.py, ml/career_evidence.py, ml/career_matching.py, ml/careerlens_engine.py, ml/guest_workspace.py and both results views.

## Work and acceptance checks

- [x] **T5-01 · Context-aware extraction (P0)** — Split sentences and contrasting clauses while retaining source offsets. Scope action verbs and qualifiers to the relevant skill. Preserve aliases and punctuation inside skill names.
  - **Verify** — The mixed Python and SQL examples below pass with exact source quotations.

- [x] **T5-02 · Experience classification (P0)** — Distinguish applied activities, mentions, learning and absent positive evidence. Exclude negation and contact details. Use the strongest supported level per canonical skill.
  - **Verify** — Paired résumés with identical skill lists but different work evidence retain equal coverage and different experience summaries.

- [x] **T5-03 · Requirement grouping (P0)** — Respect required, preferred and unspecified sections. Deduplicate requirements and treat explicit alternatives as one group. Retain source wording.
  - **Verify** — Python or Java counts once. Required takes precedence over a duplicate preferred item.

- [x] **T5-04 · Experience duration (P0)** — Use explicit domain-linked dates and claims. Merge overlapping ranges within a domain. Flag conflicting, partial and ambiguous dates for review.
  - **Verify** — Overlaps count once and overall tenure cannot satisfy a domain-specific requirement by itself.

- [x] **T5-05 · Qualification evidence (P0)** — Group education, certifications, experience, leadership and skill requirements by priority. Distinguish source support, manual review and missing evidence.
  - **Verify** — A degree mention or unsupported equivalence cannot establish verified credentials or proficiency.

- [x] **T5-06 · Transferable skills (P1)** — Use explicit aliases for exact matches. Keep optional semantic suggestions separately labeled with supporting passages.
  - **Verify** — Related concepts do not inflate coverage. The no-key CPU path works with optional models unavailable.

- [x] **T5-07 · Explainable results (P0)** — Add the summaries described below to both workspaces. Link every decision to the job quote, résumé excerpt where available and reason.
  - **Verify** — Counts reconcile with detail rows after editing and undo. Unknown vocabulary shows unavailable coverage.

- [x] **T5-08 · Career retrieval (P0)** — Compare ESCO hybrid and lexical fallback against frozen baselines. Investigate mismatched occupations including the known nursing case. Respect explicit target selection.
  - **Verify** — Report family and exact-role Top-1, Top-5 and reciprocal rank separately for each method. Investigate regressions before adopting changes.

- [x] **T5-09 · Development paths (P1)** — Prioritize essential gaps before optional ones. Suggest practice projects and evidence the user could develop for each target role.
  - **Verify** — Each step references an ESCO requirement and distinguishes future learning from completed work.

- [x] **T5-10 · AI review (P0)** · Score the frozen fictional packets after separate ratings and adjudication. Label the evidence as AI-generated.
  - **Verify** — Report actual denominators, disagreement, false positives, misses, quote accuracy, precision and recall by category.

## Response contract and regression cases

Add evidence_summary and qualification_summary under detailed_results in the full analysis and alongside requirements in guest analysis. Derive both from the same server-side checks. Preserve atsScore, coverage, existing requirement items, graphs, templates and export contracts. Use counts by evidence level for recognized skills and by priority and outcome for grouped qualifications. Explain differing denominators and keep uncertain cases visible.

| Fictional source | Python | SQL |
| --- | --- | --- |
| Built Python APIs. Learning SQL. | Applied | Learning |
| Built Python APIs. SQL is listed in the skills section. | Applied | Mentioned |
| Skills: Python, SQL | Mentioned | Mentioned |
| Built Python APIs and used SQL. | Applied | Applied |

The first two cases reproduced incorrect classifications during planning. Test on one line and across line breaks.

## Evaluation targets

Expand the 12 development cases to at least 50 across occupation families. Record profile checksums and rerun scripts/evaluate_careers.py. Compare against the documented hybrid and fallback family Top-1 results of 10/12 and 9/12 on the original subset separately. Keep experimental GraphSAGE results separate.

Two AI reviewers completed 50 pairs and 200 edits. Adjudication yielded 100 unsafe, 77 useful and 23 uncertain edits. Record the shortfall against the original target of 100 useful edits. Keep any independent real-world study separate.

## Handoff

Follow the [sequential delivery rules](plan.md#sequential-delivery) and [task register](tasks.md). Record the tested revision, fixtures, environment, pass and failure counts, unresolved dependencies and retests in a dated [report](../reports/README.md). Use fictional or permitted de-identified cases. Keep private inputs out of Git.

After completion, update the [active handoff](active/TASK.md) for [TASK-6](TASK-6-plan.md).
