# TASK-10 · Release readiness and deployment verification

**Active · Partial** · [30 December local checks](../reports/2026-12-30-task10.md) and [restricted staging rehearsal](../../deploy/STAGING.md). T9-08 remains pending under T10-00A. Use restricted staging for hosted checks. Publication and submission require separate approval.

This checklist owns all remaining checks from Tasks 1–7, plus the deployed checks from [Task 9](TASK-9-plan.md), UX-07 and CL-15. Local Docker tests are baseline evidence only.

## Zero-cost hosting decision

**Owner constraint · ₹0 hosting bill, preserve all existing features.** Research and [local architecture tests](../reports/2026-12-28-cloud-feasibility.md), 28 and 29 December 2026. The paid Lightsail option in the [Task 6 measurements](../reports/2026-12-28-task6.md) is outside budget. No accounts, paid plans, credits, domains, tunnels or deployments have been authorized. Recheck prices and plan eligibility before use.

**Cloud only.** The owner ruled out self-hosting. The application must work with the laptop powered off. No cloud configuration has passed all three requirements of zero spend, feature parity and independent availability. Exclude personal machines and tunnels to them.

**First cloud candidate** · One Oracle Cloud Always Free A1 VM. Put Next.js, FastAPI, OCR, CPU models and a private inference service on the same cloud machine. A single HTTPS reverse proxy serves the UI and same-origin API. This avoids a second hosting account and a second proxy for document uploads and long AI calls. Amplify remains an optional frontend if a separate data path is approved. No request should go to the owner's laptop.

1. Before creating an account, confirm the chosen [India region](https://docs.oracle.com/en-us/iaas/Content/General/Concepts/regions.htm) and home-region restrictions. Check Mumbai or Hyderabad signup availability, payment verification requirements and actual A1 capacity. Stay on the free account. Use only [Always Free resources](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm), never trial-only items. Cap the instance at 2 OCPUs and 12 GB, with combined boot and block storage under 200 GB across the tenancy. Verify networking, public IP, bandwidth, backups, registry and logs individually in the console. Stop on any charge or uncertain eligibility. Idle instances can be reclaimed. Keep redeployment instructions and model checksums outside the VM.
2. Build images off-host for linux/arm64. Do not bake credentials or private documents into images. Provision approved model files once, verify signatures or digests, mount read-only and run inference offline. Retain one API worker. Test combined peak RSS and swap with the full catalog, models, reverse proxy and OCR. Measure queue wait and p95 for actual review and rewriting. Keep inference serialized. Do not judge the model by HTTP success alone.
3. Keep staging access restricted. Where no domain is available, verify a stable free IP and automated [Let's Encrypt IP certificates](https://letsencrypt.org/2026/01/15/6day-and-ip-general-availability/). They expire in 160 hours. Rehearse renewal, proxy reload, outage alerts and rollback before relying on them. If the IP changes or renewal fails, suspend sharing until verified again.
4. Execute T10-01 through T10-10 with the laptop off. Record zero spend independently of trial credits. Require an owner decision if any model change, hosting limit or privacy rule leaves a feature unavailable. Preserve the original deployment profiles.

**Automatic AI · Implemented locally.** See [routing, safeguards and verification](../reports/2026-12-30-automatic-ai.md). Original SQL fixture only for Gemini after confirmation, Qwen for other inputs and fallback. Never send uploaded, edited or masked personal documents to free Gemini. Public launch still needs provider eligibility, capacity and consent checks.

**Contingencies if CPU inference fails.** First seek an authorized donated GPU host for the same stack if exact model behavior is required. Only consider a new external processor after operator approval, updated consent, privacy and region review, and a separate test with fictional content.

- [Workers AI Free](https://developers.cloudflare.com/workers-ai/platform/pricing/) has a 10,000-neuron daily allowance, then errors on Free. Its [Gemma 4 26B A4B](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/) differs from E4B. At published rates an illustrative 4,000 input and 2,000 output tokens cost about 91 neurons per call, roughly 110 calls per day before retries or other traffic. No guaranteed number of users. Verify the [data terms](https://developers.cloudflare.com/workers-ai/platform/data-usage/), avoid persistent features and test [structured output failures](https://developers.cloudflare.com/workers-ai/features/json-mode/).
- [Groq](https://console.groq.com/docs/rate-limits) offers quota-limited models. Require verified [zero data retention](https://console.groq.com/docs/your-data), model terms and allowed processing locations. No external fallback is configured. Browser-only AI cannot guarantee parity across mobile and desktop because of [device and storage requirements](https://developer.chrome.com/docs/ai/get-started).

### Local decision gates before provisioning

[Local probe results and commands](../reports/2026-12-28-cloud-feasibility.md) · No cloud account available. T10-00 is partial and T10-01 onward remain untested.

- [x] Build production Arm64 frontend, OCR backend and optional ML image. Check guest analysis, editing and PDF export on emulated Arm. Check optional libraries import offline.
- [x] Exercise CPU-only inference through the guest proxy with fictional documents. Gemma 4 E4B timed out on both operations. Qwen3 1.7B with two explicit threads completed the short review and rewrite in 88.51 s and 14.96 s. After an interrupted run, the bundled example took 145.37 s and 16.04 s. Keep the default unchanged.
- [x] Enforce the four-comparison limit in code, validate source quotes, filter contradictory findings and exercise a longer example. No minimum number of supported findings is guaranteed.
- [x] Rehearse client-certificate access, session quotas, private container networks, log-marker checks and backend rollback locally.
- [ ] Establish acceptable qualification coverage and quality on the approved model. Test output bounds, unsupported claims and longer examples. Keep baseline analysis, edits and export usable throughout a slow review. Verify that a failed or interrupted model request can be retried without losing work.
- [ ] Confirm native Arm PDF worker timings. The emulated scanned-page request exceeded 45 seconds. Keep the safety deadline until measured on native hardware. Confirm OCR, all model checkpoints, actual memory under simultaneous load, recovery, retention and output quality.
- [ ] Obtain owner approval before changing model or provider. Verify the same review personas, supported evidence, factual preservation, career suggestions, undo and reviewed exports. Preserve the existing model configuration separately. Disable public access if parity fails.
- [ ] Verify the full flow from outside the cloud network with the laptop off and all costs at zero. Keep a separate stage for any Amplify split. It must repeat upload, same-origin consent, model timeout, routing and billing checks.

### Alternatives evaluated

| Route | Fit for this project |
| --- | --- |
| [AWS Amplify Basic](https://aws.amazon.com/amplify/pricing/) plus a separate API | Basic is $0 and pauses exhausted allowances. Its hosting and managed data backend do not run the existing Docker GPU service. A separate cloud API must also fit the zero budget. Splitting origins adds CORS, proxy limits and another data path. Prefer one origin. |
| [Cloudflare named tunnel](https://developers.cloudflare.com/tunnel/get-started/) to the same laptop | Excluded by the no-self-hosting requirement. Review edge TLS processing, caching, logs and the [proxy timeout](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/). Long model calls may require bounded asynchronous jobs and polling. [Quick tunnels](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/) are for testing only. |
| [ngrok Free](https://ngrok.com/docs/pricing-limits/free-plan-limits) or direct home hosting | Excluded for laptop hosting. ngrok adds a browser warning and traffic quotas. Direct inbound access needs public reachability, DNS, TLS, router and firewall maintenance. Avoid opening home ports. |
| [Oracle Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) | Most promising cloud CPU experiment. Current A1 allowance is 2 Arm OCPUs and 12 GB total, subject to regional availability and idle reclamation. Arm builds passed locally. Gemma timed out on two x86 CPUs. The existing GPU Compose configuration cannot run unchanged. Native Arm speed and combined memory headroom are unverified. |
| [Render](https://render.com/articles/do-render-apps-sleep-or-have-cold-starts), [Railway](https://railway.com/pricing), [Koyeb](https://www.koyeb.com/docs/reference/instances), [Google Compute free VM](https://cloud.google.com/free/docs/free-cloud-features) | Sleep, small memory allowances or region limits. Railway offers 0.5 GB per free service and Koyeb 512 MB. Google lists the free e2-micro in US regions. None supplies the measured inference environment. |
| [Lambda](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html), [Vercel Functions](https://vercel.com/docs/functions/limitations), [Cloud Run GPU](https://cloud.google.com/run/docs/configuring/services/gpu) | Stateless functions require redesign of in-memory consent and quotas. Lambda's synchronous 6 MB payload ceiling leaves no room for encoded maximum uploads. Vercel defaults to 4.5 MB requests with larger bodies in beta. Cloud Run GPU requires billing. |
| [Hugging Face Spaces](https://huggingface.co/docs/hub/spaces-overview), [ZeroGPU](https://huggingface.co/docs/hub/spaces-zerogpu), [Modal](https://modal.com/pricing), [Colab](https://research.google.com/colaboratory/faq.html) | New Docker Spaces require a paid plan. ZeroGPU uses Gradio and daily quotas. Modal Starter includes $30 monthly credits, not unlimited inference. Neither guarantees uninterrupted availability. Colab restricts unrelated web hosting. Moving real documents to another processor also requires approval. |
| [AWS Free account](https://aws.amazon.com/free/) or sponsor credits | Temporary bridge only. Free account duration is at most six months and service eligibility varies. Do not rely on credits, alerts or a payment method as a permanent hard cap. |

## Outstanding work from Tasks 1–7

Track each decision against the release revision in a dated [report](../reports/README.md). Closing earlier plans did not verify these items. Use fictional data for demonstrations and keep private evidence outside Git.

### T10-00A · Validation and challenge entry

- [ ] **Entry eligibility (Task 2).** Check the invitation, organizer terms and submission form for dates, participant eligibility, rules on existing code, collaboration, required proof and public access. Record sources, actual contributors, starting point, Codex work, permission to submit and sanitized diffs. Check the clean checkout and links. Confirm the required review window.
- [ ] **Demo acceptance (Tasks 2 and 7).** Review [template delivery](TASK-8-plan.md) for T7-03 and [Results and rehearsal](TASK-9-plan.md) for T7-01, T7-10 and T7-12. Verify the no-key workflow without a GPU, missing model handling, an unrelated assignment flagged before scoring, and a rejected claim excluded from export. Retain separate timing and first-time user results. Target at least four of five unaided completions with an explanation of the rejection. Confirm the final video and README after T10-10.

#### Independent validation

- [ ] **Conditional research (Tasks 1 and 5, CL-08).** Blocked on permitted data, independent reviewers and adjudication. Before any general accuracy claims, follow the [evaluation protocol](../reports/2026-12-20-cpu-challenge.md#independent-evaluation-protocol). Document permission, de-identification, provenance and person/job splits. Freeze revisions, rubric and thresholds. Exclude demo variants. Have two reviewers label independently, record agreement and adjudicate. The [fictional AI review](../reports/2026-12-28-ai-review.md) stays complete under its agreed scope. Without independent evidence, limit claims to observed tests.
- [ ] **Evaluation evidence.** Proposed targets are 50 or more permitted pairs, 100 unsafe and 100 useful edits and 5–10 new users. Compare keyword, baseline and candidate matching, grounded quotes, missed requirements and false positives by occupation. Report useful blocks, unsafe approvals, uncertain edits and writing quality, including negation, ownership, dates and numbers. Target zero critical unsafe approvals. Compare career retrieval with skill overlap and report unsupported roles, abstentions and evidence separately. Record denominators, shortfalls, failures and retests. Use T9-08 for usability evidence and record time, assistance, device and drop-off separately from scripted rehearsal.

### T10-00B · Operator and legal readiness

**The outstanding Task 3 decisions still block public release.** Use the [data inventory](../reports/2026-12-27-launch-review.md), [local privacy tests](../reports/2026-12-21-privacy-confirmations.md) and [incident procedure](../../deploy/INCIDENT-RESPONSE.md). Assess the free India-operated preview with a forwardable URL, possible overseas visitors and real uploads. Neither similarly named site belongs to the owner. Contact and naming clearance remain pending. Existing notices and permission controls are provisional. Verify them against approved decisions.

- [ ] Review the data inventory with Indian privacy counsel. Confirm applicable IT Act and SPDI, DPDP commencement dates, CERT-In and intermediary obligations, international access, age assurance, consent evidence, retention and incident deadlines. Record decisions and dates for reassessment.
- [ ] Check CareerLens and similar names through [IP India](https://tmrsearch.ipindia.gov.in/tmrpublicsearch/). Investigate existing résumé services at [careerlens.in](https://www.careerlens.in/) and [careerlens.co.in](https://careerlens.co.in/). Record the owner's naming decision after review.
- [ ] Approve the operator identity and a monitored contact. Test the mailbox and document how to handle complaints, access, correction, withdrawal and deletion requests without collecting more résumé data.
- [ ] Inventory software, fonts, OCR and model licences, ESCO, salary sources and job feeds. Check attribution, caching, redistribution and AI use for each enabled integration. Publish required credits.
- [ ] Complete the dated privacy notice, terms, AI transparency, contact and security reporting information. Cover all inputs, providers, transfers, retention, user rights, authorized uploads, acceptable use and AI limitations. Explain source checks, hiring uncertainty and salary coverage.
- [ ] Keep fictional examples easy to try. For real documents, implement the reviewed adult eligibility and permission process before transmission. Enforce it on the API, retain minimal versioned evidence under the agreed schedule and support withdrawal. Keep review and rewriting separately optional.
- [ ] Select the provider, review terms, regions, subprocessors, support access, retention, backups and costs. Define HTTPS, private networking, secret handling, ingress and logging requirements before provisioning.
- [ ] Configure access restrictions, isolation, rate and resource limits, timeouts, updates, telemetry and cost alerts. Test locally where possible and prepare the incident, shutdown and rollback procedures.

### Pinned regression and hosting decision

**T10-00C**

- [ ] **T4-10.** Repeat the [reliability suite](../reports/2026-12-27-workspace-reliability.md) on one pinned revision. Run Python, Node, lint, type checks, production build and desktop/mobile checks on both workspaces including Docker guest mode. Cover failed document replacement, stale requests, double clicks, unmount, clear, two sessions, validation, accepted edits and undo. Run CPU and mock cases first, then real scanned PDFs, cold and warm AI review and rewriting on the verification machine. Inspect the no-key PDF. Record failures and retests before T10-04.
- [ ] **T6-08.** Resolve [CPU feasibility and guest parity](../reports/2026-12-28-cloud-feasibility.md). Confirm a ₹0 cloud host independent of the laptop for the entire review window. Document regional processing, HTTPS, runtime, costs, quotas, measured capacity and fallback. Reassess the alternatives above if needed. Obtain owner approval for any provider, model or budget change.

### T10-00D · Device and accessibility acceptance

- [ ] **T7-06 and T7-07.** Repeat the [Task 7 workflow](../reports/2026-12-29-task7.md) on the final interface at 320, 390, 768, 1024 and 1440 px and up to 200% zoom. Check inputs, dropdowns, graphs, navigation, career cards, comparison, template preview, exports and page overflow. Test physical touch on phones alongside T10-07.
- [ ] Complete the sample through download using keyboard alone and listen with a screen reader. Check consent, progress, validation, undo announcements, focus restoration, contrast and reduced motion. Record device, OS, browser, assistive technology, pass/fail and retests separately from emulation.

### T10-00 · Preflight for the proposed host

Complete these prerequisites before starting the deployed checks. These checks do not authorize a public endpoint.

- [ ] **Confirm eligibility and access.** Verify competition URL requirements, operator approval, contact, licensing, privacy disclosures and processing locations under T10-00B. Use authenticated cloud staging first. Require a tested access gate for any restricted public-network rehearsal. Never rely on an obscure link. Obtain separate approval for public access.
- [ ] **Isolate the runtime.** Use a dedicated non-admin environment without personal folders or Docker socket mounts. Route HTTPS only to the loopback guest frontend on 3010. Keep FastAPI, Ollama, metrics, admin and training endpoints private. Review host headers, allowed origins, HTTPS redirects, request sizes, timeouts and trusted proxy identity. Keep one API worker while consent and limits are process-local.
- [ ] **Build and verify parity before exposure.** Start from [guest Compose](../../compose.guest.yml) and [hosted AI overlay](../../compose.hosted-ai.yml) with Ollama on the private model network. Verify the provisioned model cache, CPU thread count, offline operation, read-only model mounts and absence of GPU requirements on A1. Reconcile [career](../../compose.career.yml) and [inference](../../compose.models.yml) settings with guest resource limits. Do not publish the unrestricted development stack or disable public safeguards. The overlays alone do not provide parity.
- [ ] **Resolve public-mode differences.** [Workspace](../../app/local-workspace.tsx), [API](../../main.py) and [request guard](../../integrations/request_guard.py) restrict advanced semantic evidence, BERT, GAT, career explorer, experimental T5, PDF passwords and other private functions. Inventory every control against the private build. Add only authorized, tested public equivalents with consent, quotas and licensing clearance. Keep password handling local to the browser if needed, preserving the hosted password ban. Keep research/admin tools private to the operator. Record unresolved differences as blockers unless explicitly accepted. Never substitute free Gemini for real-document inference.
- [ ] **Check capacity and continuity.** Local evidence showed 8.585 GiB sampled Ollama memory, 76.7–84.6 s reviews, 14.6 s guest OCR p95 and a shared 429 at five sessions. Test full-stack memory under concurrent use, fair visitor quotas, cancellation, long requests, graceful busy messages and recovery. Run a judging-window soak from another network. Verify the whole workflow with the laptop off. Rehearse reconnect, reboot, URL stability, certificate validity, automatic restart, rollback and immediate ingress shutdown. Record a zero-bill check and any reduced capability. No real visitor documents during rehearsal.

## Before sharing the link

Use fictional fixtures and a protected URL. Record the commit, image identifiers, enabled services, host, regions and date. Verify the target matches the approved configuration before sending even test documents. Keep access restricted while any required check fails or lacks evidence.

- [ ] **T10-01 · Host and access boundaries (P0)** · Compare running services, regions, subprocessors, support access, secrets and network settings with the Task 3 inventory. Check deployed HTTPS, redirects, policy pages, operator contact, public route allowlist and private API and model boundaries.
  - **Verify** · Confirm the intended build from a second network, valid TLS, restricted staging access, correct public routes and denial of private routes.

- [ ] **T10-02 · Consent and AI routing (P0)** · Check cancel, missing permission, expiry, renewal, withdrawal, separate AI confirmations and stale permissions after restart. Inspect actual recipients for uploads, search, review and rewriting. Test baseline without a key. Keep unapproved providers disabled.
  - **Verify** · Confirm no premature transmission, body-only searches, no real document route to Gemini, correct denial and recovery, and working consent withdrawal.

- [ ] **T10-03 · Data handling on the host (P0)** · Trace fictional markers across browser storage, CDN, proxy, app, PDF workers, model service, logs, telemetry, crash reports and caches. Check temporary files, swap, backups, retention and deletion against approved policy. Test success, cancellation, failure and timeout.
  - **Verify** · Document evidence at every layer. Flag inaccessible layers as unverified. Confirm no sensitive payloads or credentials in logs or shared caches and cleanup within the agreed limits.

- [ ] **T10-04 · End-to-end regression (P0)** · Repeat the [Task 4 suite](#pinned-regression-and-hosting-decision) over HTTPS on main and guest routes with desktop and mobile. Cover text, scans, encrypted and corrupt PDFs, interrupted replacement, editing, undo, two sessions, delayed responses, clear, back and reload.
  - **Verify** · No cross-session results, resurrected data or lost reviewed revisions. Confirm OCR, rejection of hosted PDF passwords and recovery from upload or AI failure.

- [ ] **T10-05 · Feature and export parity (P0)** · Replay Task 5 evidence cases, Task 7 enabled job and career tools, Task 8 styles and Task 9 Results actions through the deployed app. Check permitted live feeds, unavailable integrations and no-key fallback. Exercise approved AI paths only.
  - **Verify** · Compare counts, quotes and actions with the pinned fixtures. Confirm graph notes only accompany results and all four downloaded PDFs match their previews and approved text.

- [ ] **T10-06 · Shared quotas and isolation (P0)** · Repeat the [shared proxy observation](../reports/2026-12-27-workspace-reliability.md) using independent sessions on the actual ingress. Check anonymous and global limits, concurrent OCR and AI bounds, worker timeouts and cancellation.
  - **Verify** · Confirm the intended quota scope, fair access for separate visitors, bounded resource use, clear 429 feedback, Retry-After handling and successful recovery.

- [ ] **T10-07 · Hosted performance and capacity (P0)** · Repeat the [Task 6 measurement matrix](#measurement-and-acceptance) on authorized isolated staging within provider and cost limits. Include host cold starts, repeat transfers, optional model latency and real cellular Android and iOS checks. Keep load testing off the public service.
  - **Verify** · Record supported concurrency, timings, error counts, memory, costs, recovery and target misses. Distinguish real devices from emulation and capacity rejections from unexpected failures.

- [ ] **T10-08 · Monitoring and incident rehearsal (P0)** · Verify health, timing, capacity, cost and error alerts reach the operator. Rehearse the [incident procedure](../../deploy/INCIDENT-RESPONSE.md) with fictional data and test channels.
  - **Verify** · Confirm alert delivery, escalation, containment and shutdown steps without recording private content or sending real incident notifications.

- [ ] **T10-09 · Recovery and rollback (P0)** · On restricted staging, rehearse restart, worker cleanup, rollback to a retained known-good image and restoration of the intended release. Repeat health, consent, isolation and PDF smoke tests after each change.
  - **Verify** · Record before and after image IDs, recovery times, smoke results and restored release SHA. Recheck affected controls after any fix.

- [ ] **T10-10 · External competition walkthrough (P0)** · From a second network run the [90-second demonstration](#timed-rehearsal) on the restored candidate. Check reviewer access, entry links and screenshots against that revision.
  - **Verify** · Record elapsed time, successful PDF download, session reset, remaining blockers and operator decision. Require T10-00B clearance and separate approval before opening access.

## Final video and README before release

Complete these two P0 checks in order after T10-10, once the release candidate’s features, wording and layout are stable. Both must pass before public access or competition submission. The [Task 7 recording](../reports/media/task7-walkthrough.webm) is rehearsal material. If the interface changes, refresh the affected scenes, screenshots and instructions before sign-off.

- [ ] **T10-10A · Animated product walkthrough (P0)** · Use the verified build and fictional documents. Check the organizer’s current video requirements. Map every feature available to judges to a scene or chapter. Open with the problem CareerLens solves and the finished résumé, then show exactly where to click and what each action accomplishes.
  - Follow one example through consent, sample selection or upload, job discovery, analysis, evidence, graphs, career and salary tools, checked edits, comparison, undo, template preview, PDF download and session clearing. Show optional AI separately where enabled. Include new features from the final build and omit unavailable controls.
  - Use real screen capture with animated cursor highlights, short callouts, focused zooms and readable captions. Keep the story understandable with sound off. Show why an exaggerated claim fails and how the accepted wording appears in the exported PDF.
  - **Verify** · Have a first-time viewer follow the clicks on the same revision. Check desktop and phone playback, caption readability, media rights and absence of personal data, credentials and staging addresses. Record the revision, duration and final video location.

- [ ] **T10-10B · Competition README (P0)** · Once the video is final, refresh the [README](../../README.md) for judges. Lead with a concise benefit, a clickable video thumbnail with a text fallback and a clear path to try the sample. Replace outdated visuals and use the final build’s terminology.
  - Show the strongest before-and-after example, current screenshots, setup steps, architecture, AI and privacy boundaries, test evidence, Codex-assisted fixes and credits. Distinguish hosted capabilities from optional development tools.
  - **Verify** · Preview rendered Markdown at desktop and phone widths. Test video playback, images, links and setup instructions with reviewer-equivalent access. Record the README revision and resolve discrepancies before release. Recheck public links signed out in T10-11.

## After approved public access

- [ ] **T10-11 · Public smoke and observation (P0)** · Once separately authorized and live, use a signed-out browser and another network to check the published URL, intended access, policies, sample, download and clear. Monitor health, errors, quotas and spend. Use the incident procedure for regressions.
  - **Verify** · Record actual live status and retests before distributing the link. Track field p75 metrics separately when sufficient approved observations exist. Leave missing field data pending.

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

Record local device and simulated runs separately. Supply the repeatable matrix to Task 10 for actual host cold starts, cellular tests and field observations.

## Timed rehearsal

[Task 9 local rehearsal](../reports/2026-12-29-task9.md) ran in 29 seconds with scripted pauses. Rehearse again on the final protected build with a presenter. The five-client local run hit HTTP 429 during warmup. Repeat the capacity and visitor isolation checks before opening access.

| Seconds | Action |
| --- | --- |
| 0–10 | Load SQL reporting and safe edits. |
| 10–25 | Analyze and explain the three summaries. |
| 25–40 | Inspect SQL evidence and leadership scope. |
| 40–55 | Try “Led SQL reporting for 40 internal teams.” Show both changed facts. |
| 55–70 | Accept a supported alternative preserving four teams and compare revisions. |
| 70–85 | Choose a PDF design and download the reviewed document. |
| 85–90 | Clear the session. |

Record optional live AI separately. Keep the timed workflow usable with no API key.

## Handoff

Use a dated [report](../reports/README.md) with one result per check, environment, revision, expected and observed outcomes, failures, owner and retest. Record disabled optional features with their reason. Keep credentials, user documents, raw logs and restricted URLs out of Git. Update the [register](tasks.md) and [handoff](active/TASK.md). Track protected deployment, public availability and competition submission separately.

Edit visibility verified locally. Include the suggested edits shortcut, draft preservation and empty suggestions state in the hosted walkthrough.

[Task 10C](../reports/2026-12-30-results-resume.md) · Implemented and verified locally. Recheck Results editing, customization, print and exports on the host before recording the walkthrough.
