# TASK-10 · Post-deployment verification

**Planned** · Start once the release candidate is deployed to an approved, access-restricted environment. This task does not authorize deployment, publication or submission.

This is the single checklist for checks that require a real host. It consolidates the deployed portions of [Task 3](TASK-3-plan.md), [Task 4](TASK-4-plan.md), [Task 6](TASK-6-plan.md), [Task 9](TASK-9-plan.md), UX-07 and CL-15. Keep local tests, operator decisions, permissions, configuration and safeguards in their original tasks. Local Docker evidence is a baseline only.

## Before sharing the link

Use fictional fixtures and a protected URL. Record the commit, image identifiers, enabled services, host, regions and date. Verify the target matches the approved configuration before sending even test documents. Keep access restricted while any required check fails or lacks evidence.

- [ ] **T10-01 · Host and access boundaries (P0)** · Compare running services, regions, subprocessors, support access, secrets and network settings with the Task 3 inventory. Check deployed HTTPS, redirects, policy pages, operator contact, public route allowlist and private API and model boundaries.
  - **Verify** · Confirm the intended build from a second network, valid TLS, restricted staging access, correct public routes and denial of private routes.

- [ ] **T10-02 · Consent and AI routing (P0)** · Check cancel, missing permission, expiry, renewal, withdrawal, separate AI confirmations and stale permissions after restart. Inspect actual recipients for uploads, search, review and rewriting. Test baseline without a key. Keep unapproved providers disabled.
  - **Verify** · Confirm no premature transmission, body-only searches, no real document route to Gemini, correct denial and recovery, and working consent withdrawal.

- [ ] **T10-03 · Data handling on the host (P0)** · Trace fictional markers across browser storage, CDN, proxy, app, PDF workers, model service, logs, telemetry, crash reports and caches. Check temporary files, swap, backups, retention and deletion against approved policy. Test success, cancellation, failure and timeout.
  - **Verify** · Document evidence at every layer. Flag inaccessible layers as unverified. Confirm no sensitive payloads or credentials in logs or shared caches and cleanup within the agreed limits.

- [ ] **T10-04 · End-to-end regression (P0)** · Repeat the [Task 4 suite](TASK-4-plan.md) over HTTPS on main and guest routes with desktop and mobile. Cover text, scans, encrypted and corrupt PDFs, interrupted replacement, editing, undo, two sessions, delayed responses, clear, back and reload.
  - **Verify** · No cross-session results, resurrected data or lost reviewed revisions. Confirm OCR, rejection of hosted PDF passwords and recovery from upload or AI failure.

- [ ] **T10-05 · Feature and export parity (P0)** · Replay Task 5 evidence cases, Task 7 enabled job and career tools, Task 8 styles and Task 9 Results actions through the deployed app. Check permitted live feeds, unavailable integrations and no-key fallback. Exercise approved AI paths only.
  - **Verify** · Compare counts, quotes and actions with the pinned fixtures. Confirm graph notes only accompany results and all four downloaded PDFs match their previews and approved text.

- [ ] **T10-06 · Shared quotas and isolation (P0)** · Repeat the [shared proxy observation](../reports/2026-12-27-workspace-reliability.md) using independent sessions on the actual ingress. Check anonymous and global limits, concurrent OCR and AI bounds, worker timeouts and cancellation.
  - **Verify** · Confirm the intended quota scope, fair access for separate visitors, bounded resource use, clear 429 feedback, Retry-After handling and successful recovery.

- [ ] **T10-07 · Hosted performance and capacity (P0)** · Repeat the [Task 6 measurement matrix](TASK-6-plan.md#measurement-and-acceptance) on authorized isolated staging within provider and cost limits. Include host cold starts, repeat transfers, optional model latency and real cellular Android and iOS checks. Keep load testing off the public service.
  - **Verify** · Record supported concurrency, timings, error counts, memory, costs, recovery and target misses. Distinguish real devices from emulation and capacity rejections from unexpected failures.

- [ ] **T10-08 · Monitoring and incident rehearsal (P0)** · Verify health, timing, capacity, cost and error alerts reach the operator. Rehearse the [incident procedure](../../deploy/INCIDENT-RESPONSE.md) with fictional data and test channels.
  - **Verify** · Confirm alert delivery, escalation, containment and shutdown steps without recording private content or sending real incident notifications.

- [ ] **T10-09 · Recovery and rollback (P0)** · On restricted staging, rehearse restart, worker cleanup, rollback to a retained known-good image and restoration of the intended release. Repeat health, consent, isolation and PDF smoke tests after each change.
  - **Verify** · Record before and after image IDs, recovery times, smoke results and restored release SHA. Recheck affected controls after any fix.

- [ ] **T10-10 · External competition walkthrough (P0)** · From a second network run the [90-second demonstration](TASK-7-plan.md#timed-rehearsal) on the restored candidate. Check reviewer access, entry links and screenshots against that revision.
  - **Verify** · Record elapsed time, successful PDF download, session reset, remaining blockers and operator decision. Require Task 3 clearance and separate approval before opening access.

## After approved public access

- [ ] **T10-11 · Public smoke and observation (P0)** · Once separately authorized and live, use a signed-out browser and another network to check the published URL, intended access, policies, sample, download and clear. Monitor health, errors, quotas and spend. Use the incident procedure for regressions.
  - **Verify** · Record actual live status and retests before distributing the link. Track field p75 metrics separately when sufficient approved observations exist. Leave missing field data pending.

## Handoff

Use a dated [report](../reports/README.md) with one result per check, environment, revision, expected and observed outcomes, failures, owner and retest. Record disabled optional features with their reason. Keep credentials, user documents, raw logs and restricted URLs out of Git. Update the [register](tasks.md) and [handoff](active/TASK.md). Track protected deployment, public availability and competition submission separately.
