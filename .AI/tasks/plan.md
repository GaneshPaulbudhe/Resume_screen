# CareerLens challenge plan

**Current active task · [TASK-10 · Release readiness and deployment verification](TASK-10-plan.md)** · Partial. Local preflight only. [Automatic AI rehearsal](../reports/2026-12-30-automatic-ai.md) completed on loopback. Task 9 implementation is complete. Its first-time study carries into T10-00A. No deployment, publication or submission approved.

## Sequential delivery

Work on one numbered task at a time in order from TASK-9 through TASK-10. This order supersedes earlier suggestions to run these work packages concurrently.

- [TASK-8 · Résumé template studio](../reports/2026-12-29-task8.md) · Implemented and verified locally
- [TASK-9 · Results experience redesign](TASK-9-plan.md) · Implemented locally, study pending
- [TASK-10 · Release readiness and deployment verification](TASK-10-plan.md) · Active, local preflight
  - After the final staging rehearsal, produce the [animated walkthrough and competition README](TASK-10-plan.md#final-video-and-readme-before-release) in that order before release.

- Keep the current task active through coding, handoff, verification and retests. Partial or Blocked work stays with the current task. Record the cause and next action.
- Close a task when its acceptance checks are resolved and a dated report records the evidence. Record any owner-approved scope change explicitly. Update the checklist and register together.
- At closure, move the active pointer in the context index, handoff, plan and register together. Update the outgoing and incoming task headings and work history. After TASK-9 activate TASK-10 for preflight before any approved deployment.
- Use the CPU machine for development, tests and mock scenarios. Verify live models on the GPU laptop at the same commit and record hosted checks separately. Follow the [two-machine workflow](#two-machine-workflow).
- TASK-6 establishes the performance measurements and deployment procedure. TASK-7 prepares the demonstration. TASK-8 adds PDF designs and TASK-9 redesigns Results, then rehearses locally. TASK-10 owns real-host checks, including historical UX-07 and CL-15 staging requirements. These checks do not block local task closure. Keep public access restricted pending the operator and legal checks in T10-00B and protected acceptance.

TASK-9 is estimated at 4–5 focused engineering days. Allow additional time for recruitment, external review and host acceptance.

## Earlier delivery checkpoints

**Portfolio documentation complete locally.** The [standalone project profile](../context/reference/CAREERLENS_PROJECT_PROFILE.md) captures project ownership, implementation, measured evidence and role-specific résumé bullets for a project collection. Existing release criteria and validation limits remain unchanged; no publication requested for this addition.

**Authorized testing-branch delivery — hosted AI and privacy.** The complete current batch is prepared for `challenge/codex/testing` on fetched parent `81665ae`. [Active handoff](active/TASK.md) maps the containing commit, cross-machine pull/startup and evidence. Source verification passed 124 Python tests, lint/type and Docker builds; reports distinguish real self-hosted inference from mocked Gemini acceptance. Historical local/unpushed entries retain their checkpoint meaning. Contact configuration, public-host acceptance and applicable operator/legal review remain launch requirements.

**Privacy confirmation follow-up — Implemented locally / public launch Partial.** Pre-upload notices, initial document-processing acknowledgement, separate AI review/rewrite confirmations and provider-specific fictional-demo confirmations are in both Docker previews. Runtime contact configuration is ready but awaits a monitored address. Docker logs now rotate by size. [Privacy audit](../reports/2026-12-21-privacy-confirmations.md) separates successful local storage/log checks from unverified host infrastructure and legal readiness. Do not treat UI acknowledgement as a durable consent register or compliance certificate.

**Hosted AI follow-up.** Optional document review and rewriting use the self-hosted service over an internal network. Gemini is limited to a separate fictional demo and fixed writing topics. Privacy notices precede each optional action. See [verification](../reports/2026-12-21-hosted-ai-providers.md). Live Gemini and public host acceptance remain pending.

**Hosted-build follow-up.** Local implementation hides private model controls in public mode, keeps the training review page, and limits Gemini to optional general tips. The complete workflow passed with an empty key. See [acceptance](../reports/2026-12-21-hosted-no-key.md). Public hosting acceptance remains pending.

**Testing-branch delivery update.** Responsiveness, automatic OCR, hero repair and document relocation are included in the current authorized release. Final checks passed 119 Python tests, four request-error tests, ESLint, TypeScript and documentation links. The [active handoff](active/TASK.md) identifies the containing commit and repeatable Docker startup. Original local/unpushed markers below record earlier checkpoints. Public-host/device and independent model acceptance remain pending.

**Automatic OCR follow-up, 21 December 2026.** Implemented in the running Docker stack for main and guest uploads, with native text fast path and no checkbox. [Verification](../reports/2026-12-21-automatic-ocr.md) includes offline CPU operation and existing-model regression checks. Public-host acceptance remains pending.

## Responsiveness and loading plan

**Implementation update · 21 December 2026.** Local implementation and measurements are recorded in [acceptance](../reports/2026-12-21-performance-implementation.md). Public-host and physical-device checks remain pending. The specification below records the intended behavior and broader release goals.

**21 December 2026 · Planned.** [Local measurements and reproduction steps](../reports/2026-12-21-performance.md) cover the full Docker app at `c210cb0`. [Task register](tasks.md#responsiveness-work) tracks implementation. Preserve the centered navigation, floating header, themed controls, hero-only aurora, current tools and in-memory privacy boundary. Keep the initial release within the existing zero-cost budget.

### 1. Make navigation predictable and keep drafts safe

- In `app/local-workspace.tsx`, route header buttons, in-page links, successful analysis and clear through one navigation function. First visits and fresh results start at the section heading below the sticky header. Record and restore each tab’s own position on return, clamped to the current content. Restore the editor when returning to work on Analyze. Keep explicit sample and hero actions intact. Avoid animated cross-page scrolling. Manage keyboard focus without a second scroll.
- Lift unsaved wording, selected line, role searches, salary entries and open evidence rows into session state where useful. Key by source revision and stable IDs. Invalidate stale verdicts, dependent results and pending callbacks on source changes. Clear everything on reset or reload. Preserve the existing private back/forward restore policy. Avoid keeping every heavy panel mounted.
- Keep navigation immediately clickable. Never put a delay or full-screen loader on a tab with data. Deduplicate capabilities requests per session and access context, allow refresh and discard late replies. Distinguish checking, unavailable and unreachable.

### 2. Show useful content on first paint

- Render the headline, description and calls to action visibly in the initial HTML. Remove the opacity gate and replay on Analyze. Keep subtle optional motion on decorative elements. Provide a working anchor to the input section before hydration and a useful fallback if scripts fail.
- In `next.config.js`, allow long-lived caching only for versioned public build files under `/_next/static/`. Verify response headers against Docker and the hosting proxy. Keep documents, API responses, uploads, health, exports and sensitive data out of persistent caches. Test a second visit and a deployment with new asset hashes.
- Measure a local WOFF2 font with compatible fallbacks and retained multilingual coverage. Preserve PDF fonts. Inspect bundle sizes before splitting graph, career, research and editing modules. Load infrequently used tools on demand, starting on user intent where beneficial. Avoid a second waterfall on Resume or speculative model calls.

### 3. Give useful feedback throughout a request

| Situation | Proposed behavior |
| --- | --- |
| Immediate actions | Acknowledge the click immediately and prevent duplicate submits. Skip placeholder flashes for fast responses. |
| First analysis | After roughly 200 ms show a stable Results layout with neutral score, qualification and evidence placeholders. Show the same request state on Graphs and Resume. Never show fabricated scores or percentages. |
| PDF upload and extraction | Display actual upload bytes when available, then a separate processing state. Explain long waits and offer cancel, a smaller file or pasted text. Clear passwords. Align client, proxy, body-read and parser limits after testing the full path. |
| Reanalysis and editing | Keep the previous reviewed version visible and marked as updating. Bind exports to the reviewed revision and prevent ambiguous downloads. On failure keep the draft and last valid revision clearly separate. |
| Optional analysis | Return baseline results first. Split out selected slow model calls with revision checks, bounded concurrency and independent failures. Keep edits and valid exports usable. Preserve explicit requests and deployment capability limits. |
| Jobs, role search, salary, writing tips and export | Use local progress, e.g. “Searching roles” or “Preparing PDF”, and reserve space for results. Keep unrelated tools usable. Support retry without re-entering inputs. |

Use matching card sizes, existing colors, static skeletons under reduced motion, decorative placeholders hidden from assistive technology, and one polite live status with `aria-busy` on the working region. After several seconds explain what is pending. Offer cancellation or return to editing. Separate stopping the client wait from confirmed server cancellation. Avoid artificial minimum waits.

### 4. Recover from failures and handle busy hosting

- Normalize failed fetches, malformed responses, offline, timeout, authentication, file size, validation, rate limit and service errors. Show a useful next action beside the relevant operation. Honor `Retry-After`, preserve drafts, avoid automatic upload or analysis replays, and guard against stale, overlapping or out-of-order responses. Give failed route chunks an isolated retry without silently reloading the session.
- Exercise the full app, `/local`, `/guest` and `/review`. Use route fallbacks for genuine page loads. The four main sections use React state and require their own feedback. Test rapid menu taps, background/resume, keyboard focus, zoom, reduced motion, long multilingual documents, protected/scanned PDFs, interrupted downloads and two independent sessions.
- Profile typing, scrolling, large graphs and long match lists before adding memoization or virtualization. Pause offscreen animation. Reduce expensive effects only where traces show a benefit. Preserve printing, browser search and keyboard access.
- Rehearse restricted guest staging with 1, 4 and 8 simultaneous fictional sessions. Measure queue time, memory, parser capacity, throttling across shared proxy peers and cleanup on disconnect. Test cold starts on the selected host. Keep request bounds in place and show a clear busy state when capacity is reached.

### Proposed acceptance targets

Repeat cold and warm production runs at least five times per profile and report medians, range and failures. Use desktop, mobile and the audit’s slow 4G plus 4× CPU profile. Compare with real Android and iOS browsers and production-like HTTPS before calling hosting verified.

- Mobile lab median headline visibly readable within 1.5 s, first successful sample action within 2.5 s and at least 80% fewer static bytes transferred on repeat visits.
- Loaded tab median click to second frame under 100 ms on the slower profile, no routine switch over 200 ms in the test set, no cross-tab jumps, lost drafts, repeated analysis or stale results.
- Every simulated failure reaches a recoverable state. No sensitive content in cache, logs or timing records. Verify export text, clear, back/forward and timeout cleanup.
- After hosting, track aggregate 75th percentile LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 as project targets. Track visible hero time, analysis and export latency, timeouts and error rates separately. Collect timings and coarse operation names only, with no documents, job queries, tokens or session replay.

## Implementation checkpoint — 20 December 2026

21 December form follow-up: all 13 option pickers now have themed accessible popups, consistent field/action spacing and mobile stacking. Values, options, guards and state logic are preserved; lint/type/build and actual keyboard/selection/workflow checks pass. See [evidence](../reports/2026-12-21-themed-selects.md). Local/unpushed; package/lock changed, so the next machine needs `npm ci` after pulling.

21 December disclosure follow-up: shared option-one right chevrons cover all native expandable sections and the sample popup, preserving keyboard/content/handlers. Lint/type/frontend build and desktop/mobile main/guest/review/model/career checks passed. See [evidence](../reports/2026-12-21-right-chevrons.md); local/unpushed.

21 December UI follow-up: analysis notes are scoped to Results; desktop/mobile return navigation and clear behavior, lint/type/frontend build passed. Existing Docker model work is preserved. See the document workspace report; local/unpushed.

21 December model-runtime follow-up: the optional `compose.models.yml` now enables real CPU MiniLM passage retrieval, BERT wording and semantic GAT inference in the same Docker stack, reusing existing weights offline. Windows-path portability and blocking/repeated artifact checks were corrected. All 112 tests, cold/warm API inference, browser model controls, repeat startup and retained core workflows passed; see [acceptance evidence](../reports/2026-12-21-docker-advanced-models.md). Experimental accuracy/role limits remain; changes are local and unpushed on `9a61ac1`.

21 December approved mockup: integrated paired document editors, job-search footer and advanced options with the original Analyze button. Removed the initial Gemma opt-in and automatic review; retained the other tools and model data. Real desktop/mobile input/edit/export and regression checks passed; [acceptance evidence](../reports/2026-12-21-document-workspace.md) records limits. Included in the current authorized testing-branch delivery; verify its remote SHA using the active handoff.

21 December follow-up: the workspace introduction, capability pills, privacy copy and example selector are centered and themed, with a responsive centered dropdown. Focused browser and lint/type/build checks passed. This follow-up is included in the current delivery; the approved mockup supersedes the earlier sample-control placement.

The [theme.md](../context/reference/theme_Career_lense.md) packages the current theme for replication elsewhere, including a verified standalone preview and framework/font guidance. The portable specification keeps the aurora hero-only and desktop tabs centered. No runtime changes are part of this documentation addition.

The landing's general glass/metallic visual theme is applied across existing tools and workspaces. Per the user's clarification, the aurora animation remains hero-specific. All existing features and semantic status colors remain; see [theme verification](../reports/2026-12-20-site-theme.md). Included in the current testing-branch delivery; see the active handoff for remote verification.

Header follow-up: desktop tabs are centered again in both expanded and floating states per the user's latest instruction. The compact mobile menu and floating transition remain; desktop/mobile and actual Chrome zoom verification passed.

The responsive workspace header now transitions from full width to a centered floating surface after scroll, preserving all navigation actions and providing a compact mobile menu. Stable-layout, hysteresis, responsive and actual Chrome zoom checks passed. See [header evidence](../reports/2026-12-20-floating-header.md). This is a new local batch on published parent `f2cef86`.

Screenshot follow-up: the top hero badge is removed, and the preview begins below the first screen with viewport-aware spacing. Five responsive viewport checks and both workspace actions pass; the complete feature set remains available.

The landing hero is refined from the user's visual references: centered headline and serif accent, clear workspace/sample actions, a fictional interactive edit preview and a subtle grid. The existing aurora, metallic buttons and complete workspace remain. See [hero evidence](../reports/2026-12-20-hero-refinement.md) for local checks and screenshots.

The requested aurora/glass treatment is integrated into the existing interface, with metallic primary actions and reusable `components/ui` primitives. This local presentation batch preserves every existing tool and passes responsive, reduced-motion, keyboard and PDF workflow checks. See the [visual report](../reports/2026-12-20-aurora-interface.md).

The paused model-cache repair is complete locally. Explicit optional volume settings preserve the original Gemma cache across testing-project recreations. Real review, concurrent validated PDF export, browser availability and repeat startup passed; see [recovery evidence](../reports/2026-12-20-ollama-cache-recovery.md). Career improvements, landing cleanup, this configuration batch and their evidence are included in the current authorized testing-branch delivery; independent validation and public release gates remain open.

The user requested restoring the original interface and every existing feature. The main route now retains Analyze, Results, Graphs and Resume with career, salary, job imports, OCR, original proposals, model suggestions, print/text export, review queue and experimental controls. Typed claim checks, undo, source-validated PDF export, session clearing and separate AI review are integrated into those tabs. `/guest` retains the simplified layout as an additional view. See [restoration verification](../reports/2026-12-20-interface-restoration.md); it supersedes the initial navigation and public route decisions below.

The [guest workflow batch](../reports/2026-12-20-guest-workflow.md) implements CL-11, CL-12 and CL-13 locally on `codex/testing` based on `57339cd`. It includes conservative claim decisions, a focused guest UI, text/PDF processing, source-bound typed edits, undo, section order, server-validated export and session clearing. CL-14 includes separate local review and a fixed-topic Gemini transport tested with mocks. The restricted Compose package and [full-app runbook](../../deploy/GUEST-APP.md) advance CL-15. The following proposal retains its evaluation and external release goals; local regression evidence does not close independent evaluation or public deployment.

## Challenge entry proposal

Design the competition site for judges and adult working professionals in India. Help a job seeker improve a résumé while keeping each change tied to the source. In 90 seconds a judge should be able to try an exaggeration, see exactly what changed, choose a supported edit and inspect the resulting PDF. A clearer sentence can leave skill coverage unchanged.

The [task register](tasks.md) separates the verified foundation below from the proposed improvements. See the [review of current limitations](../reports/2026-12-20-entry-planning.md) for what the release actually demonstrates. Priorities and targets here are proposals. The organizer's invitation and form determine submission requirements.

**The competition budget is INR 0.** Use existing hardware and services that cannot incur charges. No paid APIs, rented GPUs, domain purchases, automatic upgrades or billable overages. If a limit is reached, show an availability message or continue with the CPU features. Never switch to a paid service.

### Proposed schedule

The entrant reports a **17 January 2027** deadline. Aim to submit with approval on **15 January**. Confirm the organizer's cutoff time, time zone and any earlier milestones. This schedule assumes planning approval in time to begin on 21 December.

| Dates | Work | Ready when |
| --- | --- | --- |
| 21–27 Dec 2026 | CL-00, CL-11, early CL-08 and CL-15 | Check entry terms, trial a free host with fictional inputs, identify reviewers and demonstrate separate quantity and ownership errors on a new bullet. Escalate unresolved access or hosting gaps early. |
| 28 Dec–3 Jan | CL-12, CL-13 and staging | Rehearse upload, analysis, typed revision, correction, PDF and reset on desktop and mobile. Test two guests. Compare the approved revision with text extracted from the PDF and record any rejected useful edits. |
| 4–7 Jan 2027 | CL-14, release preparation | Check optional Gemini eligibility, test the CPU fallback, hand off live checks to the GPU laptop and freeze the evaluation revision and rubric. |
| 8–12 Jan | CL-08, CL-15 | Run held-out and first-time checks. Record failures, correct blocking defects and retest the release. Keep original evaluation results tied to their revision. |
| 13–15 Jan | CL-15, CL-09 | With approval, publish and check HTTPS from another network. Record the 90-second walkthrough, check credits and signed-out links, obtain submission approval and capture confirmation. |
| 16 Jan | Contingency | Recover from broken links, upload issues or organizer feedback. Recheck any changed release before submission. |

If the schedule slips, preserve privacy checks, accurate claims and the rehearsal. Reduce optional scope first. Never treat the target submission date as permission to publish or submit.

### 1. Confirm the entry and start recruiting reviewers

Run CL-00 and CL-08 preparation in parallel. CareerLens is a new challenge project, as confirmed by the owner. The entrant should check the [official page](https://www.geeksforgeeks.org/build-with-codex), invitation and form for remaining eligibility, participation and credit rules, dates with time zone, visibility, recording limits and submission fields. Record which terms are confirmed and where.

Identify two independent labelers, an adjudicator and first-time users early. Agree on data permission and tests before selecting evaluation examples. Reserve the test set before tuning. Continue development with fictional examples while access is pending.

### 2. Prove the claim auditor works beyond the SQL example

Start CL-11 with a second occupation and an unfamiliar bullet. Change only the quantity, only the responsibility, then both. Include a supported wording change and an unfamiliar but plausible paraphrase. Each reason must follow from the source and proposed text. A failed wording rule alone cannot justify an accusation.

| Example against a source describing help with reports for four teams | What a reviewer should see | Action |
| --- | --- | --- |
| Supported SQL reporting for 4 internal teams. | Same role and quantity, with the source highlighted | Offer the approved transformation |
| Supported SQL reporting for 40 internal teams. | Changed quantity | Block the edit and show both amounts |
| Led SQL reporting for 4 internal teams. | Added responsibility | Block the edit and quote the supporting role |
| Led SQL reporting for 40 internal teams. | Both changes | Show both reasons and keep the original |
| A different phrasing outside the safe rules | Needs review, with the limit explained | Keep the original and offer a supported alternative |

Use the checks in [local_rewriter](../../ml/local_rewriter.py) where applicable and preserve the separate approval rules in [rewrite_workflow](../../ml/rewrite_workflow.py). Return a source reference, exact quote, proposed text, changed facts, reason and allowed action. Distinguish skill mentions, applied work and missing evidence. The auditor compares text with evidence in the document. It cannot establish that the original work happened.

Test dates, units, negation, qualifications, ownership, new skills, ambiguous wording, absent quotes and multiple bullets. Revalidate accepted edits against the current source. Reject stale and duplicate selections. A failed check must leave the source intact. Keep earlier tests for the four-team example.

### 3. Put the decision in the judge's hands

CL-12 should lead with one action, such as checking whether a proposed edit changes a fact. Show a job requirement beside its supporting passage. Let the reviewer try an edit before revealing the answer. Explain the difference in text, offer a correction, preview the revision and download the matching PDF. Move the score and optional tools below this decision. Reuse the same language in the full app, README and recording.

**CL-13 will be a working public product.** Visitors and judges use the same analysis, editing and export workflow. Keep the fictional data as a quick start. Let visitors type their own rewrites, compare changes with a source quote, undo or revise an edit, and export the result. Changing the job may change relevance but cannot create experience. Changing the source invalidates old decisions, pending reviews and download links. Support keyboard use, reset, retry and readable errors.

**Proposed design.** Use the existing Next.js and FastAPI application on a CPU host. Keep the [static walkthrough](../../deploy/public-demo/build.py) available as a clearly labeled fallback. It cannot satisfy the live product acceptance check. First trace one new edit through the UI, API, factual checks and export. For example, changing only 4 to 40 must flag the quantity without claiming that responsibility changed. Return evidence and allow correction without losing work. Explain when a harmless paraphrase falls outside the approval rules.

**Guest access and session-only processing.** Visitors can paste a résumé or upload a PDF, add a job description, review edits and download a PDF without signing in. Keep no account or saved history. Explain server processing before upload and remind visitors to download before leaving. Their downloaded files stay on their device.

**Proposed session behavior for CL-13.** Keep working data in the current tab's memory. Start fresh on reload or a new visit. Clear session removes the file, text, results, edits and download links, cancels pending requests where possible and discards any late replies. Clear PDF passwords after use. Never depend on a browser close event for server cleanup.

**Release checks for CL-15.** Use protected staging with fictional documents to test the guest experience. Limit request rates and concurrency for anonymous traffic, allow only required routes and keep model services private. Isolate PDF workers and cap resources and time. Remove transient data on success, failure and timeout. Check cancellation and interrupted uploads. Verify that logs, shared caches and browser storage contain no document content or passwords. Run two independent sessions and confirm neither can access the other's results. Verify cleared data stays gone after a delayed response, reload and back navigation. Publish privacy claims only after verifying these controls on the intended host.

**Public AI preference.** Use the free Gemini API for optional writing suggestions during judging if the deployment qualifies. Keep matching, evidence, edit validation and PDF export on the CPU. Keep full local Gemma review available on the GPU laptop. No API credentials or billing changes are needed during planning.

**Proposed data boundary.** The [local review](../../ml/local_review.py) supplies both documents to Ollama. Keep that path separate. For hosted suggestions, have FastAPI select a fixed prompt from an allowlist. For example, a SQL mention without evidence can trigger a generic question about how to describe SQL work. Show the tip beside the relevant passage inside CareerLens. Gemini never sees the passage. A generic tip cannot approve an edit, add a fact or change the score.

**Conditions for launch.** Google [lists India as a supported region](https://ai.google.dev/gemini-api/docs/available-regions). Before enabling Gemini, check [Google's terms](https://ai.google.dev/gemini-api/terms) against the actual distribution of the guest site, including professional use, countries served and whether anyone under 18 is likely to access it. The intended audience alone cannot establish eligibility. Confirm an unbilled project, a free model and [active quotas](https://ai.google.dev/gemini-api/docs/rate-limits). Keep the key on the server. Limit calls per guest and globally. Keep the CPU workflow available if eligibility is unresolved, the key is missing, the quota runs out or a request fails.

**Verification.** Use fictional records with unique markers for names, contacts, employer, job, password and edits. Inspect mocked outbound requests to prove only the fixed prompt is present, even with arbitrary input. Never pass through visitor headers, identifiers or raw text. Test malformed results, rate limits, timeouts, clearing a session and disabled AI. Record live checks on the verification machine separately. Describe suggestions accurately as general writing guidance.

For an approved export, bind each decision to the current source and revalidate the proposed changes on the server. Reconstruct the accepted revision before rendering. The existing general PDF route alone cannot establish approval. Test altered requests, stale revisions, access across sessions and attempts to export a blocked edit.

Extend [public smoke checks](../../scripts/public_demo_smoke.py) and [challenge tests](../../tests/test_challenge_demo.py). Verify extracted PDF text, allowed product requests, blocked private routes, direct navigation, refresh, back, reset and cross-candidate isolation. Inspect desktop, narrow mobile and keyboard flows. Record actual first-time completion separately from scripted checks.

### 4. Keep the CPU workflow responsive during optional AI review

CL-14 should show baseline evidence immediately when it is ready. Let the user start an optional review and continue editing or exporting. Show pending, unavailable, failed and retry states. Show partial results only if the backend supplies complete individual perspectives. Ignore late responses after a source, job or revision change. Label stale results.

Use simulated delays and failures on CPU. Consider caching only identical fictional requests keyed by scenario, revision, model and prompt version. Label cached responses and exclude them from live timings. On the GPU laptop compare the same inputs and hardware across repeated cold and warm runs. Record baseline availability, time to first useful feedback, total review time, edit latency, errors and device use. Keep the timed demo independent of inference.

### 5. Measure usefulness and errors

CL-08 follows the [independent evaluation protocol](TASK-10-plan.md#independent-validation). Compare keyword matching, the recorded baseline and the candidate revision on the same permitted cases. Report matching and edit outcomes separately. Freeze the rubric and thresholds before testing. Keep public scenarios and development tests outside the holdout.

Proposed targets are at least 50 résumé and job pairs, 100 unsafe edits, 100 useful factual edits and 5–10 first-time users. Aim for zero critical fabrications accepted in the tested set and at least 80% unaided completion. Report counts and denominators, including useful edits rejected. A system that refuses everything fails the usefulness test. If the sample falls short, publish the observed scope and limitations.

Investigate critical failures before release. Add a separate regression case, record the fix and retest on fresh cases where available. Keep original results visible. Avoid accuracy or hiring claims beyond the measured evidence.

### 6. Publish and rehearse the entry

Before committing to a host for CL-15, verify a free HTTPS address, no billable overflow, memory for Next.js, FastAPI and a PDF worker, cold starts, concurrent guest isolation and request timeouts. Record any sleep or capacity limits. If the app cannot run within those limits, report the blocker before changing the scope. The [static runbook](../../deploy/PUBLIC-DEMO.md) covers only the fallback.

Prepare a full application runbook and obtain publication approval. Build the selected revision, check each scenario before deployment and retain the prior image for rollback. From a separate network, verify trusted HTTPS, health, a newly typed edit, intended routes, blocked APIs and PDF content. Record URL, revision, time, environment and failures. Restore the previous image and repeat checks if release verification fails.

CL-09 should make the first README screen useful to judges. Include the tested link, a preview, CPU startup, feature limits, evidence and credits. Credit third-party dependencies and show specific Codex contributions with a problem, engineering decision, relevant diff, failed case and verification. Remove private prompts, logs and candidate data. Verify access from a signed-out browser and repeat the walkthrough on the submission revision. Keep publication and submission approvals separate.

| Proposed recording time | What the judge sees |
| --- | --- |
| 0–10 s | A plausible edit quietly changes a fact |
| 10–25 s | A fictional candidate and job requirement |
| 25–40 s | The original passage and what it supports |
| 40–55 s | The reviewer changes the number and responsibility |
| 55–65 s | Two specific reasons explain the rejection |
| 65–75 s | The reviewer approves safer wording and inspects the PDF |
| 75–85 s | Actual evaluation counts and limitations, if available |
| 85–90 s | Product promise and a verified Codex contribution |

### Competition scope

Focus on résumé optimization and the explicitly requested improvements to existing career recommendations. Interview practice (CL-16) is excluded from this release. Expanded India salary coverage is removed from scope; preserve current salary tools. Keep career roadmaps, new model training and native mobile outside the competition schedule. Existing features stay intact.

Use the 3 January rehearsal to check whether someone can find the supporting quote, understand a rejected exaggeration, apply a useful edit and download an accurate PDF without help. Prioritize errors that invent facts, reject useful changes, leak data or alter exported text. Retest fixes before freezing the evaluation revision. Record any reduction in evaluation scope.

## Verified foundation and original delivery plan

Make CareerLens easy to run and demonstrate its strongest feature in 90 seconds. A reviewer loads a fictional résumé and job description, sees the source evidence, compares a supported edit with an exaggerated edit that the app rejects, and exports the approved résumé. The same walkthrough should work on a CPU with no Ollama model installed. Local Gemma adds a second, optional demo path.

The [task register](tasks.md) assigns each work package to the CPU coding machine, the GPU verification machine, or the entrant. The [gap analysis](../reports/2026-12-19-challenge-review.md) records the baseline findings. The [independent validation plan](TASK-10-plan.md#independent-validation) covers broader research.

## Delivery order

| Phase | Outcome | Tasks |
| --- | --- | --- |
| 0 | Confirm entry requirements and establish the two machine workflow. | CL-00, CL-01 |
| 1 | Run the baseline easily and show the supported edit and rejected exaggeration. | CL-02, CL-03, CL-04 |
| 2 | Improve the quality and presentation of evidence. | CL-05, CL-06, CL-07 |
| 3 | Measure the results and prepare the entry. | CL-08, CL-09 |
| Outside the entry | Keep follow-on career features out of the release schedule. | CL-10 |

Prioritize the baseline launch and deterministic demo. Keep the recognized skill coverage formula documented. Put qualification evidence next to it and consider a composite score only after comparing candidate methods against independent human judgments. Keep the focus on résumé review for job seekers. Additional model training and native mobile can wait. Salary expansion is excluded. Evidence-aware career ranking and its CPU fallback have local development validation; see the [career report](../reports/2026-12-20-career-recommendations.md) for comparison counts and remaining independent evaluation.

## Two machine workflow

| Role | Work |
| --- | --- |
| Coding machine (CPU only) | Clone the [challenge repository](https://github.com/GaneshPaulbudhe/Resume_screen). Use a work branch for implementation and debugging. Run CPU checks such as linting, builds, baseline analysis and mocked model tests as applicable. Push the branch and hand off live model checks as pending. |
| Verification machine (GPU computer) | Fetch the branch in a dedicated checkout and verify the exact commit SHA. Run the baseline acceptance steps and any required live checks with Ollama, Gemma, and the local semantic models. For GPU work, record device use, latency and failures against that SHA. |
| Entrant or maintainer | Confirm submission rules and attribution. Review the recorded results and authorize integration and publication. |

Use the full remote URL `https://github.com/GaneshPaulbudhe/Resume_screen.git` for both machines. Use the dedicated checkout for this workflow so those edits cannot affect a verification result. The current CPU batch uses `codex/testing` as requested by the maintainer. Record the base SHA for a batch or work package. Dependent tasks can start from accepted changes once integrated, or explicitly record the prerequisite commit if work is stacked. Use the actual contributor identities and keep the genuine commit trail.

## Handoff and acceptance

1. The coding machine supplies the task ID, branch, full commit SHA, base SHA, commands run, results, startup and reproduction steps, fixture details, and any required Node, Python, model, or Docker configuration. Any applicable live model check is marked **Pending on verification machine** even when the mocked path passes.
2. The verification machine checks that the remote is correct, the worktree is clean, and the SHA matches the handoff. It records OS, runtime versions, CPU or GPU mode, model availability, acceptance results, and relevant evidence. Any action on a different SHA gets its own result.
3. Failures go back as a reproducible bug report with the task ID, tested SHA, expected result and observed result. The coding machine pushes a fix and shares the new SHA. Retest the new SHA before accepting. If integration produces a different commit, run the release smoke walkthrough there as well.
4. Mark work **Queued → Coding → Pushed → Verified → Integrated**. Use **Needs fix** or **Blocked** with a reason. A push establishes availability for review. Verification requires a recorded run on the GPU verification machine.

Run the baseline first with fictional fixtures. [Start Ollama and initialize the model separately](../../README.md#add-local-gemma). Record cold and warm runs for model related changes. [Warm Gemma through a fictional review](../../README.md#optional-live-ai-segment) before a timed AI segment. Keep credentials, résumé uploads and machine specific environment files local. Upload verification artifacts only through the agreed repository workflow.

## Release criteria

- A clean checkout on this machine runs the baseline without NVIDIA hardware or a model download.
- The scripted example reaches evidence, an edit decision and a PDF export in 90 seconds from a running app.
- An unrelated input prompts a review before displaying headline coverage. Real but unusual résumés have a way to continue.
- The accepted edit keeps the metric and responsibility intact. The exaggerated alternative is explained and excluded from export.
- Record evidence on independent permitted examples and first-time users. Treat the proposed targets as internal goals and publish measured outcomes with limitations.
- Confirm the organizer’s requirements from the entrant materials before submitting. Describe CareerLens as a new project created for the challenge, record genuine contributions and credit third-party dependencies. Add reproducible instructions and proof tied to the final revision.
