# Active handoff · 1 January 2027

**Next on Ubuntu · restricted deployment preparation.** The [final Qwen retest](../../reports/2027-01-01-ubuntu-final-retest.md) passed at `4d35043`. Qwen review took 33.1 s and rewrite 33.3 s. The private Qwen profile remains on http://127.0.0.1:3010. No more model tuning is planned.

**[Task 1](../TASK-1-plan.md) · Partial.** [Readiness record](../../reports/task-1-readiness.md) · [Schedule](../plan.md) · [Audit](../../reports/2027-01-01-release-audit.md)

1. On Ubuntu follow the [returning laptop instructions](../../../deploy/UBUNTU-CODEX.md) and [Cloudflare preflight](../../../deploy/CLOUDFLARE.md#1-returning-host-preflight). The zone and Access application are configured. Stop before login on the first run. [Offline checks](../../reports/2027-01-01-gateway.md) passed. Prepare the [laptop ingress and recovery](../TASK-1-plan.md#laptop-ingress-and-recovery) using Gemini first for approved masked review and rewrite, compact Qwen as fallback and evidence checks if both fail. Require both Gemini operations via `restricted.sh verify-ai` before access. Keep the local listener private. Review the exact free access plan, expiry, rollback and monitoring with the owner before enabling external access.
2. Freeze and verify the candidate, including denial and authorized fictional PDF checks after restricted access is approved. Preserve base as rollback. Docker commands require the host terminal because the Codex sandbox cannot access the socket.
3. Confirm organizer deadline, eligibility, judging window and form. Continue the [Codex evidence pack](../TASK-3-plan.md#codex-evidence-pack) privately.
4. Continue [Task 2](../TASK-2-plan.md) after restricted deployment acceptance, then [Task 3](../TASK-3-plan.md). Use the [runnable contingency](../plan.md#if-the-live-link-is-at-risk) if hosting is blocked.

The [initial Ubuntu setup](../../reports/2027-01-01-ubuntu-local.md) covers base smoke and OCR. The [final retest](../../reports/2027-01-01-ubuntu-final-retest.md) covers local Qwen and smoke. Public availability, sustained load, reboot recovery and external access remain unverified. The deployed target is Gemini-first. The existing offline Ubuntu test confirmed only fallback capacity. Live job feeds stay disabled. No public deployment or submission has been performed.
