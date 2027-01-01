# Task 1 readiness record

[Compact Qwen rehearsal](2027-01-01-compact.md) passed on the development machine. [Ubuntu passed](2027-01-01-ubuntu-final-retest.md). [Isolated gateway checks](2027-01-01-gateway.md) passed. [Ubuntu preflight](#ubuntu-preflight) passed. Owner login and offline tunnel configuration completed. [Private rehearsal](2027-01-01-ubuntu-rehearsal.md) passed on retry. [Restricted test](2027-01-01-ubuntu-rehearsal.md#restricted-test-window) started with owner approval. Wider access remains on hold.

**1 January 2027 · Hold.** [Task 1](../tasks/TASK-1-plan.md) remains active. The owner approved a limited test. Full acceptance remains pending. See the [current audit and reproduced masking failure](2027-01-01-release-audit.md). This is a tracking sheet. Earlier observations do not count as a fresh run.

| Step | Owner | Current evidence or gap | Required to close |
| --- | --- | --- | --- |
| 1.1 Competition | Owner | [Rules checked, eligibility open](#competition-check) | Resolve the eligibility question, confirm cutoff and judging window, verify final submission artifacts |
| 1.2 Branding and rights | Owner and engineering | [Partial inventory](2026-12-30-task10.md) | Naming decision, component permissions, licence and rendered notices |
| 1.3 Data handling | Owner and engineering | [Prior inventory](2026-12-27-launch-review.md), public contact pending | Approved contact, tested mailbox and procedures, current legal and provider assessment, verified disclosures |
| 1.4 Hosting | Owner and engineering | Ubuntu AMD A12, 8 GB installed, roughly 6 GB available and 512 GB SSD per owner. Mumbai A1 capacity unavailable at last check | [Host measurements](../tasks/TASK-1-plan.md#ubuntu-preflight), external DNS activation, renewal, parity and ₹0 verification |
| 1.4 [Usage dashboard](../tasks/TASK-1-plan.md#private-usage-dashboard) | Engineering | Planned, conditional | Operator-only seven-day aggregate, no personal data, ₹0 without credits |
| 1.4 [Laptop AI](../tasks/TASK-1-plan.md#laptop-ai-configuration) | Engineering | Development limits exceed reported headroom | Measure actual RAM, OCR overlap and queued Qwen deadlines |
| 1.5 Candidate | Engineering | [Earlier UI checks](2026-12-30-results-resume.md) | Clean SHA, artifacts, safety checks and full regression on one version |
| 1.6 AI and claims | Engineering | [Masked route, local live tests](2027-01-01-hybrid-ai.md) | Routing, consent, recovery, quality and evidence limits for this version |
| 1.7 Usability | Test lead | [Study pending](task9-study.md) | Observed results, device and accessibility evidence, fixes and retests |
| 1.8 Restricted rehearsal | Engineering and operator | [Local only](2026-12-30-task10.md) | Repeatable rehearsal, recovery evidence, host-specific instructions and stop procedure |
| 1.9 Deployment | Owner and operator | [Owner-only window active at last check](2027-01-01-ubuntu-rehearsal.md#restricted-test-window) | Explicit authorization, restricted installation and initial external checks |

## Competition check

Checked 1 January 2027 against the [challenge](https://www.geeksforgeeks.org/build-with-codex), [official instructions and scoring](https://www.geeksforgeeks.org/build-with-codex-access-code) and the owner's pasted [submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform). The signed-in form was not independently accessible.

- Owner reported 19 December. Using 2026 from the project timeline gives 19 January 2027 as the one-calendar-month estimate. Aim to finish by 17 January as a buffer. Confirm exact cutoff, time zone and judging window with the organizer.
- The form requires new individual work started within the workshop window. The owner confirms a new challenge project. The [earlier review](2026-12-19-challenge-review.md) cites e746442. The current local challenge/main root is c4a433c dated 19 December and e746442 cannot be resolved here. Reconcile these references using the workshop and repository evidence, without inferring the start time from a commit date. Obtain organizer clarification on eligibility before claiming a new project. If excluded, ask about a distinct eligible entry within the window.
- GitHub's unauthenticated repository API returned public with main as default. The local challenge/main snapshot contains source, history, AGENTS.md, tests and README. Recheck final links and exclude credentials, employer material and customer data before submission.
- Submit a [public repository](https://github.com/GaneshPaulbudhe/Resume_screen), one Codex evidence file up to 10 MB and either a live URL or runnable release with setup instructions. The [official instructions](https://www.geeksforgeeks.org/build-with-codex-access-code) confirm the runnable alternative. Ubuntu is the first live target. The file limit comes from the owner-provided form. Keep form identity fields and workshop proof private.
- Judging allocates 30 points to lifecycle depth, 25 to capability fit, 20 to model and reasoning effort choices, 15 to working software and engineering, and 10 to the problem and originality. See the [pack checklist](../tasks/TASK-3-plan.md#codex-evidence-pack).

## Record each check

Append dated rows or link to sanitized reports. Record each failed attempt and the retest separately. Use Pending, Pass, Fail, Blocked or Conditional with the reason for exclusion. Keep credentials, personal details, private addresses, participant identifiers and raw logs out of this file.

| Date and step | SHA, profile and environment | Expected | Observed and evidence link | Status | Owner and next action |
| --- | --- | --- | --- | --- | --- |
| Jan 1 · 1.4–1.6 | a3ce478 plus working changes, Windows and Docker Desktop | Regression and fictional export | [Passed within local scope](2027-01-01-release-audit.md) | Partial | Engineering to pin and test a clean build |
| Jan 1 · 1.3/1.6 | Same working source | Protect identifiers before optional transfer | Colleague name retained in token-approved preview, contact missing on rendered privacy page | Fail | Add regression, correct and retest, keep hosted transfer off pending approval |
| Jan 1 · 1.3–1.6 retest | Windows working source | Protect colleague name, verify actual AI routes and signed edits | [Regression and provider checks passed](2027-01-01-preflight.md). Contact, hosted eligibility and hardware still open. | Partial | Run laptop preflight |
| Jan 1 · 1.4/1.8 | 006104e, Ubuntu | Inspect host and render profiles | [Host inspection, config and private base smoke passed](2027-01-01-ubuntu-local.md); Qwen startup healthy, review interrupted after more than four minutes; base restored | Partial | Engineering to investigate Qwen latency and verify bounded inference |
| Jan 1 · 1.4/1.6/1.8 | 4d35043, Ubuntu Qwen | Fictional review and rewrite within budget | [Final retest](2027-01-01-ubuntu-final-retest.md) passed, 33.1 s and 33.3 s. Guest smoke and HTTP passed. Qwen remains on loopback. | Partial | Prepare restricted ingress and recovery; obtain owner approval before access |
| Jan 1 · 1.4 | Owner CLI evidence, Mumbai AD-1 | 2 OCPUs, 12 GB | OUT_OF_HOST_CAPACITY. No VM evidenced. | Blocked | Defer Oracle, check laptop first |

## Ubuntu preflight

1 January 2027 · Checkout `d699b6246e449168d463669a1a5b3fb5067ebfdc` was current on `codex/testing`. Existing services were left running without a rebuild. This check does not establish their image revision.

- AC connected, 4.3 GiB available of 6.7 GiB RAM, 1.0 of 4.0 GiB swap used and 406 GiB free on the root filesystem. Git and the package repository were reachable.
- Docker active and enabled, Compose 2.40.3. Owner terminal confirmed Engine 29.1.3, healthy frontend, backend and Ollama, volume `careerlens_laptop_qwen` and `qwen3:1.7b` ID `8f68893c685c` (1.4 GB) listed inside Ollama. No inference was run.
- Homepage, health and capabilities returned HTTP 200. Local AI available and job feeds off. Host listener only on 127.0.0.1:3010 among the three checked ports. No host listeners on 8001 or 11434.
- Owner installed cloudflared via apt. Verified CLI 2026.12.2 and inactive service. Stopped before authentication. No staging, tunnel, DNS or billing changes. Owner-only policy, billing status, Gemini operations and external access remain unverified here.

### Named tunnel preparation

1 January 2027 · Authenticated the Ubuntu CLI after a browser retry. The account had no matching tunnel before creation. Verified a single locally managed CareerLens review tunnel, matching private credentials and zero connections. Owner terminal confirmed ingress validation before and after installation under `/etc/careerlens`. The configuration requires Access validation and ends with a 404 rule. Local app returned HTTP 200. No DNS route or connector started. Account billing, Access policy enforcement and external reachability remain unverified.

The [Ubuntu rehearsal](2027-01-01-ubuntu-rehearsal.md) passed gateway checks in the isolated stack. First review returned 503. Retry verified Gemini review and rewrite in 12.966 s combined. Five healthy receipt entries, zero tunnel connections. Review remaining gates before route approval.

## Restricted deployment receipt

| Item | Record |
| --- | --- |
| Steps 1.1 through 1.8 and unresolved issues | Pending |
| Owner approval date, scope, budget, tester roles and expiry | 1 January 2027, owner only, ₹0, fictional data, [24-hour approval](2027-01-01-ubuntu-rehearsal.md#owner-only-deployment-authorization) ending 2 January 17:21:02 UTC |
| Provider, region, architecture, resources and cost controls | Home Ubuntu x86_64 in India, Cloudflare Free and owner-confirmed unbilled Gemini, one local Qwen operation, 3 GiB model limit |
| Commit, image digests, configuration revision and model versions | d699b62, Gemini 3.5 Flash-Lite and Qwen3 1.7B. Full image manifest pending |
| Rollback target, access shutdown and teardown owner | Operator to verify automatic stop and remove DNS. [Rollback to local Qwen](../../deploy/CLOUDFLARE.md#5-close-access-and-roll-back), base if needed |
| [Laptop recovery](../tasks/TASK-1-plan.md#laptop-ingress-and-recovery), alert owner, stable hostname, boot policy, backup date, restore headroom and rebuild rehearsal | Pending |
| [Hosted drill](../tasks/TASK-2-plan.md#laptop-recovery-drill), agreed timing target and actual ₹0 billing | Deferred to Task 2 |
| Deployment time, listener check, TLS, denied and allowed access | 1 January 2027 around 17:21 UTC, no direct listener, signed-out HTTPS redirects verified. Owner confirmed both gates and successful mobile login |
| Fictional analysis, reviewed PDF and session clear | Private probe passed. External workflow pending on the other laptop |
| [Hosted Qwen benchmark](../tasks/TASK-2-plan.md#hosted-qwen-benchmark) | Deferred to Task 2 |
| Decision, date and first Task 2 check | Hold until all required evidence is recorded |

For an approved [runnable alternative](../tasks/plan.md#if-the-live-link-is-at-risk), mark hosting blocked. Record the owner decision, release SHA, fresh install environment, no-key sample and PDF result in the table above.

On a pass, hand the approved configuration and open host-only questions to [Task 2](../tasks/TASK-2-plan.md). No public release or competition submission is authorized by this receipt.
