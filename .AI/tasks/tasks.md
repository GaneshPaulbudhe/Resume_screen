# CareerLens task register

**Current active task · [TASK-7 · Product polish and competition readiness](TASK-7-plan.md)** · Partial. [Local verification](../reports/2026-12-29-task7.md) covers the guided demo, comparisons, job discovery and career cards. Physical touch and screen-reader checks remain. TASK-6 is parked at T6-08 pending [cloud verification](TASK-10-plan.md#zero-cost-hosting-decision). No deployment approved.

## Sequential queue

Follow [sequential delivery](plan.md#sequential-delivery). Tasks 3–9 retain local implementation, testing and operator decisions. All real-host acceptance, including earlier UX-07 and CL-15 staging checks, moves to [TASK-10](TASK-10-plan.md). Deployment-dependent evidence does not block local task closure.

### [TASK-4 · Functional fixes and reliability](TASK-4-plan.md)

Active by owner request. All items target submission. Priority sets the order of work within this task.

| ID | Priority | Work | Status | Acceptance evidence |
| --- | --- | --- | --- | --- |
| T4-01 | P0 | Safe PDF replacement | Implemented | Cancel, corrupt file, timeout and failed OCR preserve text, accepted edits and export. A valid replacement clears old results. |
| T4-02 | P0 | Job search consistency | Implemented | Delay search A, complete B, then fail C. Only B ever appears for B and C shows a retry action with no stale listings. |
| T4-03 | P0 | Salary comparisons | Implemented | Edit each field during a delayed response. Obsolete reports and errors stay hidden. |
| T4-04 | P0 | Career requests | Implemented | Reverse response order and change target roles while waiting. Display only matching results. |
| T4-05 | P0 | AI request lifecycle | Implemented | Simulate delay, outage and cancellation. Editing and PDF export work throughout. Old feedback stays discarded. |
| T4-06 | P0 | Document validation | Implemented | Exercise text and PDF entry points including an assignment, an unusual valid résumé and a scanned page. |
| T4-07 | P0 | Revision integrity | Implemented | Compare exported text with the reviewed revision after undo and reanalysis. Reject duplicate, stale and exaggerated edits. |
| T4-08 | P1 | Shared workspace logic | Implemented | Run identical scenarios on the main and guest routes. Switching tabs preserves drafts and focus. |
| T4-09 | P0 | Recoverable errors | Implemented | Inject 429, 503, disconnect and malformed responses. Each reaches a usable state without a page reload. |
| T4-10 | P0 | Regression suite | Partial | Repeat Python, Node, lint, type, build and desktop/mobile browser checks locally on the pinned revision. Record failures and retests. |

### [TASK-5 · Matching intelligence and career recommendations](TASK-5-plan.md)

Completed under revised AI-only scope. See [matching checks](../reports/2026-12-28-matching.md) and [career retrieval](../reports/2026-12-28-career-retrieval.md).

| ID | Priority | Work | Status | Acceptance evidence |
| --- | --- | --- | --- | --- |
| T5-01 | P0 | Context-aware extraction | Implemented | The mixed Python and SQL examples in the task plan pass with exact source quotations. |
| T5-02 | P0 | Experience classification | Implemented | Paired résumés with identical skill lists but different work evidence retain equal coverage and different experience summaries. |
| T5-03 | P0 | Requirement grouping | Implemented | Python or Java counts once. Required takes precedence over a duplicate preferred item. |
| T5-04 | P0 | Experience duration | Implemented | Overlaps count once and overall tenure cannot satisfy a domain-specific requirement by itself. |
| T5-05 | P0 | Qualification evidence | Implemented | A degree mention or unsupported equivalence cannot establish verified credentials or proficiency. |
| T5-06 | P1 | Transferable skills | Implemented | Related concepts do not inflate coverage. The no-key CPU path works with optional models unavailable. |
| T5-07 | P0 | Explainable results | Implemented | Counts reconcile with detail rows after editing and undo. Unknown vocabulary shows unavailable coverage. |
| T5-08 | P0 | Career retrieval | Implemented | Report family and exact-role Top-1, Top-5 and reciprocal rank separately for each method. Investigate regressions before adopting changes. |
| T5-09 | P1 | Development paths | Implemented | Each step references an ESCO requirement and distinguishes future learning from completed work. |
| T5-10 | P0 | AI review of fictional cases | Implemented | [Two completed packs, adjudication and limits](../reports/2026-12-28-ai-review.md). |

### [TASK-6 · Performance, scalability and deployment readiness](TASK-6-plan.md)

[Local results](../reports/2026-12-28-task6.md) · [Browser](../reports/2026-12-28-frontend-performance.md) · [Backend](../reports/2026-12-28-backend-performance.md)

| ID | Priority | Work | Status | Acceptance evidence |
| --- | --- | --- | --- | --- |
| T6-01 | P0 | Performance baseline | Implemented | At least five cold and five warm runs per profile. Record medians, ranges, failures and transferred bytes. |
| T6-02 | P1 | Rendering | Implemented | Measure 20 loaded tab transitions and check for jumps, dropped drafts and duplicate requests. |
| T6-03 | P1 | Network efficiency | Implemented | Record cold and repeat transfers. Verify build rollover and isolation of private responses. |
| T6-04 | P0 | Backend latency | Implemented | Report per-operation p50 and p95 with sample sizes and peak memory. |
| T6-05 | P0 | AI workload | Implemented | Record live cold and warm latency, resource use and baseline responsiveness during inference. |
| T6-06 | P0 | Concurrent workflows | Implemented | Report capacity, saturation, recovery and resource cleanup. Confirm session isolation. |
| T6-07 | P0 | Reproducible dependencies | Implemented | Clean checkout runs core analysis, edit and export without credentials or model downloads. Verify optional overlays separately. |
| T6-08 | P0 | Host suitability | Partial | ₹0 required. Confirm the host and review window against the Task 10 comparison. No paid fallback. |
| T6-09 | P0 | Monitoring | Implemented | Trigger local test alerts and inspect local telemetry for fictional markers, document text, search terms and credentials. |
| T6-10 | P0 | Local deployment rehearsal | Implemented | Record revision and image identifiers, local health and successful smoke tests before and after rollback. |

### [TASK-7 · Product polish and competition readiness](TASK-7-plan.md)

Activated by owner request with T6-08 parked. All items target submission. Priority sets the order of work within this task.

| ID | Priority | Work | Status | Acceptance evidence |
| --- | --- | --- | --- | --- |
| T7-01 | P0 | Results hierarchy | Planned | Tracked under T9-01 to T9-05. |
| T7-02 | P0 | Revision comparison | Implemented | Compare multiple edits, changed section order and restored originals with the exported revision. |
| T7-03 | P0 | Professional PDFs | Planned | Tracked under T8-01 to T8-07. |
| T7-04 | P0 | India job sourcing | Implemented | Verify an authorized live India listing, location labels, unavailable feed fallback and credential-free fictional examples. |
| T7-05 | P1 | Career guidance | Implemented | Confirm each action maps to the selected role on desktop and mobile. |
| T7-06 | P0 | Mobile experience | Partial | Verify touch use and browser zoom up to 200% with readable controls and no unintended page overflow. |
| T7-07 | P0 | Accessibility | Partial | Complete sample to download using keyboard and record screen-reader and device results. |
| T7-08 | P1 | Visual consistency | Implemented | Review responsive screenshots including loading, empty, failure and populated states. |
| T7-09 | P0 | Guided demonstration | Implemented | Verify the no-key walkthrough with current export. Final timing belongs to T9-09. |
| T7-10 | P0 | Usability study | Planned | Tracked under T9-08. |
| T7-11 | P0 | Entry materials | Implemented | Verify startup, measured claims, credits and examples. Refresh materials in T9-09. |
| T7-12 | P0 | Release rehearsal | Planned | Tracked under T9-09. |

### [TASK-8 · Résumé template studio](TASK-8-plan.md)

Start after TASK-7 closes. All items target submission.

| ID | Priority | Work | Status | Acceptance evidence |
| --- | --- | --- | --- | --- |
| T8-01 | P0 | Four design choices | Planned | Each design is identifiable by name and keyboard selectable. Switching designs preserves section order, accepted edits, pending edits and scores. |
| T8-02 | P0 | Reviewed PDF generation | Planned | Both routes accept all four styles, reject invalid settings and still serve old requests. Changing appearance makes no analysis or AI requests. |
| T8-03 | P0 | Preview and download | Planned | Preview and download use identical PDF bytes. Returning from preview restores selection and focus. A plain download still works without opening the gallery. |
| T8-04 | P1 | Appearance controls | Planned | Settings apply only in this session, survive tab switches and reset on Clear session. Text download stays unchanged. |
| T8-05 | P0 | Safe preview lifecycle | Planned | Delayed responses, offline errors and quota limits cannot substitute an older PDF. Retry works, and clearing or replacing a résumé removes the old preview. |
| T8-06 | P0 | Document fidelity | Planned | Compare normalized extracted text with the approved revision and inspect rendered pages for every style, including long names, URLs, short and multipage documents, unsupported glyphs and the page limit. |
| T8-07 | P0 | Cross-workspace acceptance | Planned | Record browser checks at 320, 390, 768, 1024 and 1440 px, keyboard navigation, 200% zoom, preview errors and downloaded file inspection. |

### [TASK-9 · Results experience redesign](TASK-9-plan.md)

Start after TASK-8 closes. All items target submission.

| ID | Priority | Work | Status | Acceptance evidence |
| --- | --- | --- | --- | --- |
| T9-01 | P0 | Overview first | Planned | Counts agree with the detail rows after edits and undo. Unavailable coverage is distinct from zero. Explain that coverage measures recognized job skills and cannot predict hiring. |
| T9-02 | P0 | What to improve next | Planned | Strong, weak, ambiguous and no-match fixtures give consistent priorities. No filler actions or invented experience appear. |
| T9-03 | P0 | Evidence in context | Planned | A user reaches supporting evidence within two interactions and can return to the originating control without losing their place. |
| T9-04 | P0 | Organize secondary tools | Planned | Every existing tool remains reachable where enabled. Baseline findings remain visible without AI. Opening a section alone never sends documents to AI. |
| T9-05 | P0 | Connect actions to editing | Planned | Start an edit within two interactions. Preserve drafts, scroll, focus and open sections on return. If the passage is ambiguous or obsolete, open the editor for manual selection without changing text. |
| T9-06 | P0 | Loading and recovery | Planned | Empty, pending, rejected, partial, offline, stale AI, quota, reanalysis and cleared states show only relevant information. Late responses cannot restore old feedback. |
| T9-07 | P0 | Responsive and accessible layout | Planned | Check 320, 390, 768, 1024 and 1440 px and 200% zoom. Verify touch, keyboard, screen-reader announcements, visible focus below the sticky header and status labels independent of colour. |
| T9-08 | P0 | First-time usability study | Planned | Target 80% unaided completion, understanding within 10 seconds and identifying a priority within 20 seconds. Report observed times, counts, help, device, drop-off and PDF correctness. Record untested outcomes as pending. |
| T9-09 | P0 | Local competition rehearsal | Planned | Complete the no-key walkthrough within 90 seconds. Record the SHA, release artifacts, local Docker results, failures, retests and unresolved owner decisions. Track submission and publication separately. |

### [TASK-10 · Post-deployment verification](TASK-10-plan.md)

Check [zero-cost hosting prerequisites](TASK-10-plan.md#zero-cost-hosting-decision) first. Run T10-01 through T10-10 on protected staging before opening access. Run T10-11 only after separate authorization and publication.

| ID | Priority | Work | Status | Acceptance evidence |
| --- | --- | --- | --- | --- |
| T10-00 | P0 | Zero-cost hosting preflight | Partial | [Local experiments](../reports/2026-12-28-cloud-feasibility.md) only. Verify native Arm timing, full public parity, isolation, uptime and actual zero cost on approved staging. |
| T10-01 | P0 | Host and access boundaries | Planned | Confirm the intended build from a second network, valid TLS, restricted staging access, correct public routes and denial of private routes. |
| T10-02 | P0 | Consent and AI routing | Planned | Confirm no premature transmission, body-only searches, no real document route to Gemini, correct denial and recovery, and working consent withdrawal. |
| T10-03 | P0 | Data handling on the host | Planned | Document evidence at every layer. Flag inaccessible layers as unverified. Confirm no sensitive payloads or credentials in logs or shared caches and cleanup within the agreed limits. |
| T10-04 | P0 | End-to-end regression | Planned | No cross-session results, resurrected data or lost reviewed revisions. Confirm OCR, rejection of hosted PDF passwords and recovery from upload or AI failure. |
| T10-05 | P0 | Feature and export parity | Planned | Compare counts, quotes and actions with the pinned fixtures. Confirm graph notes only accompany results and all four downloaded PDFs match their previews and approved text. |
| T10-06 | P0 | Shared quotas and isolation | Planned | Confirm the intended quota scope, fair access for separate visitors, bounded resource use, clear 429 feedback, Retry-After handling and successful recovery. |
| T10-07 | P0 | Hosted performance and capacity | Planned | Record supported concurrency, timings, error counts, memory, costs, recovery and target misses. Distinguish real devices from emulation and capacity rejections from unexpected failures. |
| T10-08 | P0 | Monitoring and incident rehearsal | Planned | Confirm alert delivery, escalation, containment and shutdown steps without recording private content or sending real incident notifications. |
| T10-09 | P0 | Recovery and rollback | Planned | Record before and after image IDs, recovery times, smoke results and restored release SHA. Recheck affected controls after any fix. |
| T10-10 | P0 | External competition walkthrough | Planned | Record elapsed time, successful PDF download, session reset, remaining blockers and operator decision. Require Task 3 clearance and separate approval before opening access. |
| T10-11 | P0 | Public smoke and observation | Planned | Record actual live status and retests before distributing the link. Track field p75 metrics separately when sufficient approved observations exist. Leave missing field data pending. |

## Earlier delivery checkpoints

**Project portfolio profile — Implemented locally.** Added the [portable project/contribution profile](../context/reference/CAREERLENS_PROJECT_PROFILE.md) with architecture, owned work, qualified metrics, résumé bullets and job-role mapping. Documentation checked against current source and recorded evidence; local/unpushed. No application change or new deployment/model validation is claimed.

**Current authorized delivery — hosted AI and privacy.** All pending implementation, task/context updates and reports are packaged for `challenge/codex/testing` with Ganesh Paulbudhe as author and committer, based on fetched parent `81665ae`. See [handoff](active/TASK.md) for the delivery identifier and other-machine instructions. The batch has 124 passing Python tests, lint/type and Docker builds, with browser and live self-hosted AI evidence. Earlier local/unpushed notes are historical checkpoints. Public launch remains blocked on a monitored contact and pending actual-host/legal acceptance; live eligible Gemini remains unverified.

**Privacy controls — Implemented locally, launch Partial.** Pre-upload notices and confirmation gates passed desktop/mobile cancellation, focus, error, edit and export checks. Live self-hosted review/rewrite and fictional-marker log/storage probes passed. Upload cleanup covers success/failure/timeout and incomplete-body interruption in regression tests. **Blocked:** monitored privacy contact not supplied. **Pending:** actual public-host logs/retention/backups, HTTPS, operator/legal review and live eligible Gemini acceptance. See [privacy evidence](../reports/2026-12-21-privacy-confirmations.md). Local/unpushed.

**Hosted AI providers — Implemented locally.** Self-hosted review and AI rewrite/export were verified without Gemini credentials. The free Gemini demo passed mocked transport and browser validation. Live provider acceptance remains pending until eligible credentials are configured. See [the verification report](../reports/2026-12-21-hosted-ai-providers.md).

**Hosted competition build — Implemented locally.** Public model controls are hidden, training review navigation is retained, and optional Gemini tips have a verified no-key fallback. Main analysis/edit/undo/export and hosted OCR checks passed. [Evidence](../reports/2026-12-21-hosted-no-key.md). Public-host acceptance remains pending.

**Current delivery.** The implementation and evidence below are included in the user-authorized testing-branch release. See the [active handoff](active/TASK.md) for the containing commit, startup and cross-machine instructions. Final checks passed 119 Python tests, four request-error tests, lint/type and documentation links. UX-07 public-host/physical-device acceptance and broader independent model validation remain pending.

**Automatic OCR — Implemented locally.** Main and guest uploads detect scans automatically, with default Docker dependencies enabled and bounded processing. Real native/mixed/encrypted/scan and offline CPU checks passed. [Evidence](../reports/2026-12-21-automatic-ocr.md). Public-host resource acceptance remains pending.

## Responsiveness work

**Implementation checkpoint.** UX-01 through UX-06 have local implementations and verification in [acceptance](../reports/2026-12-21-performance-implementation.md). UX-07 is Partial with local burst checks complete and public hosting, physical devices and field measurements pending. State is retained in bounded visited panels instead of a broad state-lifting refactor. Full-window client cancellation leaves server processing bounded by its existing limits.

The [audit](../reports/2026-12-21-performance.md) covers the original build at `c210cb0`. The table retains the work breakdown in [implementation order](plan.md#responsiveness-and-loading-plan). Current status is recorded above. CPU development uses fictional inputs and controlled API delays. Live model integration was checked separately on this GPU laptop.

| ID | Priority | Work | Acceptance check |
| --- | --- | --- | --- |
| UX-01 | P0 | Section navigation, focus and session drafts | Retain an unsubmitted edit across tabs, restore per-tab position and clear on reset. No repeat capability request for unchanged access. |
| UX-02 | P0 | Visible initial hero and public asset caching | Measure first interaction and repeat bytes. Verify cache isolation and a new build rollover. |
| UX-03 | P0 | Shared analysis states and resilient errors | Slow responses show consistent progress across tabs. Offline, HTML 503, 429 and late replies recover without stale data. |
| UX-04 | P0 | PDF upload, processing, edit and export feedback | Exercise small and near-limit files over slow uplinks, interruption, cancellation, timeout and duplicate clicks. Verify cleanup and revision integrity. |
| UX-05 | P1 | Progressive optional analysis and secondary tools | Baseline stays usable during slow or failed checks. Confirm cold and warm live model behavior. |
| UX-06 | P1 | Font, JavaScript, rendering and long inputs | Compare bytes, typing, scroll and tab timing before and after. Retain accessibility and multilingual display. |
| UX-07 | Pre-launch | Staging capacity and real devices | Confirm private data handling, slow 4G, cold host, concurrent sessions and recovery over HTTPS. |

## Existing delivery work

See the [delivery and verification plan](plan.md). The CPU machine owns implementation and CPU checks. The GPU machine owns cross-machine acceptance and live model testing. For any change that touches a model path, the handoff must name the pending live checks before the task can be verified here.

| ID | Work package | Depends on | Coding machine deliverable | Verification on the GPU machine |
| --- | --- | --- | --- | --- |
| CL-00 | Confirm competition requirements | — | Entrant records eligibility, reuse, collaboration, deadline, submission format and accurate credits from official materials. No code changes required. | Check the submission checklist against those materials when provided. Product work can continue separately. |
| CL-01 | Establish the handoff | — | Share the challenge remote, base commit, branch convention, tool versions and expected startup commands. | Prepare a clean, separate checkout of the challenge remote. Record the baseline SHA and available CPU, GPU and model environment. |
| CL-02 | CPU startup and capability states | CL-01 | Provide a baseline launch that starts independently of Ollama. Keep local Gemma optional. Read capability flags before offering semantic and model dependent controls. Document both paths. | Start from a clean checkout without a model or GPU dependency. Run the baseline workflow and check unavailable states. Exercise optional Gemma with an installed model. |
| CL-03 | Deterministic demo example | CL-01 | Add a fictional pair with a supported SQL bullet, preserved metric, unsupported leadership requirement and explicit rejected exaggeration. Use the real checks for both alternatives. | Load the sample with Gemma off. Confirm the supported edit is offered, the exaggeration fails and the exported PDF contains the accepted edit. |
| CL-04 | Explain edit decisions | CL-03 | Show original and proposed wording, protected facts and the reason for rejection. Keep rejected edits out of export. Show how reanalysis affects coverage and whether a previous AI review is stale. | Walk through the example, compare the visible evidence and PDF, and confirm that a wording improvement can preserve the score. Confirm rejected edits remain unapplied on reanalysis. |
| CL-05 | Input suitability | CL-01 | Flag likely unrelated documents before headline scoring and provide correction and override paths. Cover text and extracted PDF inputs. | Try a DSA assignment, a job posting pasted as a résumé, a conventional résumé and a plausible nontraditional résumé. Verify warning, correction and override behavior. |
| CL-06 | Requirement evidence | CL-05 | Distinguish skills listed from skills demonstrated. Group acceptable alternatives, prioritize required qualifications and withhold weak semantic suggestions. | Check aliases, alternatives, negation, learning versus applied experience, unrelated passages and unsupported requirements with explicit expected outcomes. |
| CL-07 | Demo and interface polish | CL-02, CL-04, CL-06 | Organize the main flow around a clickable requirement with source evidence, clear progress and error states, edit comparison and export. | Complete the walkthrough by keyboard and at a narrow viewport. Time the demo from the open app and record where reviewers get stuck. |
| CL-08 | Independent evaluation | CL-02, CL-04, CL-06 | Prepare reproducible fixtures and evaluation instructions for permitted, held-out cases. Compare evidence matching against the baseline and track unsafe edits accepted, useful edits rejected, and latency. | Run the evaluation on the supplied SHA, record counts and failure cases, and gather feedback from five first-time users if available. The proposed target is four independent completions. |
| CL-09 | Submission package | CL-00, CL-07, CL-08 | Prepare a README preview, short recording, runnable release or approved demo link, and a sanitized record of actual Codex-assisted changes and verification. | Run the final walkthrough from a clean checkout of the release revision, verify links and attribution, and record the exact submission revision. |
| CL-10 | Explore follow-on features | CL-09 | Scope a role-specific ESCO learning roadmap and interview practice grounded in résumé claims. | Review the evidence and value of each proposal before implementation. |

## Proposed challenge improvements

Use the [entry proposal](plan.md#challenge-entry-proposal) for the walkthrough, tradeoffs and acceptance cases. The following work is planned. CL-00, CL-08 and CL-09 continue the earlier packages. Priority describes the proposed order for the entry, not a judging rubric.

| ID and priority | Depends on | Owner and next deliverable | Evidence to close |
| --- | --- | --- | --- |
| CL-00 P0 · Entry terms | Entrant materials | Entrant checks eligibility, reuse, credits, deadline and submission format | Dated checklist with sources, open exceptions and permitted scope |
| CL-11 P0 · Claim auditor | CL-04, CL-06 | CPU compares original and proposed facts. Separate evidence, uncertainty and permission to apply | New occupation and single-change cases pass. Combined changes show both reasons. Unrecognized safe phrasing is distinguished from unsupported claims |
| CL-12 P1 · Product and interface | CL-07, CL-11 for integration | CPU puts the evidence, decision, correction and PDF in one clear flow. Explain unchanged skill coverage | Keyboard and desktop/mobile review, readable reasons and matching revision after reanalysis |
| CL-13 P0 · Live public product | CL-11 and CL-12 flow | CPU connects pasted text, PDF upload, job description, free-form edits and validated export without login or saved history | Verify PDF contents and independent guest sessions. Clear session removes inputs and results even when a delayed reply arrives |
| CL-08 P0 · Independent evidence | Permissions and reviewers to start, frozen candidate to measure | Entrant and reviewers label cases. CPU measures baseline and candidate. GPU laptop runs model comparisons if included | Counts, disagreements, failure examples, latency and unaided completion in a dated report |
| CL-14 P1 · Optional AI suggestions | CL-02, CL-04, verify actual guest access against free-tier terms for the intended adult professional audience in India | CPU adds a separate server-side Gemini path for fixed writing topics, with no visitor text, a private key and strict quotas. Test with mocks. Keep local Gemma separate | Inspect outbound payloads, verify no paid fallback, exercise disabled and delayed replies, quota exhaustion and PDF export. Verify live results on the GPU laptop |
| CL-15 P0 · Public deployment | CL-13, staging checks, verified zero-cost host, HTTPS address and approval | CPU checks cost limits, cold starts and memory with PDF workers, then prepares a repeatable build, route checks and rollback. Deployment owner publishes approved revision | Verify anonymous limits, worker cleanup and log redaction in staging. Record release SHA, external HTTPS check, guest PDF export and denied private endpoints |
| CL-09 P0 · Entry package | CL-00, CL-08 results or explicit limits, CL-15 | Entrant and maintainer prepare recording, README, credits and Codex change evidence | Clean release walkthrough, signed-out links, measured claims and entrant approval. Track submission only on confirmation |
| CL-17 P1 · Existing career recommendations | Existing ESCO profiles; local encoder for hybrid validation | Improve occupation retrieval with activity evidence, skill mentions, learning exclusions and visible explanations; retain every existing tool | Compare the original retriever, hybrid and CPU fallback, test negation/quotes/targets and verify the complete UI. Independent evaluation remains part of CL-08 |

Follow the [proposed schedule](plan.md#proposed-schedule) toward submission on 15 January 2027, ahead of the entrant-reported deadline of 17 January. Start CL-00 and CL-08 preparation alongside CL-11 after planning approval. CL-14 can proceed separately. On 3 January, rehearse CL-13 without coaching and log rejected useful edits, missed exaggerations and differences between approved and exported text. Stop at live model work on the CPU machine and ask before pushing a handoff to testing.

## Current batch

- **Themed selection menus and form spacing, Implemented and verified locally.** Replaced all 13 native pickers with a shared accessible menu; label/field/button gaps and mobile stacking corrected. Original values/options, guards and handlers preserved. Dependency, lint/type/build, keyboard/focus, responsive and retained workflow checks passed. [Evidence](../reports/2026-12-21-themed-selects.md). Local/unpushed; next-machine dependency install required after publication.

- **Right-chevron disclosure style, Implemented and verified locally.** Shared native summary across 25 locations/11 modules, sample popup rotation, preserved content/97 handlers and nested state. Desktop/mobile keyboard, reduced-motion/high-contrast, main/guest/review/model/career checks passed. [Evidence](../reports/2026-12-21-right-chevrons.md). Earlier pending changes preserved; local/unpushed.

- **Results-note scoping, Implemented and verified locally.** Analysis warnings stay in Results through desktop/mobile navigation and session clear. Lint/type/frontend build passed. [Evidence](../reports/2026-12-21-document-workspace.md#follow-up--analysis-notes-stay-in-results). Local/unpushed; earlier Docker model work preserved.

- **Three Advanced analysis models in Docker, Implemented and verified locally.** Added an optional CPU inference image/mount override, portable semantic encoder resolution and responsive cached artifact checks. All three controls enable and actual reports return; baseline, PDF/edit/export, graphs, career/salary and repeat startup pass. 112 Python tests passed. Preserve `compose.models.yml` in startup commands; existing weights stay local/ignored/read-only. [Report and limits](../reports/2026-12-21-docker-advanced-models.md). Local and unpushed on `9a61ac1`.

- **Approved document workspace, Implemented and verified locally.** Paired integrated editors, word counts, native PDF picker and advanced disclosure; original Analyze button retained exactly. Analyze-screen Gemma opt-in/automatic review removed; other features retained. Real analysis/PDF upload/job import/edit/undo/export and responsive checks passed. Optional-model fixture coverage is separate from unavailable stock-Docker inference. See [acceptance report](../reports/2026-12-21-document-workspace.md). Included in the current authorized testing-branch delivery; see the active handoff to verify publication.

- **Centered workspace introduction, Implemented and verified locally.** Heading, capability pills, privacy copy and sample control now share centered alignment and the general theme. Responsive dropdown, sample loading, keyboard, lint/type/build checks passed. See [theme evidence](../reports/2026-12-20-site-theme.md#21-december-follow-up--centered-workspace-introduction). Included in the current authorized testing-branch delivery; see the active handoff to verify publication.

- **Portable theme reference, Implemented and verified.** The [theme.md](../context/reference/theme_Career_lense.md) includes complete dependency-free preview code, design values, integration guidance and responsive/accessibility rules. Extracted standalone checks passed; current app implementation is unchanged. Included in the current testing-branch delivery.

- **General site theme, Implemented and verified locally.** Shared glass/card/control/heading styles now cover the main tools, guest and review workspaces; aurora remains hero-only. Existing workflows and status colors preserved. Responsive, analysis/edit/export, career/salary and review-progress checks passed; see [theme evidence](../reports/2026-12-20-site-theme.md). Included in the current testing-branch delivery.

- **Responsive floating header, Implemented and verified locally on `f2cef86`.** Full-width top state, compact centered scrolled state, stable layout, centered desktop tabs, 64/32-pixel hysteresis, 250 ms/reduced-motion behavior and compact mobile menu. Seven widths, actual Chrome 100/125/150/200% zoom, menu accessibility and mobile PDF flow passed. See [header evidence](../reports/2026-12-20-floating-header.md). Included in the current testing-branch delivery; verify its remote SHA using the active handoff.

- **Hero spacing correction, Implemented and verified.** Removed the top pill and moved the preview below the first screen per screenshot feedback. Five desktop/tablet/mobile viewport checks, primary workspace focus, sample loading, lint, TypeScript and frontend build passed; see the updated hero report. Included in the current testing-branch delivery.

- **Landing hero refinement, Implemented and verified.** Centered hero, working workspace/sample actions, fictional Original/Refined specimen and decorative grid build on the retained aurora/glass/metallic treatment. Full original workspace preserved; 320/390/768/1440 layouts, motion preferences, keyboard interaction, source audit and real PDF workflow passed. See [verification](../reports/2026-12-20-hero-refinement.md). Included in the current testing-branch delivery.

- **Aurora/glass interface polish, Implemented and verified.** Added a subtle landing aurora, restrained glass surfaces and metallic primary actions using reusable UI components. Existing features/order preserved; lint, TypeScript, native/Docker builds, responsive/motion/keyboard checks and real PDF workflow passed. See [visual evidence](../reports/2026-12-20-aurora-interface.md). Included in the current testing-branch delivery.

- **Landing-page access control visibility, Implemented and verified.** Show Private deployment access only when backend health requires authentication. Desktop/mobile, protected-health simulation, token clearing, lint, TypeScript and frontend build passed. Included in the current testing-branch delivery.

- **Model-cache recovery, Implemented and verified.** The main Ollama service mounts the existing `resume-screen_ollama_data` cache through persistent local settings supported by Compose. Model/API availability, a real three-reviewer response, concurrent validated PDF export, browser controls and repeat startup passed. See the [recovery report](../reports/2026-12-20-ollama-cache-recovery.md). No models or volumes were removed or downloaded. Career improvements and evidence are included in the current testing-branch delivery.

- **Cross-machine handoff, Current delivery on parent `da81746`.** The user authorized publishing the career/UI/cache batch, task updates and verification evidence to the challenge testing branch with Ganesh Paulbudhe as author and committer. Use the containing commit of [the active handoff](active/TASK.md) as the revision to pull and verify; the earlier full-interface batch is its parent. Publication status is verified against the remote ref, not inferred from a document edit.

- **CL-17, Implemented and locally verified.** Evidence-aware hybrid ranking, offline CPU fallback, activity/mention/learning levels, target-role explanations and tenure excerpts are integrated without removing existing features. Twelve fictional development cases compare against the original MiniLM retriever; independent accuracy claims remain unvalidated. See the [career report](../reports/2026-12-20-career-recommendations.md).
- **Expanded India salary coverage, Removed from scope by the user.** Preserve the existing salary API, 28 references, normalization, comparison and local benchmark import. No extra salary-source collection is pending.

- **Interface restoration, Implemented.** The original tabs and tools are restored at the main route. The new claim editor, reviewed reconstruction/export, undo, session privacy and background review are integrated without deleting the simplified view or the original optional paths. Source/status cancellation and child-tool identity issues found during browser checks were repaired. See [restoration evidence](../reports/2026-12-20-interface-restoration.md) for actual runtime coverage and limits.

- **CL-11 and CL-12, Implemented and locally verified.** The general claim auditor distinguishes changed facts from unsupported paraphrase approval. The main workspace places source evidence, typed edits, decisions and the exported revision in one flow. See [the implementation evidence](../reports/2026-12-20-guest-workflow.md).
- **CL-13, Implemented and locally verified.** Text/PDF extraction, analysis, free-form edit checks, reanalysis, undo, server-validated PDF, tab-memory reset, independent browser sessions and late-response rejection passed local checks. Host/platform privacy verification remains part of CL-15.
- **CL-14, Partial.** Optional review no longer blocks baseline work. Live Gemma and concurrent export were tested locally. Fixed-topic Gemini transport, payload boundary, disabled state, timeouts and quotas have mock coverage. Actual provider eligibility, free model/account and live Gemini check are pending; it remains disabled.
- **CL-15, Partial.** Restricted CPU guest Compose, read-only containers, resource bounds, public API allowlist, private page denial, no API access logs, response privacy and a release/rollback runbook are ready and locally exercised. A verified zero-cost host/account, authenticated staging, platform logging/cleanup and external HTTPS acceptance are pending.

- **CL-00, Blocked.** The [official event page](https://www.geeksforgeeks.org/build-with-codex) describes invite-only participation for working software professionals with at least a year of full-time experience and submission after building with Codex. The entrant still needs to confirm eligibility, reuse and collaboration rules, exact cutoff time and time zone, attribution, and submission format from the invitation and form.
- **CL-01 through CL-07, Verified.** Release revision `ccb8b28` passed the recorded Docker startup, live Gemma, and edit and PDF checks. See the [GPU acceptance report](../reports/2026-12-20-release-gpu-acceptance.md) for the scope, timings and limits.
- **CL-08, Partial.** Fictional regression fixtures, independent evaluation protocol and an aggregate claim evaluator with a provenance/reviewer template are ready. The three template records are synthetic development examples. Dataset permissions, independent reviewer labels, matching holdout results and first-time user feedback are pending.
- **CL-09, Partial.** The README walkthrough, change record and CPU-only public demo are ready. GPU verification is recorded at `ccb8b28`. The host, HTTPS smoke check, recording, attribution and submission are pending. See the [deployment preflight](../reports/2026-12-20-public-deployment-preflight.md) for coding and verification owners.
- **CL-10 and CL-16, outside the competition release.** The entrant excluded interview practice. No release work or GPU verification is scheduled for it.

## Copy this for each handoff

```text
Task and status:
Remote and branch:
Base SHA:
Commit SHA:
What changed:
Checks run on coding machine and results:
Live model checks pending on the verification machine:
Startup commands and prerequisites:
Demo fixture and acceptance steps:
Verification machine environment and tested SHA:
Verification result, evidence and remaining gaps:
```
