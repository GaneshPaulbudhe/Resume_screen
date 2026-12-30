# Task 2 · After deployment

**Planned.** Start on restricted staging with fictional data after [Task 1](TASK-1-plan.md). Repeat the local checks against the actual host. Record each result with build ID, expected and observed behavior, failures, owner and retest in a [dated report](../reports/README.md). Never commit raw logs, secrets, private URLs or user documents.

- [ ] Confirm the instance region, native architecture and available resources. On Arm, measure OCR against its deadline, model and checkpoint loading, concurrent memory and cold and warm Qwen inference. Run from an external network with the laptop off. Verify actual ₹0 billing and continuity.

Use fictional fixtures and a protected URL. Record the commit, image identifiers, enabled services, host, regions and date. Verify the target matches the approved configuration before sending even test documents. Keep access restricted while any required check fails or lacks evidence.

- [ ] **2.1 · Host and access boundaries (P0)** · Compare running services, regions, subprocessors, support access, secrets and network settings with the approved [Task 1 inventory and deployment receipt](../reports/task-1-readiness.md). Check deployed HTTPS, redirects, policy pages, operator contact, public route allowlist and private API and model boundaries.
  - **Verify** · Confirm the intended build from a second network, valid TLS, restricted staging access, correct public routes and denial of private routes.

- [ ] **2.2 · Consent and AI routing (P0)** · Check cancel, missing permission, expiry, renewal, withdrawal, the AI confirmation covering review and rewriting and stale permissions after restart. Inspect actual recipients for uploads, search, review and rewriting. Test baseline without a key. Keep unapproved providers disabled.
  - **Verify** · Confirm no premature transmission, body-only searches, no real document route to Gemini, correct denial and recovery, and working consent withdrawal.

- [ ] **2.3 · Data handling on the host (P0)** · Trace fictional markers across browser storage, CDN, proxy, app, PDF workers, model service, logs, telemetry, crash reports and caches. Check temporary files, swap, backups, retention and deletion against approved policy. Test success, cancellation, failure and timeout.
  - **Verify** · Document evidence at every layer. Flag inaccessible layers as unverified. Confirm no sensitive payloads or credentials in logs or shared caches and cleanup within the agreed limits.

- [ ] **2.4 · End-to-end regression (P0)** · Repeat the [pinned suite](TASK-1-plan.md#pinned-regression-and-hosting-decision) over HTTPS on main and guest routes with desktop and mobile. Cover text, scans, encrypted and corrupt PDFs, interrupted replacement, editing, undo, two sessions, delayed responses, clear, back and reload.
  - **Verify** · No cross-session results, resurrected data or lost reviewed revisions. Confirm OCR, rejection of hosted PDF passwords and recovery from upload or AI failure.

- [ ] **2.5 · Feature and export parity (P0)** · Replay evidence cases, enabled job and career tools, all four résumé designs and Results actions through the deployed app. Check permitted live feeds, unavailable integrations and no-key fallback. Exercise approved AI paths only.
  - **Verify** · Compare counts, quotes and actions with the pinned fixtures. Confirm graph notes only accompany results and all four downloaded PDFs match their previews and approved text.

- [ ] **2.6 · Shared quotas and isolation (P0)** · Repeat the [shared proxy observation](../reports/2026-12-27-workspace-reliability.md) using independent sessions on the actual ingress. Check anonymous and global limits, concurrent OCR and AI bounds, worker timeouts and cancellation.
  - **Verify** · Confirm the intended quota scope, fair access for separate visitors, bounded resource use, clear 429 feedback, Retry-After handling and successful recovery.

- [ ] **2.7 · Hosted performance and capacity (P0)** · Repeat the [measurement matrix](#measurement-and-acceptance) on authorized isolated staging within provider and cost limits. Include host cold starts, repeat transfers, optional model latency and real cellular Android and iOS checks. Keep load testing off the public service.
  - **Verify** · Record supported concurrency, timings, error counts, memory, costs, recovery and target misses. Distinguish real devices from emulation and capacity rejections from unexpected failures.

- [ ] **2.8 · Monitoring and incident rehearsal (P0)** · Verify health, timing, capacity, cost and error alerts reach the operator. Rehearse the [incident procedure](../../deploy/INCIDENT-RESPONSE.md) with fictional data and test channels.
  - **Verify** · Confirm alert delivery, escalation, containment and shutdown steps without recording private content or sending real incident notifications.

- [ ] **2.9 · Recovery and rollback (P0)** · On restricted staging, rehearse restart, worker cleanup, rollback to a retained known-good image and restoration of the intended release. Repeat health, consent, isolation and PDF smoke tests after each change.
  - **Verify** · Record before and after image IDs, recovery times, smoke results and restored release SHA. Recheck affected controls after any fix.

- [ ] Recheck [Results editing and Resume](../reports/2026-12-30-results-resume.md) on the host. Include delayed AI, the spacing around progress, empty suggestions, drafts, undo, appearance settings, native print and all export formats. Confirm that edits never route to the fictional Gemini service.

### Oracle recovery drill

Part of 2.9. Use the [Task 1 recovery instructions](TASK-1-plan.md#oracle-recovery-at-zero-cost) on approved restricted staging with fictional data and the laptop off. Agree a maintenance window and recovery target first. Never terminate the working VM to simulate reclamation. Do not release scarce capacity just to test whether it can be reacquired.

- [ ] **Detect.** Simulate a brief service outage and verify external failure and recovery notifications reach the operator. Confirm the monitor exposes no documents, credentials or internal diagnostics.
- [ ] **Restart.** Reboot during the approved window. Verify Docker starts automatically, required containers become healthy, model and catalogue mounts survive and intentionally stopped services stay off. Walk through the stopped-VM branch separately. Record whether an actual stop/start was safe and tested.
- [ ] **Restore.** Verify the backup date and integrity. Restore a disposable copy within free quotas. Test both a restored system and a fresh scripted rebuild without the original VM's files. Run the script twice and check for duplicate resources or lost settings. If spare capacity is unavailable, rehearse locally and leave the hosted check pending.
- [ ] **Reconnect.** Use a protected test hostname under the same DNS arrangement to rehearse an address change, HTTPS validation and rollback. Confirm the original entry URL remains usable, the old address cannot receive user data and no private service is exposed.
- [ ] **Verify function.** After each recovery check the release and model hashes, unauthorized denial, fresh consent, session isolation, fictional analysis, OCR, AI routing and fallback, editing, PDF and Word download and clear. Verify no previous session or document was restored.
- [ ] **Exercise the no-capacity branch.** Simulate allocation denial. Verify the operator receives the alert, preserves backups, removes unsafe DNS mappings, follows the retry schedule and avoids paid resources. Verify any maintenance page accepts no data. Keep outage time open until the application works again.
- [ ] **Close the drill.** Record outage start, detection, alert receipt, operator response, capacity wait, service readiness and successful external export. Report total downtime and hands-on time separately against the agreed target. Restore the intended release and remove only identified drill resources. Recheck quotas, retained backups and actual billing after usage posts. Require ₹0 without credits.

**Pass when** the tested paths restore the approved service within the agreed target and the billing and privacy checks pass. Report simulations and untested paths separately. Free capacity is outside operator control, so measured recovery times cannot guarantee future uptime.

### Usage dashboard checks

- [ ] Verify the [counter contract](TASK-1-plan.md#private-usage-dashboard) on isolated staging. Start at zero, complete one main analysis and one guest PDF analysis, and expect two. Repeat an analysis and expect three. Confirm rejected requests, nested AI operations, page refreshes, health probes and admin reads add zero. Test concurrent successes against a known count.
- [ ] Confirm India-time midnight rollover, seven-day expiry, restart persistence and removal of rehearsal totals before launch. Simulate storage failure and replacement with no counters. Analysis must still succeed and the dashboard must distinguish missing data from zero.
- [ ] Verify unauthenticated, ordinary guest and expired operator access cannot retrieve the page, totals or internal metrics. Test the authorized view, logout and cache behavior. Inspect storage schema, browser requests, logs, telemetry and backups with fictional markers. Only day and count may persist in analytics. Fail on identifiers, raw events, personal content or external analytics calls.
- [ ] Check actual storage and billing after usage posts. Require ₹0 without credits. Record sanitized counts, access results, privacy checks and retests.

### Hosted Qwen benchmark

- [ ] After restricted deployment, verify the [Always Free configuration](TASK-1-plan.md#always-free-ai-configuration) against the running VM. Record region, architecture, actual CPU and RAM, image, Qwen digest and settings. Confirm ₹0 usage before promotional discounts, no OCI inference calls and no laptop dependency.
- [ ] Use the same short and long fictional pairs as Task 1. With Gemini disabled, verify Qwen actually handles both review and rewrite. Exercise the unchanged sample fallback and the private route using fictional edits. Exclude rule-only responses from successful inference counts.
- [ ] For each pair run one confirmed cold model load and at least three warm repetitions. Test review and rewrite separately, then the normal combined workflow and two simultaneous sessions. Respect quotas and stop on resource pressure. Record sample counts, median and worst latency, queue time, peak RAM and CPU, errors, timeouts and recovery. Measure overlapping operations by wall clock.
- [ ] Check three review perspectives, factual preservation, cancellation, editing and export while waiting. Compare with [local CPU timings](../reports/2026-12-30-automatic-ai.md) and the agreed waiting times. Restore the approved profile and test Gemini routing and both-provider failure.
- [ ] Record results in a dated report. Keep the free configuration if it meets the targets. Otherwise identify the bottleneck, tune within free limits and retest. Escalate unresolved misses to the owner without activating credits, changing providers or resizing the VM.

## Measurement and acceptance

| Metric | Project target |
| --- | --- |
| Slow mobile headline and first successful sample interaction | Median ≤ 1.5 s and ≤ 2.5 s respectively |
| Loaded tabs | Median under 100 ms and routine transitions ≤ 200 ms |
| Repeat static transfer | At least 80% reduction |
| Baseline text analysis and reviewed PDF generation | p95 ≤ 2 s and ≤ 3 s respectively at supported load |
| LCP, INP and CLS | Field p75 ≤ 2.5 s, ≤ 200 ms and ≤ 0.1 when sufficient measurements exist |
| Session leakage and lost drafts | Zero observed cases |

Use 1, 5, 10, 25 and 50 concurrent users in ascending order. Exercise text analysis first, then mixed editing, OCR, export and bounded optional AI. Warm each level for one minute and measure for five. Stop escalation on resource exhaustion, failed health checks, isolation failures or budget limits. Verify recovery before resuming. Report intentional capacity rejections separately from unexpected errors. Publish the highest sustained level meeting the targets without capacity rejections or unexpected failures.

Record local device and simulated runs separately. Use the same matrix to measure actual host cold starts, cellular tests and field observations.

## Exit

- [ ] Resolve failures, retest the restored candidate and document supported capacity. Move to [Task 3](TASK-3-plan.md) only when hosted checks pass. Keep access restricted until publication is approved.
