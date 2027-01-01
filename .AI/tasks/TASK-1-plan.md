# Task 1 · Before deployment

**Active · Partial.** Prepare one reproducible release candidate and start it on the approved Ubuntu laptop behind restricted access. Hosted verification begins after initial health and access checks. On the approved runnable path, hand off after clean installation and the fictional PDF smoke instead. See the [release audit](../reports/2027-01-01-release-audit.md) and [runnable contingency](plan.md#if-the-live-link-is-at-risk).

**Next action.** Deploy Gemini first for approved masked review and rewrite. Use the [passing Ubuntu Qwen profile](../reports/2027-01-01-ubuntu-final-retest.md) as fallback. Require both Gemini results from the [restricted probe](../../deploy/CLOUDFLARE.md) before connecting. Keep live job feeds off and obtain approval before opening access.

**Initial Ubuntu setup.** [Host evidence](../reports/2027-01-01-ubuntu-local.md) records installed tools, successful private base smoke and OCR, and a healthy Qwen startup whose first review was interrupted after more than four minutes. The subsequent [final retest](../reports/2027-01-01-ubuntu-final-retest.md) passed and left Qwen running on loopback. Docker management requires the host terminal because the Codex sandbox cannot access the socket.

**First actions.** Confirm the entry deadline and review window. In parallel, check the name and licences, establish whether a ₹0 host is viable and recruit first-time testers. Continue local checks while owner decisions are pending. Use fictional documents throughout rehearsal.

| Responsible party | Deliverables |
| --- | --- |
| Owner | Invitation and submission requirements, rights and name decisions, monitored contact, account, approval for a specific restricted deployment |
| Engineering | Component and data inventories, hosting comparison, fixes, reproducible build, regression evidence, deployment and recovery instructions |
| Reviewers and testers | Resolve questions requiring professional advice, run accessibility and first-time user checks, record outcomes |

Track each step in the [Task 1 evidence record](../reports/task-1-readiness.md). Earlier reports are useful baselines. Mark a check complete only when its evidence covers this candidate. Reopen affected checks after a change to code, provider, configuration or terms.

## 1.1 · Confirm competition requirements

**Partial.** See the [dated rules and provenance check](../reports/task-1-readiness.md#competition-check). Prioritize resolving eligibility and the exact deadline.

- [ ] Compare the [official challenge](https://www.geeksforgeeks.org/build-with-codex), invitation, organizer messages and latest entry form. Record source, date checked, exact closing date and time zone, judging window, eligibility, originality, collaboration, Codex evidence and submission fields. Resolve conflicting dates directly with the organizer.
- [ ] Confirm whether judges need a public repository, a live URL, both or other evidence. Record expected link lifetime and whether sign-in is allowed. Keep the rehearsal private even if the final entry must be public.
- [ ] Document dated commits and examples of Codex work. Check employer rights and exclude confidential code, customer data and credentials. Use sanitized examples to substantiate claims.
- [ ] Write the intended judge journey from a fresh session through the fictional example, Results, edits, Resume and download. Define which features must work without an account, API key or GPU.

**Pass when** the owner can demonstrate eligibility and identify the submission requirements, review duration and intended demo scope. Flag any timing conflict before allocating resources.

## 1.2 · Resolve branding and licences

- [ ] Search CareerLens, Career Lens, similar spellings and logos through [IP India](https://tmrsearch.ipindia.gov.in/tmrpublicsearch/). Include relevant software, hosted services and employment categories. Record date, names searched, owners, status and overlapping services. Compare [careerlens.in](https://careerlens.in/) and [careerlens.co.in](https://careerlens.co.in/), both unrelated to this project. Domain use alone does not decide trademark availability.
- [ ] Resolve uncertainty with appropriate advice and record the owner's retain or rename decision. If changing the name, check the replacement before updating logos, page titles, metadata, policies, exports, file properties, README, tests and screenshots. Preserve existing storage identifiers until any migration has been verified.
- [ ] Start with the [local inventory](../reports/2026-12-30-task10.md) and [credits page](../../app/credits/page.tsx). Refresh package metadata using the inventory command in [STAGING.md](../../deploy/STAGING.md). Investigate missing licences, including the earlier setuptools metadata gap. Include lockfiles, transitive packages, container base images, native libraries, fonts, icons, PDF.js, OCR engines and language data.
- [ ] Review model weights and tokenizers separately from code. Cover Qwen, Gemma, MiniLM, BERT, T5, graph checkpoints, training examples, ESCO, salary data, job feeds, demo documents and media. Distinguish repository distribution, browser bundles, server use, published images and downloaded documents.
- [ ] For each item record version or digest, authoritative licence text and URL, source, date checked, rights for hosting, copying, modification, caching, redistribution and AI use, plus attribution and source obligations. Record how each obligation is met. Resolve unknown rights before shipping that item.
- [ ] Choose a licence for original code separately. Include applicable licences and required notices in `THIRD_PARTY_NOTICES.md`, packaged outputs and the credits page. Verify the rendered credits against what the build actually ships.

**Pass when** the naming decision and component register are recorded, notices are present and all enabled or distributed resources have a documented permission basis. Escalate required feature losses to the owner.

## 1.3 · Confirm the operator and data boundaries

- [ ] Approve the public operator name and monitored mailbox. Configure `PRIVACY_CONTACT_NAME` and `PRIVACY_CONTACT_EMAIL` for the guest frontend. Do not assume the Git author address is approved. Test receipt and reply with an authorized test message. Rehearse access, correction, withdrawal, deletion, complaints and incident handling without requesting a résumé.
- [ ] Update the [data inventory](../reports/2026-12-27-launch-review.md) for text, PDFs, OCR, job searches, consent receipts, reviews, edits, analytics, exports and logs. Trace recipients, purpose, jurisdiction, retention and cleanup across browser, API, temporary files, models, hosting, backup, support and crash reporting. List what must be verified on the real host.
- [ ] Review the actual operator, purpose, ages, international access and possible forwarded links. Check applicable Indian privacy, incident reporting and accessibility requirements, including IT Act, SPDI, DPDP and CERT-In questions, against official sources at review time. Record applicability, commencement, exceptions and unresolved issues. Refer uncertain scope to qualified counsel.
- [ ] Check [Gemini terms](https://ai.google.dev/gemini-api/terms) and host agreements for audience, age, eligible regions, free-tier restrictions, data reuse, support access and subprocessors. Keep unapproved providers disabled. Keep personal, confidential and sensitive data out of unpaid Gemini. Verify both previews, explicit opt-in and private fallback before enabling the [masked route](../../deploy/GUEST-APP.md#masked-document-review).
- [ ] Align the dated privacy, terms, AI transparency, contact and security information with observed behavior. Verify notices before upload, document permission, separate confirmation covering review and rewriting, evidence-only use, renewal, withdrawal and fallback. Record the permission version and expiry behavior. Limit claims to what the evidence supports.

**Pass when** the operator approves the disclosures, the contact works, recipients and rules are documented, and open legal or data risks affecting the proposed use have been resolved.

## 1.4 · Confirm feature parity and a viable host

### Ubuntu preflight

Owner reports an ASUS AMD A12 laptop running Ubuntu, 8 GB installed, approximately 6 GB available, 512 GB SSD, no upgrade and 24/7 availability. Confirm actual headroom after a normal boot. From the repository root on Ubuntu, run the read-only checks in the [laptop launcher](../../deploy/LAPTOP.md).

```bash
bash deploy/laptop.sh preflight
```

Record only sanitized totals and versions. The launcher can report missing Docker. Installation comes after this check.

- [ ] If Docker is absent, record it. Prepare a supported, patched Ubuntu release and Docker Engine with Compose v2 supporting the overlays. Verify architecture, CPU inference support, disk and thermal health, ventilation, safe power and battery condition, stable upstream Internet and adequate build space. Check idle, load, lid and power recovery behavior with the owner. Keep management private and isolate the service from personal files and home devices.
- [ ] Follow [the Ubuntu runbook](../../deploy/LAPTOP.md) after preflight and approval. Run `bash deploy/laptop.sh config base`, then `bash deploy/laptop.sh start base`. Test the fictional PDF path, stop base and benchmark Qwen separately. Stop on build pressure and prepare matching pinned images on the development machine if needed.
- [ ] Acquire and verify the ESCO catalogue, prepopulate a dedicated Qwen volume readable by UID 10001, check model ID and manifest, use a separate private settings file outside Git. The Windows volume name alone cannot transfer its contents. Test with no external key first. Adapt the [hybrid overlay order](../../deploy/GUEST-APP.md#masked-document-review) to Linux and save the exact shell commands, package versions, mounts and rollback steps in the release runbook.

- [ ] Compare the [guest build](../../deploy/GUEST-APP.md), private build and [public route rules](../../integrations/request_guard.py). Record each feature's expected behavior, service, model or data dependency, permissions, actual guest behavior and test. Cover extraction, OCR, protected PDFs, MiniLM evidence, BERT, GAT, T5, graphs, career and salary, feeds, AI editing and all exports.
- [ ] Resolve guest gaps through tested, approved equivalents. Preserve the hosted password restrictions and keep training, admin, metrics and model routes private. Hidden controls and simulated outputs do not prove parity. Record unresolved gaps as blockers or obtain an explicit owner decision before changing scope.
- [ ] Size the web server, API, OCR worker, inference, catalogue, cache, storage and image builds together. Compare with [feasibility results](../reports/2026-12-28-cloud-feasibility.md). Record risks including the emulated Arm scan timeout and concurrent OCR rejection. Measure Ubuntu first. Reserve Arm acceptance for migration.
- [ ] Target zero additional service fees. Check DNS registration and renewal, Cloudflare access limits, model terms, backups, monitoring, traffic and power costs separately. Keep paid upgrades and trial credits out. Oracle Mumbai is [deferred](plan.md#oracle-migration-later).
- [ ] Produce a judge-facing capability matrix. Start with sample, evidence, checked edits, reviewed PDF, clear and no-key operation. Label optional AI and research features by actual profile. Capture clean startup instructions and a runnable release alongside staging.

### Hostname and access

- [ ] After the naming decision check `careerlens.qzz.io` then `careerlens.dpdns.org` in [DigitalPlat](https://domain.digitalplat.org/). Record slot eligibility, renewal fee, expiry, notice period and account recovery privately. Obtain approval before registration. Reject any required payment. Verify the full hostname can be added as a Free zone, delegate its exact assigned nameservers and wait for Active status and a valid certificate. Verify renewal reminders. Never promise permanence.
- [ ] Use a [named Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/get-started/) in the same account. No router port forwarding. Protect the hostname with [Access](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/) **before** publishing any route. Allow named testers only, validate Access tokens at the connector or origin, deny unmatched routes. Confirm eligibility, free limits, data processing, logs and retention. No temporary public development tunnel.
- [ ] Implement and test a dedicated origin configuration in 1.8. If zone activation, privacy review or the ₹0 renewal condition fails, use the [fallback decision](plan.md#if-the-live-link-is-at-risk).

### Private usage dashboard

Planned separately from core hosting. Preserve this scope, but do not delay the competition entry for analytics. If absent, record it as pending and omit counter claims.

- [ ] Answer one question for the operator. Show completed analyses today and over the last seven calendar days including today, with daily totals in India time. Label these as operations. Repeat submissions, samples and automated submissions can count. Never claim unique users or identify judges.
- [ ] Increment once server-side after a successful top-level analysis on either workspace, including PDF flows. Exclude failed or rejected analyses, internal model calls, edits, exports, page loads, health probes and dashboard views. Keep rehearsals separate from live totals. Check the existing [process metrics](../../integrations/operations.py) for overlap. They reset on restart and count requests including errors.
- [ ] Store only calendar day and integer count on existing free storage. Use atomic increments, survive ordinary restarts and expire older days after seven days including backups or exclude counters from backups. Show unavailable or partial coverage after data loss. Never block analysis on a counter failure.
- [ ] Keep analytics free of personal data. No event rows, precise activity timestamps, IPs, identifiers, hashes, cookies, fingerprinting, URLs, referrers, device details, documents or model content. No analytics SDK, third-party calls or analytics access logs. Describe the counter and retention in the notice. Audit infrastructure logging separately under 1.3.
- [ ] Restrict the dashboard and its data endpoint to the authenticated operator through private management access. Enforce access server-side and disable caching. Keep both off the public gateway and keep /internal/metrics private. Use the laptop with no paid database, monitoring subscription or trial dependency. Verify locally before [hosted checks](TASK-2-plan.md#usage-dashboard-checks).

### Laptop AI configuration

- [ ] Test the [Ubuntu override](../../deploy/compose.laptop-qwen.yml) on hardware. Start with one API worker, one model and one inference slot. Trial Ollama at 3 GiB and reduce idle retention if needed. This is a test setting, not a measured requirement. Validate merged caps, CPU and swap policy. Measure `docker stats --no-stream`, `free -h`, `vmstat 1` and container OOM/restart counters during cold start, long generation and concurrent scan/export. Target at least 1 GiB MemAvailable under sustained test, no OOM, sustained swap churn or thermal shutdown. If the target fails, tune and retest, preserve evidence-only use and document any feature decision.
- [ ] Start with external AI disabled. Check [provider restrictions and the masking failure](../reports/2027-01-01-release-audit.md). Do not copy the development eligibility flags to the host. Resolve the permitted audience and data separately for fixed and masked requests. Keep unapproved paths off and verify server denial.
- [ ] Verify the fictional sample separately from the optional masked Gemini route. Prepare Qwen 3 1.7B for private documents and fallback on both paths. Keep baseline evidence, editing and export usable without either provider.
- [ ] Record the Qwen model digest, runtime settings, CPU and memory limits, request deadlines and acceptable end-to-end waiting times for review and rewriting. Prepare short and long fictional pairs for the [hosted Qwen benchmark](TASK-2-plan.md#hosted-qwen-benchmark). Local runs are rehearsal only.

**Pass when** the chosen profile fits measured headroom and the access plan fits the budget. Verify the real host and charges in Task 2.

## 1.5 · Freeze and test the release candidate

### Pinned regression and hosting decision

- [ ] Include the new hybrid module and tests explicitly. Verify the staged diff and tracked files before selecting the SHA. Resolve known release blockers first. In a separate clean checkout of the agreed `codex/testing` revision, record the full commit, Node, Python and Docker versions, lockfile hashes, build arguments without secrets, enabled profiles, target architecture, model and catalogue revisions. Retain the last working image IDs. A dirty checkout or moving branch cannot identify the tested candidate.
- [ ] Check the proposed public history, build context, image layers, client bundle and generated files for credentials, private documents and confidential material. Record redacted outcomes. Revoke exposed credentials before continuing. Review dependency and image advisories, document fixes and rerun affected checks.
- [ ] Run these commands individually from the root in PowerShell with Node 22+ and the [project prerequisites](../../README.md). Stop on any failing exit code. Record versions, counts, skips and reasons. Check the working tree again after the build.

~~~powershell
git status -sb
git rev-parse HEAD
npm ci
python -m venv .venv
$py = '.\.venv\Scripts\python.exe'
& $py -m pip install -r requirements/dev.txt
& $py -X utf8 -m unittest discover -s tests
node --experimental-strip-types --test tests/*.test.mjs
npm run lint
.\node_modules\.bin\tsc.cmd --noEmit --incremental false
npm run build
git diff --check
git status -sb
~~~

- [ ] Rebuild the [loopback judge profile](../../deploy/GUEST-APP.md#automatic-review-on-loopback) from this checkout. Verify required ESCO files, model volume and Chrome first. Playwright is a separate test prerequisite. After npm ci, check with `node -p "require('playwright/package.json').version"`. If absent, install a reviewed, pinned Playwright version in the isolated test environment with `npm install --no-save --package-lock=false playwright@<version>` after replacing the placeholder. Record the version and keep test dependencies out of release images. Start with the dedicated empty credential file. Confirm service health and expected routes. Use the following local checks, allowing quota windows to reset between runs. If a script is out of date, reconcile it with the current workflow and repeat. Never bypass its loopback restriction.

~~~powershell
$base = 'http://127.0.0.1:3010'
& $py scripts/guest_smoke.py --url $base
node scripts/browser-task7.cjs $base
node scripts/browser-task8.cjs $base main guest --hosted
node scripts/browser-task8.cjs $base main guest --hosted --exports-only
node scripts/browser-task9.cjs $base
node scripts/browser-edit-visibility.cjs
~~~

- [ ] Repeat the [reliability scenarios](../reports/2026-12-27-workspace-reliability.md) in both workspaces. Include text, digital, scanned and mixed PDFs, protected and corrupt files, unrelated documents, replacement during extraction, slow 4G, interruption, cancellation, retry, two isolated sessions, back, reload and clear. Check correct explanations, no stale results and no cross-session content.
- [ ] Verify [Results and Resume](../reports/2026-12-30-results-resume.md) including graphs, career and job lookup, delayed status spacing, empty suggestions, rejected claims, safe edits, pending drafts, undo and template settings. Check PDF, Word and text content against accepted edits across all four designs. Inspect pagination and open the native print preview separately. Intercepted print calls only establish browser handoff.

**Pass when** the same identified build satisfies the feature checklist, tests and manual checks. Fix failures, pin the replacement and rerun affected suites before approval.

## 1.6 · Prove consent, AI routing and fallback

- [ ] Repeat the [local regression](../../tests/test_hybrid_ai.py) for the [colleague name miss](../reports/2027-01-01-release-audit.md#reproduced-masking-miss). Require masking or local-only behavior. Test repeated names, referees, job contacts, split OCR, ambiguous text and changed approvals. Inspect the serialized outbound body with intercepted transport for both operations. Verify no raw replacement map, identifiers or source documents in errors or logs.
- [ ] Use [browser-hybrid.cjs](../../scripts/browser-hybrid.cjs) on the approved hybrid profile. Keep the older browser-auto-ai script for private-only and fixture flows. Check no pre-approval request, both visible previews, explicit choice, actual provider per response, recovered evidence, no unresolved tokens, signed accepted rewrite and exported content. Run on both workspaces. Test Gemini success, adapter outage with real Qwen, local-only, both offline and invalid output. Restore services. Distinguish empty eligible edits from failed generation.
- [ ] Check consent revision and cache invalidation against the new recipient and notice. Confirm a prior generic grant cannot authorize masked uploads. Ensure the button, fallback message and provider labels match each profile.

Use [local live results](../reports/2027-01-01-hybrid-ai.md) and [prior routing evidence](../reports/2026-12-30-automatic-ai.md) to design tests. Record provider and outcome separately for review and rewriting. Label live, intercepted and simulated calls. A successful fallback cannot establish that Gemini handled both operations.

| Check | Required outcome |
| --- | --- |
| Decline AI or disable both providers | Baseline evidence, rule-based suggestions, editing and export work without a key or GPU. No unconfirmed AI request. |
| Confirm the unchanged SQL fixture with an approved Gemini configuration | Only the operation reaches the demo endpoint. The server supplies its own fictional text. Check both providers returned and the resulting wording. |
| Missing key, quota, invalid response, timeout or interruption | Eligible requests fall back to Qwen while evidence remains usable. If Qwen also fails, show a recoverable status. No duplicate edits or endless loading. |
| Uploaded, pasted, OCR-derived, changed or masked content | Use fictional stand-ins. Check both operations. Require zero external document traffic by default, on uncertainty, local choice or stale approval. For opt-in, inspect both masked payloads, local restoration and per-operation fallback. |
| Missing, expired, withdrawn or stale permissions | Server rejects unauthorized work. Renew explicitly. Clear, replace or cancel during inference and verify a late response cannot overwrite another result. |

- [ ] With no Gemini key and Qwen ready on the isolated judge stack, run the following. Restore the original environment after the test. Repeat the sample without the provider assertion only when the external profile is approved. Check the actual provider on each response and test both workspaces.

~~~powershell
node scripts/browser-auto-ai.cjs --guest --edited
$env:EXPECT_PROVIDER = 'qwen'
try { node scripts/browser-auto-ai.cjs } finally { Remove-Item Env:EXPECT_PROVIDER }
~~~

- [ ] Compare short and long fictional pairs on the intended CPU budget, cold and warm. Check all three review perspectives, exact evidence, negation, missing qualifications, ownership, dates and metrics. Record deadlines, error counts and unsafe proposals. Confirm explicit acceptance is required and unsupported changes stay blocked.

### Independent validation

- [ ] Document claims permitted by the [fictional review](../reports/2026-12-28-ai-review.md). Omit generalized accuracy, hiring probability and comparative superiority claims without independent support. This narrower claim scope allows the fictional rehearsal to proceed.
- [ ] **Only if broader claims are proposed**, follow the [independent evaluation protocol](../reports/2026-12-20-cpu-challenge.md#independent-evaluation-protocol). Obtain permitted de-identified examples, exclude demos and overlapping people/jobs, freeze the rubric and thresholds, use two independent reviewers and adjudicate disagreements. Aim for at least 50 pairs, 100 unsafe and 100 useful edits. Compare keyword, baseline and candidate matching by occupation, quote grounding, missed requirements, false positives, blocked useful edits and uncertain cases. Compare career retrieval against skill overlap and record abstentions. Target zero critical unsafe approvals. Report denominators, failures and limitations.

**Pass when** the routing matrix has evidence, unsafe edits and privacy failures are resolved, and claims match the evaluation actually performed.

## 1.7 · Check usability and accessibility

- [ ] Run the [first-time study](../reports/task9-study.md) with 5–10 consenting new users on the local candidate or authorized restricted build using fictional data. Record anonymous results, all starts, assistance, abandonment and errors. Target ≥80% unaided completion including explaining the blocked claim, correcting it and downloading the reviewed PDF. Report understanding within 10 seconds and identifying a priority within 20 seconds separately.
- [ ] Follow the [device journey](../reports/2026-12-29-task7.md) at 320, 390, 768, 1024 and 1440 CSS pixels and up to 200% zoom. Inspect menus, dialogs, forms, graphs, editor, templates, compare view and exports. Test physical phone touch separately from emulation.
- [ ] Complete the journey using only a keyboard and again with a screen reader. Check focus order and restoration, readable labels, consent, status and error announcements, undo, contrast, reduced motion and overflow. Record OS, browser, assistive technology, observed issues and retests.

**Study passes when** participants meet the agreed target and critical barriers are fixed and retested. Script timings cannot replace observations. Recruit now. Carry unfinished participant and physical-device checks to Task 2. Fix blocking access issues before deployment.

## 1.8 · Rehearse restricted access and recovery

- [ ] Follow [restricted staging](../../deploy/STAGING.md) in a separate Compose project. Prepare the disposable client certificates, rebuild, wait for health and inspect listeners. Run the base checks below in the runbook shell. Repeat with `--ai` for the CPU profile and `--ai --gemini --project <project-name>` on preflight for the approved combined profile. Match project names and clear port conflicts before switching stacks.

~~~powershell
& $python scripts/staging_preflight.py
& $python scripts/staging_smoke.py
& $python scripts/staging_smoke.py --sessions
& $python scripts/privacy_audit.py --staging
& $python scripts/staging_inventory.py > tmp/staging-inventory.json
~~~

- [ ] Check denial without credentials, authorized health, session separation, receipt expiry and revocation. Exercise bounded upload, OCR and inference queues, rate limits, timeout, retry and recovery. Confirm a throttled user can still withdraw permission. Five interleaved grants do not measure sustained concurrency.
- [ ] Trace fictional markers after success, cancellation, failure and clear. Inspect browser storage, shared caches, proxy and service logs, temporary files and model output. Record exactly which locations were inspected. Keep raw inventory and logs private. Compare with [local rehearsal limits](../reports/2026-12-30-task10.md).
- [ ] Rehearse the runbook's image rollback and restoration without deleting the model volume. Record image IDs, recovery time, invalidated sessions and fresh consent, health and PDF checks. Verify the operator can stop access, disable inference, rotate secrets and follow the [incident procedure](../../deploy/INCIDENT-RESPONSE.md).
- [ ] Prepare a provider-specific runbook **before provisioning**. The existing gateway binds to loopback on 3443. Document how authorized testers reach it, how to revoke access, and how new host identities, TLS renewal, origin rules, firewall, updates and restricted admin access work. Never reuse local test certificates. Keep backend, model, training, metrics and Docker management ports private.
- [ ] Pin architecture-specific image digests, resource limits, worker count, model and catalogue hashes. Define isolated networks, allowed outbound recipients, secret mounts, temporary storage and log retention. Set thresholds and recipients for health, memory, disk, errors, queue saturation and cost alerts. Specify the exact rollback or first-install shutdown procedure and how to check for leftover billable resources.

### Laptop ingress and recovery

[Deployment instructions](../../deploy/CLOUDFLARE.md) · [Isolated checks](../reports/2027-01-01-gateway.md). No published ports. The connector validates Access JWTs and talks to nginx over its container loopback. Verify real authentication externally before acceptance.

- [ ] Keep the local mTLS rehearsal separate. The current gateway on 3443 requires client certificates, and 3010 bypasses the gateway. Create a dedicated restricted overlay with a loopback-only gateway, pinned `cloudflared` container sharing only the gateway network namespace, authenticated Access identity, stripped untrusted headers, correct HTTPS origin and bounded request sizes. Preserve the private route guard, no-store responses and consent withdrawal. Replace fingerprint-based limits with tested per-visitor and global controls. Disable CDN caching for application data. Validate merged network isolation, missing credentials, invalid tokens and direct access denial.
- [ ] Keep connector credentials separate from the provider file. Test startup on boot, network reconnect, healthy dependencies, controlled shutdown, tunnel revocation and a private external health alert. Save pinned images, compose settings, permitted assets and checksums outside the laptop. Store secrets separately. Exclude documents, logs, sessions and temporary files. Rehearse recovery and record elapsed time and operator.
- [ ] Test the slowest individual requests including queue wait. Proposed target under 90 s per synchronous AI response. If unsafe, implement bounded background work with immediate job ID, consent/session ownership on every poll, expiry, cancellation, cleanup on withdrawal and restart, and no sensitive persistence. Retest through the edge. Never silently drop Qwen or block the core PDF flow.

## 1.9 · Approve and start restricted staging

For a runnable-only handoff document the decision, the independent clean installation and PDF result instead of checking the hosting boxes below.

1. [ ] Review the [evidence record](../reports/task-1-readiness.md) for 1.1 through 1.8. Resolve failures or document why a conditional item is outside the approved scope. Record conditional checks separately, including future Oracle work. Missing mandatory evidence keeps Task 1 active unless the [runnable contingency](plan.md#if-the-live-link-is-at-risk) is explicitly selected.
2. [ ] Obtain explicit owner approval for the exact revision, profile, provider, region, resource limits, ₹0 budget, authorized testers, fictional data, expiry date and teardown owner. Record date and scope. Stop if the proposed configuration changes or requires payment.
3. [ ] Only after approval, recheck free availability, start the laptop profile with external access closed, verify billing safeguards, install the pinned images and approved secrets, check service health and grant access only to authorized testers.
4. [ ] Enable the recovery measures from 1.8, verify the first clean backup and record free quota headroom. Before sending a fixture, verify the running revision, hostname, TLS, expected listeners and denial from an unauthenticated session. From an authorized external session, load the app, confirm processing, analyze a fictional pair, inspect Results, export a reviewed PDF and clear the session. Check that no prior result returns.
5. [ ] On failure, close access, stop the affected service, restore the known-good build or stop the tunnel and laptop stack. Check residual charges and resources. Record the failure, owner and retest. Keep Task 1 active until the intended candidate passes.

## Evidence and decision

- [ ] Record the deployment receipt and remaining hosted checks in the [readiness record](../reports/task-1-readiness.md). Keep private URLs and access details out of Git.
- [ ] After the initial restricted checks pass or the approved runnable handoff passes with hosting marked blocked, mark Task 1 complete and [Task 2](TASK-2-plan.md) active in the [register](tasks.md), [handoff](active/TASK.md) and [context index](../context/index.md). Update both task headers and [work history](../context/work-history.md). Include the exact build, evidence and first hosted check.
- [ ] Task 2 verifies native CPU and OCR performance, real host retention, isolation, sustained traffic, alerts, recovery, billing and automatic recovery with the development PC off. Reserve the walkthrough, README, publication and submission for [Task 3](TASK-3-plan.md). Approval for restricted staging does not authorize any public link.

## Deferred migration appendix

### Oracle recovery at zero cost

Deferred to a separately authorized Oracle migration. Skip for laptop deployment. Verify it in the [Task 2 recovery drill](TASK-2-plan.md#oracle-recovery-drill).

- [ ] **Budget the recovery itself.** Recheck [Always Free limits](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) in the home region. Count existing and temporary disks together against 200 GB and count boot and block backups together against five. Reserve room to restore. Check CPU, RAM, IP, egress, image downloads, monitoring, alerts, DNS and TLS costs, including during overlap. Require ₹0 without trial credits, paid upgrades or a second permanent VM. Stop before any operation that cannot fit.
- [ ] **Detect downtime.** Configure a free monitor outside the VM that works with the laptop off. Probe a non-sensitive health signal and alert the operator on failure and recovery. Keep staging protected. Check the Oracle notification mailbox and assign a responder. Monitoring must not generate artificial load to prevent reclamation.
- [ ] **Preserve one URL.** Choose a free, transferable hostname or subdomain that allows updating its destination independently of the VM. Record renewal rules, access recovery, DNS update and rollback steps, cache lifetime and certificate renewal. Avoid relying on a raw IP, a paid domain or a temporary tunnel URL. Remove stale records before an address can be reused.
- [ ] **Recover on boot.** Enable Docker at startup. Verify the existing `unless-stopped` policies in the merged guest and staging configuration. Check volume mounts, secrets and service readiness before admitting traffic. Document how to bring up a missing stack and keep intentionally disabled services off.
- [ ] **Back up the release.** Keep a private recovery copy outside the VM and independent of the laptop. Save the pinned release manifest, Compose configuration, model and catalogue checksums, permitted artifacts or download instructions and saved working revision. Store secrets and account recovery material separately and securely. Back up a clean system volume before risky updates and after approved releases, with bounded rotation. Exclude user documents, logs, temporary files and session state. Verify backup completion before retiring a superseded copy.
- [ ] **Automate clean redeployment.** Prepare a repeatable script and operator instructions for a fresh compatible machine. Check quotas first, install Docker, retrieve the approved revision, verify artifacts, restore protected settings and mounts, apply network restrictions, start Compose and run health checks. Make reruns safe. Require explicit confirmation for traffic switching or resource removal. Test on a disposable local environment without relying on the original VM.

| Observed state | Operator action |
| --- | --- |
| VM running, site down | Check DNS, TLS, gateway and service health. Recover failed services or roll back the release before replacing infrastructure. |
| VM stopped | In Compute → Instances select the existing VM and [start it](https://docs.oracle.com/en-us/iaas/Content/Compute/Tasks/restartinginstance.htm). Preserve its disks. Check the address and automatic service startup. |
| VM terminated | Check for a retained boot volume or [restore a clean backup](https://docs.oracle.com/en-us/iaas/Content/Block/Tasks/create-restore-bv-boot-volume-backup.htm). If neither is usable, rebuild from the independent recovery copy on an eligible free VM. |
| [Free capacity unavailable](https://www.oracle.com/cloud/free/faq/) | Preserve the recovery copy and disks. Alert the owner, record downtime and schedule bounded retries in eligible home-region availability domains. Use a preapproved free maintenance page at the same hostname if available, with uploads disabled. Do not count it as service restoration. |

**Pass when** local recovery works, an operator can follow each branch without paid resources and the cloud-specific checks are ready. Record any unsupported path as a blocker.
