# Deployment and competition plan

**1 January 2027 · Task 1 active.** [Audit](../reports/2027-01-01-release-audit.md) · [Register](tasks.md) · [Handoff](active/TASK.md) · [Evidence](../reports/task-1-readiness.md)

Deploy to the Ubuntu laptop first. Keep Oracle Mumbai as the eventual destination. Do not wait for capacity or change hosts during judging without a tested rollback. Target ₹0 additional service fees without credits, including DNS and renewal. Electricity, existing connectivity and availability remain operator dependencies.

## Competition shutdown and billing review

**High priority · Planned for 25 February 2027.** Review usage even if judging continues. Confirm the judging window and obtain owner approval before shutdown. If access must remain open, set a new review date.

- [ ] Inventory CareerLens resources and pending fees across Cloudflare, Gemini, DigitalPlat, Oracle and any other providers actually used. Preserve shared accounts, backups and source.
- [ ] Stop the connector and remove its DNS route. Verify careerlens.dpdns.org no longer serves the app before removing Access protection. Revoke dedicated sessions and credentials and retire the tunnel.
- [ ] Stop Ubuntu app and model services, restart jobs and monitors. Revoke dedicated Gemini keys. Check for remaining cloud compute, storage and scheduled jobs.
- [ ] Cancel project-only subscriptions and add-ons including Zero Trust if activated. Check domain renewals and payment authorizations. Record effective cancellation dates.
- [ ] Verify no recurring charges remain. Check unbilled usage and final invoices and set a follow-up for any pending billing cycle. Keep open until resolved.

## Working schedule

Proposed dates assume a 19 December 2026 workshop. Confirm the actual closing time and judging period immediately and move these dates earlier if needed. 17 January is an internal buffer target.

| Dates | Action | Exit evidence |
| --- | --- | --- |
| Jan 1–2 | [Task 1](TASK-1-plan.md) · Confirm rules, collect Codex evidence now, inspect laptop, reproduce masking miss, check naming and DNS options. | Host baseline, approved scope, risk owners and fallback decision date. |
| Jan 3–6 | Fix release blockers, pin build, prove clean no-key setup and measure local inference. Prepare protected ingress and rollback. | Candidate manifest, first tests and authorized restricted external PDF journey. |
| Jan 7–10 | [Task 2](TASK-2-plan.md) · Test from another network, involve first-time users, measure load and recovery. | Defects ranked and fixed, restarted build retested, host decision recorded. |
| Jan 11–12 | Freeze verified behavior. Test the runnable release independently. | External walkthrough or documented switch to the runnable route. No unresolved critical failure in the chosen path. |
| Jan 13–15 | [Task 3](TASK-3-plan.md) · Recheck the [local demo and README](../reports/2027-01-02-readme.md) against the frozen build and finish the evidence pack. | Video, screenshots, links and instructions match the frozen build. |
| Jan 16–17 | Verify signed-out access, obtain publication and submission decisions, check the actual form and submit after approval. | Submission receipt, monitoring owner and review-window end date. |

## If the live link is at risk

Build the runnable release in parallel from day one. If DNS, eligibility of an integration, hardware or access prevents a safe live demo by Jan 10 or four days before the confirmed deadline, whichever comes first, take the verified runnable option to the owner. Document the blocker and limitations. On acceptance use clean-machine tests in place of hosted checks only for that entry. Mark hosting blocked and keep it open. Never claim hosted success based on a video, static demo or local run. Eligibility and rights still apply to both paths.

## Oracle migration later

Mumbai returned `OUT_OF_HOST_CAPACITY` for A1 2 OCPUs and 12 GB at the owner's last check despite unused quota. Recheck capacity manually or use an approved notification-only monitor. No automatic provisioning. If capacity returns, separately approve the allocation, check current free limits, build for ARM64, rerun OCR, Qwen, privacy, export and [recovery](TASK-2-plan.md#oracle-recovery-drill) on restricted staging. Switch the same hostname only after parity, verify from outside with the laptop offline and keep the laptop available for rollback. Avoid concurrent connectors serving different revisions.
