# Gaps and next steps

See the [active handoff](../tasks/active/TASK.md) for the next action and the [validation plan](../tasks/TASK-1-plan.md) for acceptance criteria.

| Area | Status | Missing outcome |
| --- | --- | --- |
| Claim auditor | Partial | General source comparisons and conservative approval implemented with separate clinic and SQL regression cases. Broader paraphrases and independently labeled errors still need evaluation. |
| Public product | Partial | Guest text/PDF, editing, undo, reanalysis and validated export run in restricted local Docker staging. Verify the selected host, interrupted upload/timeout cleanup, ingress limits and external HTTPS before launch. |
| Optional AI feedback | Partial | Separate local Gemma review runs while export remains usable. Fixed-topic Gemini path is mocked and disabled. Confirm actual provider eligibility and an unbilled free model before live checks. |
| Challenge entry | Partial | Confirm entrant terms, show Codex contributions, collect first-time feedback, record the walkthrough and verify release links. See the [proposal](../../plan.md#challenge-entry-proposal). |
| Matching, reviewer explanations, and rewrites | Blocked | Independent relevance, source grounding, and factual preservation judgments on realistic, permitted examples. |
| Career recommendations | Partial | Evaluation of role retrieval and evidence quality across supported occupations. The historical GraphSAGE experiment trails its baseline. |
| India salary coverage | Partial | More current, attributable benchmarks across occupations, locations, experience levels, and pay bases. |
| Document and deployment robustness | Planned | Broader OCR and layout checks, stronger isolation for untrusted documents, and production controls before any public deployment. |
| Native mobile | Planned | See the [mobile scope](reference/MOBILE_SCOPE.md) for requirements and release gates. |
