# CareerLens challenge review

Reviewed the [published snapshot](https://github.com/GaneshPaulbudhe/Resume_screen/tree/e7464425262d196b1e6d607d7b0814531affc6e4) on 2026-12-19. GitHub reported a public repository with one root commit, an empty description and no homepage URL. This review used source inspection, the recorded evaluation artifacts and public information. It includes no new runtime, benchmark or usability results.

## Recommendation

Lead with one job seeker question. **Can I make this bullet stronger without claiming work I didn't do?** Show a requirement, the original line, a clearer version and an explanation of a rejected exaggeration. Local inference lets the candidate work with personal material on their own machine.

Keyword comparison, match scores and AI bullet drafting already appear together in [Teal's job matcher](https://www.tealhq.com/tool/resume-job-description-match). CareerLens has a more specific advantage to demonstrate in its existing edit checks. Claims of uniqueness would require a broader comparison.

## Participation and authorship

The [official event page](https://www.geeksforgeeks.org/build-with-codex) describes an invitation for working software professionals with at least one year of full-time experience, a live Codex session and a project submission. The public FAQ includes work on existing software among the examples. The detailed scoring rubric, reuse terms, collaboration restrictions and exact submission window still need confirmation from the entrant's materials.

CareerLens existed before this challenge. The published root commit attributes the snapshot to Ganesh Paulbudhe. Earlier development and other contributors are absent from that history. Confirm the entrant, actual contributions and reuse rules before submitting. Credit prior work and distinguish the new Codex work with genuine changes, decisions, and verification evidence. If the rules require a fresh project, enter a genuinely new qualifying build.

## What a reviewer encounters

| Priority | Evidence in the reviewed version | Consequence |
| --- | --- | --- |
| 1 | The [three built-in examples](../../app/page.tsx) contain no résumé bullet starting with any of the six [supported rewrite prefixes](../../ml/rewrite_workflow.py). The README starts with Software Engineer, whose job is Senior ML Engineer. | Baseline reviewers may see zero suggested edits. A deliberate role change should be labeled clearly. |
| 2 | [Compose](../../docker-compose.yml) reserves NVIDIA hardware and waits for model initialization. The [backend image](../../docker/Dockerfile.backend) omits the optional encoder and career assets. The UI defaults to requesting semantic passages. | A reviewer may wait on a model download before seeing baseline results, then encounter unavailable features. |
| 3 | The [coverage engine](../../ml/careerlens_engine.py) compares sets of recognized skills from the full input. [Qualification checks](../../ml/requirements.py) evaluate priorities and depth separately. | A pasted assignment can receive a score. A skills list can match a production requirement without demonstrating applied experience. A requirement allowing AWS, GCP or Azure can produce gaps for acceptable alternatives. |
| 4 | The [local rewriter](../../ml/local_rewriter.py) checks numbers, units, technology names, qualifiers and ownership. The [UI](../../app/page.tsx) shows a rejected count and a score delta. [Reanalysis](../../main.py) uses the baseline and replaces the previous detailed results. | The strongest guardrails are hard to see. A better bullet can legitimately show zero points gained, and the original AI review can disappear. |
| 5 | [Passage retrieval](../../ml/evidence_matching.py) selects the closest two passages from up to 32 résumé and 16 job passages, with no minimum similarity. | A weak match can look persuasive. Show when nothing relevant was found and indicate which text was examined. |
| 6 | The [stress report](../../evaluation/operational_stress.json) records 96 accepted transformations, 480 rejected mutations and 18 qualification cases. The [generator](../../training/evaluate_operational.py) constructs them from a small set of repeated patterns. | These counts describe specific guardrails. Independent examples and human judgments are needed to assess broader quality. |

## Proposed 90-second demo

1. **0–15 seconds.** Load a fictional job requiring SQL reporting and team leadership. The résumé says “Helped with SQL reporting for 4 teams.”
2. **15–35 seconds.** Expand the source line for SQL. Show that working for four teams provides no evidence of leading them.
3. **35–60 seconds.** Compare “Supported SQL reporting for 4 teams” with “Led SQL reporting for 4 teams.” Run both through the actual checks and show the ownership violation. Label the second option as a deliberately unsafe example.
4. **60–75 seconds.** Accept the supported edit, review the highlighted changes and download the PDF. Show why coverage stayed constant.
5. **75–90 seconds.** Use the unrelated document example to show when CareerLens asks for better input. End with measured results and a link to the Codex work.

This walkthrough is a proposed target. The current app lacks the interactive rejected-edit explanation and input suitability step. See the [challenge plan](../tasks/TASK-2-plan.md).
