# Gaps and next steps

See the [active handoff](../tasks/active/TASK.md) for the next action and the [validation plan](../tasks/TASK-10-plan.md#independent-validation) for acceptance criteria.

| Area | Status | Missing outcome |
| --- | --- | --- |
| Responsiveness implementation | Implemented locally | [Acceptance](../reports/2026-12-21-performance-implementation.md) covers the implemented improvements. Physical-device and selected public host acceptance remain pending. |
| Public responsiveness acceptance | Partial | Physical-device, real network, sustained traffic and selected-host checks remain under [UX-07](../tasks/tasks.md#responsiveness-work). |
| Claim auditor | Partial | General source comparisons and conservative approval implemented with separate clinic and SQL regression cases. Broader paraphrases and independently labeled errors still need evaluation. |
| Public product | Partial | Guest text/PDF, editing, undo, reanalysis and validated export run in restricted local Docker staging. Verify the selected host, interrupted upload/timeout cleanup, ingress limits and external HTTPS before launch. |
| Optional AI feedback | Partial | Separate local Gemma review runs while export remains usable. Fixed-topic Gemini path is mocked and disabled. Confirm actual provider eligibility and an unbilled free model before live checks. |
| Challenge entry | Partial | Confirm entrant terms, show Codex contributions, collect first-time feedback, record the walkthrough and verify release links. See the [proposal](../tasks/plan.md#challenge-entry-proposal). |
| Matching, reviewer explanations, and rewrites | Blocked | Independent relevance, source grounding, and factual preservation judgments on realistic, permitted examples. |
| Career recommendations | Partial | Evidence-aware hybrid ranking and a CPU fallback are implemented and locally tested across 12 fictional occupation cases. Independent relevance, credentials, tenure and India-specific validation remain open; see the [career report](../reports/2026-12-20-career-recommendations.md). The historical GraphSAGE experiment remains separate. |
| Document and deployment robustness | Planned | Broader OCR and layout checks, stronger isolation for untrusted documents, and production controls before any public deployment. |
| Native mobile | Planned | See the [mobile scope](reference/MOBILE_SCOPE.md) for requirements and release gates. |

Expanded India salary coverage was removed from the pending scope at the user's request. The existing salary comparison, reference catalog and user benchmark import remain available; their documented coverage limits still apply.
