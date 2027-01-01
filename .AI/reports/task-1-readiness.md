# Task 1 readiness record

**1 January 2027 · Hold.** [Task 1](../tasks/TASK-1-plan.md) remains active. No candidate has been accepted for restricted deployment. This is a tracking sheet. Earlier observations do not count as a fresh run.

| Step | Owner | Current evidence or gap | Required to close |
| --- | --- | --- | --- |
| 1.1 Competition | Owner | [Rules checked, eligibility open](#competition-check) | Resolve the eligibility question, confirm cutoff and judging window, verify final submission artifacts |
| 1.2 Branding and rights | Owner and engineering | [Partial inventory](2026-12-30-task10.md) | Naming decision, component permissions, licence and rendered notices |
| 1.3 Data handling | Owner and engineering | [Prior inventory](2026-12-27-launch-review.md), public contact pending | Approved contact, tested mailbox and procedures, current legal and provider assessment, verified disclosures |
| 1.4 Hosting | Owner and engineering | Oracle Cloud account created per owner. [Local feasibility](2026-12-28-cloud-feasibility.md) only | Verify home region, actual free allocation, feature parity and ₹0 estimate |
| 1.4 [Usage dashboard](../tasks/TASK-1-plan.md#private-usage-dashboard) | Engineering | Planned | Operator-only seven-day aggregate, no personal data, ₹0 without credits |
| 1.4 [Always Free AI](../tasks/TASK-1-plan.md#always-free-ai-configuration) | Engineering | Oracle selected, capacity unverified | Confirm free sizing, no trial dependency and Qwen benchmark inputs and targets |
| 1.5 Candidate | Engineering | [Earlier UI checks](2026-12-30-results-resume.md) | Clean SHA, artifacts, safety checks and full regression on one version |
| 1.6 AI and claims | Engineering | [Mixed provider outcomes](2026-12-30-automatic-ai.md) | Routing, consent, recovery, quality and evidence limits for this version |
| 1.7 Usability | Test lead | [Study pending](task9-study.md) | Observed results, device and accessibility evidence, fixes and retests |
| 1.8 Restricted rehearsal | Engineering and operator | [Local only](2026-12-30-task10.md) | Repeatable rehearsal, recovery evidence, host-specific instructions and stop procedure |
| 1.9 Deployment | Owner and operator | No approval or deployment recorded | Explicit authorization, restricted installation and initial external checks |

## Competition check

Checked 1 January 2027 against the [challenge](https://www.geeksforgeeks.org/build-with-codex), [official instructions and scoring](https://www.geeksforgeeks.org/build-with-codex-access-code) and the owner's pasted [submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform). The signed-in form was not independently accessible.

- Owner reported 19 December. Using 2026 from the project timeline gives 19 January 2027 as the one-calendar-month estimate. Aim to finish by 17 January as a buffer. Confirm exact cutoff, time zone and judging window with the organizer.
- The form requires new individual work started within the workshop window. The challenge repository starts at e746442 on 19 December. Obtain organizer clarification on eligibility before claiming a new project. If excluded, ask about a distinct eligible entry within the window.
- GitHub's unauthenticated repository API returned public with main as default. The local challenge/main snapshot contains source, history, AGENTS.md, tests and README. Recheck final links and exclude credentials, employer material and customer data before submission.
- Submit a [public repository](https://github.com/GaneshPaulbudhe/Resume_screen), one Codex evidence file up to 10 MB and either a live URL or runnable release with setup instructions. Cloud hosting remains the project plan. A runnable release is an allowed contingency. Keep form identity fields and workshop proof private.
- Judging allocates 30 points to lifecycle depth, 25 to capability fit, 20 to model and reasoning effort choices, 15 to working software and engineering, and 10 to the problem and originality. See the [pack checklist](../tasks/TASK-3-plan.md#codex-evidence-pack).

## Record each check

Append dated rows or link to sanitized reports. Record each failed attempt and the retest separately. Use Pending, Pass, Fail, Blocked or Conditional with the reason for exclusion. Keep credentials, personal details, private addresses, participant identifiers and raw logs out of this file.

| Date and step | SHA, profile and environment | Expected | Observed and evidence link | Status | Owner and next action |
| --- | --- | --- | --- | --- | --- |
| Pending | | | | | |

## Restricted deployment receipt

| Item | Record |
| --- | --- |
| Steps 1.1 through 1.8 and unresolved issues | Pending |
| Owner approval date, scope, budget, tester roles and expiry | Pending |
| Provider, region, architecture, resources and cost controls | Pending |
| Commit, image digests, configuration revision and model versions | Pending |
| Rollback target, access shutdown and teardown owner | Pending |
| [Oracle recovery](../tasks/TASK-1-plan.md#oracle-recovery-at-zero-cost), alert owner, stable hostname, boot policy, backup date, restore headroom and rebuild rehearsal | Pending |
| [Hosted drill](../tasks/TASK-2-plan.md#oracle-recovery-drill), agreed timing target and actual ₹0 billing | Deferred to Task 2 |
| Deployment time, listener check, TLS, denied and allowed access | Pending |
| Fictional analysis, reviewed PDF and session clear | Pending |
| [Hosted Qwen benchmark](../tasks/TASK-2-plan.md#hosted-qwen-benchmark) | Deferred to Task 2 |
| Decision, date and first Task 2 check | Hold until all required evidence is recorded |

On a pass, hand the approved configuration and open host-only questions to [Task 2](../tasks/TASK-2-plan.md). No public release or competition submission is authorized by this receipt.
