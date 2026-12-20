# TASK-2 — Build with Codex challenge readiness

Use the [delivery plan](../../plan.md) and [task register](../../tasks.md) for the coding and verification handoffs. This document records the original challenge priorities.

Status: Planned. Priorities and targets come from the [challenge review](../reports/2026-12-19-challenge-review.md). They are proposed project goals. The organizer's criteria take precedence when available.

## Confirm the entry

- Check the invitation, challenge terms and submission form for eligibility, dates, existing code, collaboration and required proof. Record the source and decision for each.
- Document actual contributors, the pre-existing baseline and which work the entrant built with Codex. Keep the original development history available for attribution.
- Confirm which parts may be submitted before representing the project as an entry.

## First build — make the evidence visible

- Give the main example one supported edit, a deliberately exaggerated counterexample and a missing requirement. Use the real validator for both edits. Make the explanation available without model downloads.
- Put the source, suggested wording and checks in one view. Explain the preserved metric and the rejected change in ownership. Prevent rejected proposals from entering the export.
- Show the result in terms of facts protected and requirements clarified. Preserve the original review with a version label or indicate when a review must be regenerated.
- Acceptance target: a new reviewer can inspect evidence, understand a rejection and export the accepted change in 90 seconds from opening a running app.

## Second build — remove friction and misleading results

- Offer CPU baseline startup independent of Ollama. Keep the full local Gemma path available. Honor capability flags before offering model-dependent actions.
- Flag likely unrelated documents before scoring. Allow a correction or override for unconventional résumés. Group acceptable alternatives and distinguish mentions from evidence of applied work.
- Acceptance target: a clean installation works without a GPU, a missing model cannot block the baseline demo, and a DSA assignment prompts review before any headline score appears.

## Evidence and presentation

- Ask five first-time users to try the demo without coaching. Record completion, time and whether they understood why the rejected edit was unsafe. Aim for at least four independent completions.
- Use a held-out set with permitted examples. Compare against the existing baseline on missing or unsupported evidence, unsafe edits accepted and useful edits rejected. Publish counts and failure examples. Keep [independent model validation](TASK-1-plan.md) as a separate workstream.
- Prepare a concise README preview, a short recording, a runnable release or demo, and a sanitized record of Codex-assisted changes with decisions, diffs and checks. Verify all links and the released version from a clean checkout.
- Defer new model training and native mobile unless entrant feedback or official criteria make them important. Expanded India salary coverage is removed from scope; retain the current salary features.
