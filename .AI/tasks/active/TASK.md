# Active handoff · 2 January 2027

**Competition materials.** The [README and demo](../../reports/2027-01-02-readme.md) passed local review. Recheck them against the final release and test the video signed out after publication. The evidence pack and submission are still pending.

**Owner-only deployment started.** The [24-hour test](../../reports/2027-01-01-ubuntu-rehearsal.md#restricted-test-window) uses d699b62. Signed-out homepage and API requests redirect to Access. The owner must verify connector shutdown at 22:51:02 IST on 2 January 2027 and remove the dedicated DNS route. Keep Access enabled.

**[Task 1](../TASK-1-plan.md) · Partial.** [Readiness record](../../reports/task-1-readiness.md) · [Schedule](../plan.md) · [Audit](../../reports/2027-01-01-release-audit.md)

1. The owner confirmed both Access gates and successful sign-in on mobile data. The owner will test the fictional sample, AI feedback, supported edit, PDF and session clearing on another laptop. On unexpected access or failure disconnect immediately with `sudo bash deploy/restricted.sh disconnect`. Preserve the model cache and [rollback](../../../deploy/CLOUDFLARE.md#5-close-access-and-roll-back).
2. Keep Task 1 open for unresolved evidence, including the earlier 503, monitoring, recovery and verification of teardown. No wider release is approved.
3. Confirm organizer deadline, eligibility, judging window and form. Continue the [Codex evidence pack](../TASK-3-plan.md#codex-evidence-pack) privately.
4. Continue [Task 2](../TASK-2-plan.md) after restricted deployment acceptance, then [Task 3](../TASK-3-plan.md). Use the [runnable contingency](../plan.md#if-the-live-link-is-at-risk) if hosting is blocked.

The [initial Ubuntu setup](../../reports/2027-01-01-ubuntu-local.md) covers base smoke and OCR. The [final retest](../../reports/2027-01-01-ubuntu-final-retest.md) covers local Qwen and smoke. Public availability, sustained load, reboot recovery and the complete external workflow remain unverified. The deployed target is Gemini-first. The earlier Qwen test covered fallback capacity. No further model tuning is planned. Live job feeds stay disabled. No public deployment or submission has been performed.
