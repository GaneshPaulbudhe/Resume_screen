# Work history

## Deployment phase

### 2 January 2027 · Competition README

- [Local review](../reports/2027-01-02-readme.md) covered the competition video, current screenshots, source map, Codex evidence and the Docker walkthrough through PDF extraction and session clearing. Public playback and release checks remain pending.

### 1 January 2027 · Restricted deployment

- [Owner-only test](../reports/2027-01-01-ubuntu-rehearsal.md#restricted-test-window) started with a 24-hour stop timer. Signed-out requests redirected to Access. Owner confirmed mobile login. External workflow and teardown verification remain open.


### 1 January 2027 · Private Ubuntu rehearsal

- [Gateway and contact checks passed](../reports/2027-01-01-ubuntu-rehearsal.md). Gemini review initially returned 503 through the app. Both operations passed on retry. Five services healthy and tunnel disconnected.

### 1 January 2027 · Private tunnel configuration

- [Authenticated the Ubuntu CLI and configured one named tunnel](../reports/task-1-readiness.md#named-tunnel-preparation). Owner confirmed ingress validation. No route or connector enabled.

### 1 January 2027 · Cloudflare preflight

- [Verified the Ubuntu host](../reports/task-1-readiness.md#ubuntu-preflight), loopback app and cached Qwen. Owner installed cloudflared 2026.12.2. Stopped before login.

### 1 January 2027 · Ubuntu tunnel handoff

Recorded the active domain, dashboard settings and owner-reported billing state in the [deployment guide](../../deploy/CLOUDFLARE.md). Ubuntu preflight stops before login. Tunnel, live restricted Gemini checks and external access remain unverified.

### 1 January 2027 · Competition closeout

Scheduled a reminder for 25 February 2027 and added the [shutdown and billing checklist](../tasks/plan.md#competition-shutdown-and-billing-review). No automatic shutdown or cancellation.

### 1 January 2027 · Gemini-first deployment correction

- Corrected the restricted launcher and [Ubuntu instructions](../../deploy/CLOUDFLARE.md). Masked Gemini review and rewrite are primary. Compact Qwen is fallback. [Gateway results](../reports/2027-01-01-gateway.md) include both live Gemini responses and observed fallback. No host or public change.

### 1 January 2027 · Restricted deployment preparation

- Reviewed the Ubuntu Qwen pass and prepared a separate gateway and optional named connector with no host port mappings. [Isolated rehearsal](../reports/2027-01-01-gateway.md) passed. [Owner guide](../../deploy/CLOUDFLARE.md) covers DNS, Access, approval and rollback. External access remains closed.

### 1 January 2027 · Final Ubuntu Qwen retest

- [Private laptop retest](../reports/2027-01-01-ubuntu-final-retest.md) passed review and rewrite with Qwen in 33.1 s and 33.3 s. The guest smoke and HTTP checks passed. The passing profile remains on loopback. Model tuning is complete and restricted deployment preparation is next.

### 1 January 2027 · Bounded laptop AI

- Added active Ollama socket cancellation, compact laptop review and constrained edit selection. [Rehearsal evidence](../reports/2027-01-01-compact.md) and [one-pass Ubuntu handoff](../../deploy/UBUNTU-CODEX.md). Deployment preparation follows with the passing profile.

### 1 January 2027 · Ubuntu local setup

- [Inspected the Ubuntu host](../reports/2027-01-01-ubuntu-local.md), confirmed Compose configuration rendering and prepared the smoke-test virtual environment. Owner installed host packages and connected AC. Docker socket access remains blocked inside Codex. Owner started the private base and Qwen profiles. Base smoke and scanned PDF extraction passed. The first Qwen review exceeded four minutes and was interrupted, then base was restored.

### 1 January 2027 · Ubuntu handoff

- Added the [fresh-session setup guide](../../deploy/UBUNTU-CODEX.md) for the reported AMD laptop and linked it from the active task. The separate model download procedure still needs a first run on Ubuntu.

### 1 January 2027 · Preflight fixes

- [Verified locally](../reports/2027-01-01-preflight.md) the colleague-name regression, revised permission version, production build, 219 Python tests, 12 Node tests, live Gemini and controlled Qwen fallback with signed acceptance. Added the Ubuntu launcher and isolated resource overlays. Host access remains closed.

### 1 January 2027 · Laptop release audit

- [Audited](../reports/2027-01-01-release-audit.md) source, profiles, official rubric and local Docker behavior. 214 Python and 12 Node tests, lint, typecheck, build and guest smoke passed. Reproduced an unmasked name in an eligible preview offline. No public release.
- [Tasks 1–3](../tasks/plan.md) now prioritize restricted Ubuntu deployment, improvements after host checks, demo, README and evidence pack. Oracle Mumbai is deferred after capacity denial. A runnable release protects the submission window. Earlier hosting decisions below are historical.

### 1 January 2027 · Optional masked Gemini

- Both workspaces support per-preview approval, server-side restoration and Qwen fallback. The default remains private. Enabled the local hybrid profile and verified live Gemini and automatic Qwen fallback with two fictional cases. Restored the Gemini adapter and confirmed health. [Verification and limits](../reports/2027-01-01-hybrid-ai.md).

### 1 January 2027 · Repository status

- CareerLens is a new project created for the GeeksforGeeks Build with Codex challenge. Development branches are `main` and `codex/testing`.
- Verification: `git fsck` clean, remote branch tips matched local tips, and the Python test suite passed (207 tests).

### 1 January 2027 · Challenge requirements and account status

Recorded the [submission rules and open eligibility question](../reports/task-1-readiness.md#competition-check), checked repository visibility and added evidence pack checks. Owner reported Oracle registration. No cloud access, deployment or submission performed.

### 30 December 2026 · Usage counts and Always Free hosting

Added [private usage counters](../tasks/TASK-1-plan.md#private-usage-dashboard) and [dashboard checks](../tasks/TASK-2-plan.md#usage-dashboard-checks) to the plans. Oracle Always Free is the default. Leave trial credits unused and [benchmark Qwen](../tasks/TASK-2-plan.md#hosted-qwen-benchmark) after restricted deployment. No dashboard deployed, benchmark run or credits consumed.

### 30 December 2026 · Oracle recovery planning

Added [free recovery preparation](../tasks/TASK-1-plan.md#oracle-recovery-at-zero-cost) and a [timed hosted drill](../tasks/TASK-2-plan.md#oracle-recovery-drill). Separate reboot, server loss and unavailable capacity. No infrastructure changed or recovery test ran.

Closed the development queue and moved all open release work into [three sequential tasks](../tasks/tasks.md). Task 1 is active. Older task IDs below refer to development history at c67b583.


### 30 December 2026 · Task 1 deployment checklist

Expanded [Task 1](../tasks/TASK-1-plan.md) into nine steps with owners, acceptance checks, recovery instructions and a [readiness record](../reports/task-1-readiness.md). Aligned Task 2 with the approved inventory. Checked documentation links and script references. No new runtime test, provider approval or deployment.

### 30 December 2026 · Task 10 preflight

Activated Task 10 and carried forward the pending Results study. Added a [restricted staging rehearsal](../../deploy/STAGING.md), session quotas, evidence checks and a [verification report](../reports/2026-12-30-task10.md). Mixed OCR concurrency, AI parity, operator decisions and actual hosting remain open.

### 29 December 2026 · Task 9 Results

Both workspaces now link three summaries to evidence and prioritized edits. Desktop pairs actions with evidence. Mobile expands each action in place. Results uses shared gradient panels. Graphs now shows independent, initially collapsed node lists with counts. [Local tests](../reports/2026-12-29-task9.md) include the Docker rehearsal and capacity limit. The [first-time study](../reports/task9-study.md) remains pending.

### 29 December 2026 · Task 8 completed locally

Editable Word export now accompanies PDF in both workspaces. The rebuilt Docker stack passed all 16 template downloads. Both reviewed workspaces now offer Classic by default plus Professional, Modern and Compact, session appearance settings and an exact PDF preview. A tips-only capability check avoids unnecessary inference probes during edits. [Verification](../reports/2026-12-29-task8.md) covers both local production configurations. Task 9 is active. Task 10 retains the live HTTPS check.

### 29 December 2026 · Task consolidation

Closed Tasks 1–7 for tracking at the owner's request. [Original plans](https://github.com/GaneshPaulbudhe/Resume_screen/tree/42a3e6c36d43e020ee432e289e388407c9a27815/.AI/tasks) remain in Git. Moved outstanding decisions, regression tests and device checks into [Task 10](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/TASK-10-plan.md#outstanding-work-from-tasks-17) and set [Task 8](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/TASK-8-plan.md) as next. Historical verification limits still apply.

### 29 December 2026 · Final competition materials

Added [T10-10A and T10-10B](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/TASK-10-plan.md#final-video-and-readme-before-release) as required pre-release work. Capture the stable interface first, then refresh the README around the final video. Task 7 remains active.

### 29 December 2026 · Task 7

Started Task 7 at owner request with T6-08 parked. Added the guided fictional workflow, revision comparison, role-specific practice plans and India job discovery. [Browser and test evidence](../reports/2026-12-29-task7.md) includes the recording and open device checks.

### 29 December 2026 · Cloud feasibility

[Local probes](../reports/2026-12-28-cloud-feasibility.md) verified Arm64 builds and guest text workflows. Emulated OCR exceeded the worker deadline. Gemma timed out on two x86 CPUs. Qwen3 1.7B completed reviews and rewrites with two explicit threads but exceeded the requested qualification count. Both test stacks were removed and the model volumes retained. [Task 10 preflight](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/TASK-10-plan.md#zero-cost-hosting-decision) remains partial pending public feature parity, output quality and native cloud checks. No default model change or deployment.

### 28 December 2026 · Hosting constraint

The owner requires zero hosting spend and full functionality. [Task 10](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/TASK-10-plan.md#zero-cost-hosting-decision) compares options and records the cloud-only requirement, Gemini restrictions, remaining guest feature gaps and preflight checks. The owner ruled out laptop hosting. No host selected or exposed.

### 28 December 2026 · Task 6 local verification

Reduced initial font transfer, reused unchanged baseline results, accelerated skills and career matching, pinned runtime versions and added private aggregate monitoring. [Evidence and hosting options](../reports/2026-12-28-task6.md) include shared quota saturation, slow OCR and Docker recovery. T6-08 remains open pending owner decision.

### 28 December 2026 · Task 5 AI review

The owner requested two GPT-6.2 Sol reviewers at medium effort. [AI ratings and scoring](../reports/2026-12-28-ai-review.md) complete the revised fictional exercise. Task 6 is next. No human validation is claimed.

### 28 December 2026 · Task 5

Started by owner request. Implemented separate skill and qualification evidence, domain duration checks, career retrieval and practice suggestions. [Local checks](../reports/2026-12-28-matching.md) passed. Two offline reviewer packs and a conflict form are ready. Actual ratings remain pending.

### 28 December 2026 · Post-deployment checks

Consolidated real-host acceptance from Tasks 3–9 and earlier UX-07 and CL-15 in [Task 10](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/TASK-10-plan.md). Task 4 remains active for local pinned-revision checks. No deployment or live acceptance was performed.

### 27 December 2026 · Template and Results plans

Scheduled [four résumé designs](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/TASK-8-plan.md) and an [overview-first Results page](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/TASK-9-plan.md). Moved overlapping Task 7 checks and the final rehearsal to their new owners. Task 4 remains active. These are plans only.

### 27 December 2026 · Workspace reliability

Started TASK-4 at the owner’s request. TASK-3 still blocks public release. Protected reviewed revisions during failed uploads, separated AI cancellation, and guarded market results against stale requests. See [checks and remaining acceptance](../reports/2026-12-27-workspace-reliability.md).

### 27 December 2026 · Hosted safeguards

TASK-3 remains active. Implemented permission checks and renewal, hosted PDF restrictions, search privacy, provider gates and policy pages. Added a [launch review and local evidence](../reports/2026-12-27-launch-review.md) and [incident runbook](../../deploy/INCIDENT-RESPONSE.md). Public deployment, owner approvals and external acceptance remain open.

### 25 December 2026 — Sequential roadmap for Tasks 4–7

Added four [queued plans](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/plan.md#sequential-delivery) and 42 acceptance checks to the [register](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/tasks.md#sequential-queue). [TASK-3](https://github.com/GaneshPaulbudhe/Resume_screen/blob/42a3e6c36d43e020ee432e289e388407c9a27815/.AI/tasks/TASK-3-plan.md) remains active. A read-only Python check reproduced both mixed Python/SQL classification cases documented in [TASK-5](https://github.com/GaneshPaulbudhe/Resume_screen/blob/42a3e6c36d43e020ee432e289e388407c9a27815/.AI/tasks/TASK-5-plan.md). Implementation and release testing remain planned.

### 25 December 2026 — making it legal

Set [TASK-3 · making it legal](https://github.com/GaneshPaulbudhe/Resume_screen/blob/42a3e6c36d43e020ee432e289e388407c9a27815/.AI/tasks/TASK-3-plan.md) as the active task across the context index, handoff, plan and register. The checklist builds on local privacy evidence at revision `b41a8d5`. Legal review, implementation and host verification remain pending.

### Standalone project profile for portfolio and résumé tailoring

Created [CAREERLENS_PROJECT_PROFILE.md](reference/CAREERLENS_PROJECT_PROFILE.md) as a portable, self-contained account of Ganesh Paulbudhe's individual project ownership, implemented workflows, architecture, AI/NLP integration, document engineering and delivery work. Includes role-specific achievement IDs, an example résumé entry, interview examples and source-pinned evidence. Metrics retain lab/synthetic limitations; public deployment and live Gemini acceptance remain pending. Checked metric values, source paths, bullet-ID references and Markdown structure against source/reports; no application code changed. Local/unpushed after `b41a8d5`.

### 2026-12-21 — Authorized hosted AI/privacy delivery

Prepared all pending source, configuration, tests, task status, three verification reports and privacy screenshots for `challenge/codex/testing` at `GaneshPaulbudhe/Resume_screen`. Fetched parent `81665ae` matches the local parent. Author/committer are Ganesh Paulbudhe `<ganesh.paulbudhe@gmail.com>`. The [active handoff](../tasks/active/TASK.md) identifies this delivery and the other-machine pull/rebuild steps. Verification remains at 124 Python tests, lint/type, Docker builds and the recorded real/browser workflows. Contact selection and actual public-host acceptance remain pending; no public deployment is claimed. Earlier unpushed markers record prior checkpoints.

### 2026-12-21 — Privacy confirmations and hosted storage checks
Added notices before document inputs and in-tab confirmation before the first analysis, before each guest PDF upload, and before every document AI review/rewrite or fictional Gemini demo request. Native themed dialogs contain keyboard focus, support Cancel/Escape, preserve drafts, and invalidate pending permission on clear/unmount. Configurable public privacy contact is implemented but has no approved address; public launch remains blocked on that input. Updated the policy to describe temporary files, memory, AI caches, diagnostics and limits of clearing a session. Hosted frontend/API and shared AI logs now rotate at 10 MB × 3 files each. Existing model volume retained and AI service reattached to its internal network after recreation. Both previews refreshed. [Acceptance and storage boundaries](../reports/2026-12-21-privacy-confirmations.md). No push or public deployment.

### 2026-12-21 — Hosted AI review, rewriting and disclosure

Connected hosted document AI to the existing model over an internal Docker network. Added a separate fictional Gemini demo, neutral AI labels and privacy disclosures. Verified self-hosted review and approved AI rewrite/PDF with Gemini disabled, the no-provider workflow, and fixture-only Gemini requests in mocks. Repaired a missing dependency regression in historical GraphSAGE. [Evidence and limits](../reports/2026-12-21-hosted-ai-providers.md).

### 2026-12-21 — Hosted build and no-key acceptance

Added server-supplied public-mode UI gates, public backend model-flag suppression and neutral coverage copy. Retained training review navigation per the user's follow-up. Verified the restricted hosted Docker build on port 3010 with no Gemini credentials and the full edit/export workflow. [Evidence](../reports/2026-12-21-hosted-no-key.md). Local/unpushed.

### 2026-12-21 — Testing-branch delivery

Prepared the user-authorized complete batch for `challenge/codex/testing`, preserving the verified parent `c210cb0` without rewriting history. Includes performance work, automatic OCR, hero repair, planning-document relocation, task status and verification reports. Final checks passed 119 Python tests, four request-error tests, ESLint, TypeScript and all documentation links/anchors. Author and committer are Ganesh Paulbudhe. The active handoff identifies the delivery commit and remaining public-host/device acceptance. Earlier local/unpushed entries retain their dated context.

### 2026-12-21 — Planning and theme document relocation

Moved the delivery plan and task register into `.AI/tasks/` and the theme guide into `.AI/context/reference/`. Rebased 73 links within the moved documents and inbound references, including reports and handoffs. Updated `AGENTS.md`, the workspace guide, structure map and README navigation. Verified 388 local links across 64 Markdown documents and 13 anchors into the moved documents, with zero broken targets or anchors. Code-fence counts were preserved and the three old root files are absent. Earlier unpushed application work remains. Documentation changes require no Docker rebuild.

### 2026-12-21 — Automatic scanned-PDF recognition

Enabled bundled OCR by default in Docker and guest uploads. Removed the checkbox, retained native text extraction and fixed OpenCV thread allocation under parser isolation. [Real uploads, offline resource probe and retained models passed](../reports/2026-12-21-automatic-ocr.md). Existing services refreshed, with all earlier performance/UI changes preserved. Local/unpushed.

### 2026-12-21 — Hero action spacing repair

Restored the primary hero anchor’s flex, spacing, typography and padding utilities lost during the performance conversion. Kept the anchor and workspace focus behavior. Lint/type/Docker build passed. Browser checks at 320/390/768/1440 confirmed 12-pixel icon gap, centered arrow, no clipping or horizontal overflow, and click focus on the résumé field. [Screenshot](../reports/media/hero-button-fixed.png). Frontend refreshed in the existing Docker stack. Local/unpushed.

### 2026-12-21 — Responsiveness implementation

Implemented navigation and draft retention, first-paint and cache improvements, compressed font, progressive optional analysis, upload progress/deadlines, skeletons, cancellation and recoverable errors. See [acceptance and remaining limits](../reports/2026-12-21-performance-implementation.md). Verified local Docker and core workflows, including near-limit slow upload and real model smoke. Updated plan/task status. Changes remain local/unpushed.

### 2026-12-21 — Navigation and slow-network audit

Measured the local production app at `c210cb0` with fictional data and simulated mobile network and CPU limits. Recorded [timings, failure cases and limits](../reports/2026-12-21-performance.md) and added [prioritized work](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/tasks.md#responsiveness-work). This pass covered investigation and planning only.

### 2026-12-21 — Themed select menus and form spacing

- Added shared Radix-backed `ThemedSelect` and migrated all 13 option pickers across seven modules. Retained option lists, controlled values, empty selections, guards and state/reset logic. Introduced padded portaled menus, neutral selected/focused rows and consistent chevrons. Added 8-pixel label gaps and responsive 16-pixel field/action gaps, including Writing Tips and Local Wording Suggestions.
- ESLint, TypeScript, Docker frontend build and dependency install audit passed. AST comparison verified all 13 option lists/selection bodies and 80 other event handlers preserved. Browser checks covered keyboard/focus/dismissal, long and cleared choices, all control families, real edit/undo/export and career/salary/job/guest flows. See [evidence](../reports/2026-12-21-themed-selects.md).
- Updated the portable theme with complete CSS/component/dependency guidance. Only the frontend was refreshed; prior model and Results-note work remains. Changes are local/unpushed on `9a61ac1`; another machine will need `npm ci` after an authorized publication/pull.

### 2026-12-21 — Shared right-chevron expandable sections

- Applied the chosen right-chevron style to all 25 summary locations across 11 modules through `DisclosureSummary`. Preserved native details/summary semantics, content, classes and handlers; sample popup follows its existing expanded state. Removed duplicate Advanced analysis/job-search indicator icons and retained their layouts.
- Lint, TypeScript and Docker frontend build passed. Source comparison confirmed 97 existing event handlers unchanged. Browser checks exercised 36 real Results disclosures (including model/career/nested panels), main keyboard/popup/job-search controls, guest/review disclosures, 320–1440 layouts, reduced motion and forced colors. See [evidence](../reports/2026-12-21-right-chevrons.md).
- Updated the portable theme with complete native markup/CSS. Refreshed only the frontend; existing Docker model/runtime and Results-note fixes remain intact. All current changes remain local/unpushed on `9a61ac1`.

### 2026-12-21 — Confine analysis notes to Results

- Moved API warning paragraphs into the Results branch instead of the shared page wrapper. Kept their content/state for return navigation; fixed the note leaking onto Analyze, Graphs and Resume.
- Lint, TypeScript, Docker frontend build and actual sample-analysis/tab-switch checks passed at 1440/390 pixels, including returning to Results and session clear. No overflow/page errors. Evidence is appended to the [document workspace report](../reports/2026-12-21-document-workspace.md#follow-up--analysis-notes-stay-in-results).
- Refreshed only the frontend with the current model override. Earlier model-runtime work is preserved; all current changes remain local/unpushed.

### 2026-12-21 — Three advanced models enabled in Docker

- Added a separate optional CPU inference dependency/mount override to the existing stack. Reused local MiniLM, BERT and semantic-GAT artifacts through read-only mounts, with offline Hugging Face settings. Preserved all services, UI, model/cache data and baseline startup; no retraining or automatic Gemma review.
- Fixed Windows-style manifest encoder paths on Linux without rewriting provenance. Real testing exposed unhealthy status polling from repeated large checkpoint reads; streamed/cached digests by changing file metadata and moved research status work off the event loop. Added four regression cases for portability and cache invalidation plus a reusable API smoke verifier.
- Final 112 tests and Docker build/dependency check passed. All three real reports passed cold (12.70 s) and warm (0.32 s), baseline/source stayed unchanged, health returned in 0.053 s, and browser/retained workflows passed. Repeat startup left only the existing three services healthy with read-only mounts. See [evidence](../reports/2026-12-21-docker-advanced-models.md) for limits and screenshots.
- Updated startup and handoff documentation. Local and unpushed on `9a61ac1`; weights/tokenizers remain ignored. Independent usefulness validation and unsupported GAT job-title coverage remain separate limits, and OCR stays unavailable.

### 2026-12-21 — Document workspace delivery packaged for testing

- User authorized pushing all pending changes. Confirmed branch `codex/testing`, explicit `challenge` remote, repository-local Ganesh Paulbudhe identity and fetched parent `bc12421` matching HEAD. Package includes the approved document workspace, earlier centered introduction, updated documentation/task status, acceptance evidence and six screenshots.
- Retained existing lint/TypeScript/build/browser evidence and its optional-model limits; checked the final diff for whitespace errors. No application code changed during packaging, so no new inference or deployment acceptance is claimed.
- Updated the active handoff with safe next-machine pull and remote-SHA confirmation. Author/committer are selected explicitly for this commit; no history rewrite or global Git configuration changes are required. Confirm the remote ref and GitHub account attribution after pushing. Historical local/unpushed notes below describe their original task time.

### 2026-12-21 — Approved paired document workspace implemented

- Integrated the approved mockup: paired single-surface editors, readable sans-serif text, live word counts, original input modes/keyboard PDF picker, integrated job search/import and native advanced-options disclosure. Kept the original Analyze button exactly; removed only its screen's Gemma opt-in/pill and automatic review dispatch. Retained manually requested review, suggestions, all other tools and model/cache data.
- ESLint, TypeScript, Docker frontend build, PDF regression and 320–1440-pixel browser checks passed. Actual text/PDF analysis, mobile navigation/export, source-exact PDF/text, safe/unsafe edits, undo, graphs, four samples, five career matches, 28 salary references and real job import passed. Fixture-only optional toggle checks and unchanged stock-Docker dependency limits are explicit in [acceptance evidence](../reports/2026-12-21-document-workspace.md).
- Refreshed only the existing frontend. Updated the UI reference, README and task/plan handoff. Local and unpushed on `bc12421`; no public deployment or new inference validation claimed.

### 2026-12-21 — Centered workspace introduction

- Centered the requested workspace heading, capability pills, complete privacy explanation and example selector. Added the shared glass/graphite styling and a short serif accent; retained document alignment, sample handlers and all existing features. Centered the dropdown with a mobile width limit and exposed its expanded state.
- ESLint, TypeScript, Docker frontend build and focused Chromium checks passed at 320/390/768/1440 pixels. Verified no overflow, menu bounds, sample population/closure and keyboard selection; saved screenshots and details in the [site theme report](../reports/2026-12-20-site-theme.md#21-december-follow-up--centered-workspace-introduction).
- Updated the portable theme and UI reference. Refreshed only the main frontend. Local and unpushed on `bc12421`; no model, data or backend changes.

### Testing-branch delivery — floating header, shared theme and portable specification

- Packaged all pending UI changes, `.AI/context/reference/theme.md`, updated task/context records, two verification reports and nine screenshots for the user-authorized `challenge/codex/testing` push. The fetched remote matched parent `f2cef86`; no history rewrite is required.
- Confirmed repository-local Ganesh Paulbudhe author identity and explicit GaneshPaulbudhe challenge remote. Author and committer are selected explicitly for the delivery commit; other projects and global Git settings are unchanged.
- Re-ran ESLint and TypeScript successfully. Prior browser, zoom, production-build and standalone-preview evidence remains in the reports with its original limits. No new model benchmark or public deployment is claimed.
- The active handoff now covers the current delivery and safe next-machine pull. Confirm the containing commit against the remote ref after pushing; historical local/unpushed notes below describe their original task time.

### 2026-12-20 — Portable theme reference created

- Created `.AI/context/reference/theme.md` as a self-contained theme specification with source-derived colors/styles, typography and spacing, hero-only aurora, centered floating navigation, mobile/reduced-motion behavior, complete dependency-free CSS/HTML/JavaScript and optional framework/font integration guidance.
- Extracted its code fences into an ignored standalone preview. Chromium checks passed at 320/390/768/1440 pixels without overflow, including header centering, sample switching, field focus, button/reset behavior and Escape dismissal. Code-fence/JavaScript syntax and self-contained CSS-variable/asset checks passed. System-font fallback is documented; exact Noto Sans metrics require an optional font installation.
- Mapped the file in project context. No application implementation, runtime configuration, model data, commit or push was changed by this documentation task.

### 2026-12-20 — General theme extended throughout the site

- Followed the user's clarification to keep the aurora hero-specific. Applied shared glass/card, border, shadow, input, evidence, heading and metallic/secondary button styles to the main tools, guest workspace, review flow and optional supporting panels. Preserved semantic status colors and opaque document inputs.
- Lint, TypeScript, native/Docker builds, responsive screens and existing workflow checks passed. Verified unchanged supporting callbacks, five career matches, 28 salary references, accurate main/guest PDF content, undo/clear and review progress round-trip. Saved [theme evidence](../reports/2026-12-20-site-theme.md) and screenshots.
- Refreshed only the main frontend; no new dependencies, backend/model changes, additional containers, commit or push.

### 2026-12-20 — Centered desktop tabs restored

- Followed the user's correction to center Analyze/Results/Graphs/Resume in both expanded and floating headers. Moved desktop navigation into the middle of an equal-sided grid; logo and Clear session remain left/right. Retained scroll thresholds, transitions, layout stability and compact mobile menu.
- Lint, TypeScript, Docker production build, desktop centering/no-overlap checks and actual Chrome 100/125/150/200% zoom passed. Mobile order/navigation/menu closure still work. Updated [header evidence](../reports/2026-12-20-floating-header.md) and screenshots. Only the frontend was refreshed; no push performed.

### 2026-12-20 — Responsive floating workspace header

- Added a full-width top header that becomes a centered compact surface at 64 pixels of scroll and expands below 32. Preserved section order, colors, typography and active states; links stay right-aligned. A permanent 80-pixel page slot prevents content jumps. Compact mobile navigation and Clear session share the same floating surface, with disclosure/keyboard/dismissal handling.
- Lint, TypeScript, native/Docker builds and browser checks passed. Seven viewport widths, transition sampling, hysteresis and actual Chrome 100/125/150/200% zoom confirmed centering and no overflow. Mobile analysis/graphs/PDF/navigation/reset preserved the source; see [header evidence](../reports/2026-12-20-floating-header.md).
- Refreshed only the main frontend and restored the browser's original zoom. No new dependencies, backend/model changes, commit or push. Parent publication remains `f2cef86`.

### 2026-12-20 — Complete career, UI and cache handoff packaged for testing branch

- The user authorized committing and pushing all current changes to `GaneshPaulbudhe/Resume_screen` branch `codex/testing` with Ganesh Paulbudhe as author. Confirmed repository-local identity, explicit challenge remote and unchanged fetched parent `da81746`; publication can fast-forward without rewriting shared history.
- Included the career/evidence implementation, hero refinements and screenshots, private-access visibility, cache configuration, UI dependencies and component structure, updated task/plan/context, all four reports and fictional evaluation/regression artifacts. Local `.env`, datasets, model weights, temporary PDFs and raw logs stay excluded.
- Checked recorded career implementation hashes against current source and retained the original evaluation provenance and limitations. The active handoff now gives the next-machine setup and remaining release tasks. This packaging step does not claim a new model benchmark or public deployment; verify the commit and remote ref after the push.

### 2026-12-20 — Hero badge removed and preview moved below the first screen

- Followed screenshot feedback: removed the small top announcement pill and gave the introduction viewport-aware minimum height so the preview begins below the initial screen instead of being partly visible at its edge. Kept the aurora, buttons and all workspace actions.
- Refreshed only the frontend and checked lint, TypeScript, production build and responsive browser placement. Evidence is appended to the [hero report](../reports/2026-12-20-hero-refinement.md). Local and unpushed.

### 2026-12-20 — Landing hero refined from visual references

- Preserved the liked aurora and metallic buttons; added a centered headline with a serif accent, clear workspace/sample actions, an interactive fictional before/after specimen and subtle floor grid. The complete original workspace remains below. Privacy details and capability indicators remain visible there; the original four examples and all tools remain.
- Verified callback behavior, source preservation, sample loading, keyboard preview switching, real analysis, graphs and PDF export with exact source text. Corrected decorative-grid overflow found during responsive inspection. See [hero evidence](../reports/2026-12-20-hero-refinement.md) and the updated [UI guide](reference/UI_COMPONENTS.md).
- Rebuilt only the main frontend; no new dependencies, backend/model changes, extra containers, commit or push.

### 2026-12-20 — Aurora landing, glass surfaces and metallic primary actions

- Integrated the requested aurora reference into the existing Analyze view with restrained glass surfaces and monochrome metallic Analyze/PDF buttons. Preserved all application tools, source content and layout order. Added reusable `components/ui` primitives, shadcn-compatible aliases/configuration, the standard class helper, Motion dependency and a Tailwind 4 adaptation. Updated Docker inputs and lint coverage for the new folder.
- Lint, TypeScript, native/Docker production builds and PDF checks passed. Browser checks covered desktop/tablet/mobile, reduced motion, high-contrast mode, keyboard focus, sample/analysis/graphs/navigation, PDF contents and session clear. Saved [visual evidence](../reports/2026-12-20-aurora-interface.md) and [setup guidance](reference/UI_COMPONENTS.md).
- Refreshed only the main frontend; backend, Ollama and model-cache selection remain unchanged. No extra containers, data deletion, commit or push.

### 2026-12-20 — Resumed and completed Ollama cache recovery

- On explicit user instruction, resumed the paused task. Reconnected the main Ollama service to the intact original `resume-screen_ollama_data` cache; retained the empty testing volume and all data. Added optional Compose volume-name/external settings with safe project-local defaults, example configuration and startup guidance. Local `.env` selects the existing external cache and remains ignored.
- Verified model/API availability, a real three-reviewer response in 148.26 seconds, accepted-edit PDF export in 0.05 seconds while inference remained pending, enabled browser model controls and repeat startup retaining the same container/cache. Ollama reports partial CPU/GPU processing on the RTX 4050. All three main services remain healthy; no downloads, volume deletion or additional containers. See [recovery evidence](../reports/2026-12-20-ollama-cache-recovery.md).
- Career improvements, landing cleanup and all associated source/docs remain local, uncommitted and unpushed. Broader independent validation and public deployment are still separate pending tasks; salary expansion remains excluded.

### 2026-12-20 — Hide optional access controls on the landing page

- The user requested a clearer landing page. The main workspace now renders Private deployment access only when `/health` explicitly reports `authentication_required: true`. The token field, in-memory handling and session clearing remain available for protected deployments.
- Lint, TypeScript and the frontend Docker production build passed. Rebuilt only the frontend. Browser checks verified the section is absent on the normal local page at desktop 1440/mobile 390 widths, appears for a mocked protected-backend health response, retains its password input and clears with the session. Neither width overflowed. No backend authentication configuration, Ollama volume or remote branch was changed; the paused cache-mount issue remains pending.

### 2026-12-20 — Career recommendations improved; salary expansion removed from scope

- Added full-catalog IDF retrieval and bounded essential-skill evidence to optional MiniLM career ranking. Split activity excerpts, skill mentions, learning-only statements and missing evidence; retained source quotes, target/current role selection and the separate historical GraphSAGE explorer. Work activities inform retrieval; tenure and credentials remain unverified.
- Added a standard-library CPU fallback and a read-only public-catalog Compose override, so the existing main Docker stack can offer career matching without new ML dependencies. Rebuilt the same frontend/API/Ollama services and preserved all existing features, models and data.
- Compared the frozen original retriever, hybrid and CPU fallback on 12 fictional development cases, checked source/learning/contact invariants and exercised the full browser flow. Recorded [career evidence and limitations](../reports/2026-12-20-career-recommendations.md).
- Removed expanded India salary coverage from active plans and pending scope as requested; the existing 28 references, salary API and benchmark import remain. No commit or push was requested or performed for this batch.

### 2026-12-20 — Complete testing-branch handoff prepared

- The user authorized committing and pushing the complete implementation to `GaneshPaulbudhe/Resume_screen` branch `codex/testing` with Ganesh Paulbudhe as author. Confirmed repository-local author and committer settings and fetched the challenge branch before preparing the commit.
- Bundled restored-interface improvements, updated task/context status, all three verification reports and their screenshots, deployment/evaluation tooling and the existing project-local skills resources with their licenses/notices. Ignored environment files, model weights, datasets, temporary artifacts and local backups remain outside the handoff.
- Refreshed the next action for the CPU coding machine. Functional evidence remains tied to the recorded working-tree checks on base `57339cd`; this publication step changes documentation and records those results without claiming a new GPU benchmark or public deployment.

### 2026-12-20 — Extra verification runtimes cleaned up

- At the user's request, stopped and removed the four temporary verification containers and stopped the native verification servers. Retained the main `careerlens-testing` frontend, API and Ollama, all healthy at the normal ports.
- Confirmed all 64 original Docker volumes and every verification image remain, along with the cached Gemma model. The main app passed smoke and reviewed-PDF checks before deletion and browser analysis/download/reset afterward. Recorded [cleanup evidence](../reports/2026-12-20-runtime-cleanup.md). No application source, model assets or unrelated project containers were removed.

### 2026-12-20 — Original interface restored with integrated improvements

- Followed the user's correction to retain the complete original interface. Restored Analyze, Results, Graphs and Resume at `/`, with `/local` as an alias and the existing review queue at `/review`. Preserved the simplified UI separately at `/guest`.
- Integrated typed claim decisions, accepted-edit undo, original proposals and templates through a shared server-side reviewed reconstruction/export path. Preserved signed local Gemma/T5 suggestions, text download, Print, model panels, graphs, job imports, career tools, salary tools and OCR controls.
- Added cancellation/reset to the restored flow and child tools. Separated status requests from document cancellation and fixed duplicate React component keys found during browser checks. Both existing upload routes and the newer guest extraction now share the parser resource bound.
- Recorded actual model availability, live feeds, runtime and browser verification in the [restoration report](../reports/2026-12-20-interface-restoration.md). Independent validation and public HTTPS deployment remain open. No remote mutation was authorized or performed.

### 2026-12-20 — Guest résumé workflow implemented locally

- Implemented a general conservative claim auditor, stateless source-bound preview/export and focused guest UI on `codex/testing` based on `57339cd`. Preserved the prior tools at `/local` and retained the existing untracked `skills/` folder.
- Added session clearing/stale-response rejection, typed-edit decisions, undo, section ordering, restricted public routes, shared traffic bounds, single-parser memory/time limits and a separate restricted CPU Compose package. Added a generic fixed-topic Gemini transport gated off until eligibility/free configuration and live verification.
- Verified 94 Python tests, lint, production builds, PDF checks, local Docker/browser workflows, privacy samples and separate successful cold/warm Gemma requests while export stayed usable. Recorded actual scope and timings in the [guest report](../reports/2026-12-20-guest-workflow.md). No external deployment or independent accuracy study was performed.
- Prepared the full-app deployment/rollback runbook and aggregate evaluation tooling. The guest Docker app remains on loopback port 3010. Restored repository-local author configuration to the previously requested Ganesh identity and selected the existing challenge remote for future testing-branch pushes. No commit or push was made.

### 2026-12-20 — Challenge entry planning

- Preserved the current local/GPU release on remote branch `archive` at `4e3175bc0a6424c4e74c6076f6c08c28ec5d4e14` before committing the improvement plan on `codex/testing`. The entrant authorized both pushes. This batch changes documentation only.

- Removed CL-16 from the competition release at the entrant’s request. The 3 January rehearsal now checks useful edits, unsupported claims and exported PDF text.

- Recorded the entrant-reported 17 January 2027 deadline and proposed 15 January submission target. The official cutoff time and time zone remain open.

- Recorded the competition audience of judges and adult working professionals in India and the zero-spend constraint for inference and hosting. Free Gemini suggestions are preferred for judging subject to eligibility. The proposed prompts exclude visitor content. No integration, provider test or billing change occurred.

- Updated CL-13 after the user selected a working public product. The fictional example remains a quick start. The user chose no login and session-only processing. CL-13 and CL-15 now cover clearing work, temporary data cleanup and isolation between visitors.

- Added proposed CL-11 through CL-16 and expanded CL-00, CL-08 and CL-09. Updated the handoff and evaluation targets. The [planning review](../reports/2026-12-20-entry-planning.md) distinguishes existing behavior from proposed changes. No runtime changes or new evaluation results.

### 2026-12-20 — Public reviewer demo prepared

- Built a static CPU package from the real fictional-example analysis and edit workflow. Verified the isolated service, evidence and PDF at desktop and mobile widths. Recorded the [deployment preflight](../reports/2026-12-20-public-deployment-preflight.md) and host handoff.

## 2026-12-20

- Separated Ollama startup and model initialization, resolved npm audit findings, and documented the baseline and warm model demo paths. See the [release fixes report](../reports/2026-12-20-release-fixes.md) for verification and GPU acceptance steps.

- Made local model startup optional in Docker. Added the fictional SQL edit walkthrough, document suitability warnings, qualification evidence and capability controls.
- Exercised the native CPU workflow and documented the outstanding live model, cross-machine and independent checks. See the [CPU challenge batch](../reports/2026-12-20-cpu-challenge.md).


### 2026-12-19 — Challenge readiness review

- Reviewed public commit `e746442` against the event page and traced the example, scoring, rewrite and setup paths in source. Recorded the [findings](../reports/2026-12-19-challenge-review.md) and made [challenge readiness](https://github.com/GaneshPaulbudhe/Resume_screen/blob/42a3e6c36d43e020ee432e289e388407c9a27815/.AI/tasks/TASK-2-plan.md) the primary plan. Runtime and user studies remain pending.

### 2026-12-19 — Repository layout and AI context

- Added the project context, evidence index, and a handoff for pending validation. Organized Dockerfiles, Python manifests, and the retired generator by purpose.
- Evidence and verification scope are recorded in the [layout verification report](../reports/2026-12-19-layout-verification.md).
- Consolidated all six documents from the top-level docs folder under context references and history. A follow-up check resolved 106 relative Markdown links and section anchors.
- Recorded the Build with Codex challenge in AGENTS.md and revised the README for reviewers. Preserved API and reproducibility details in the [developer reference](reference/DEVELOPER_REFERENCE.md).

## 2026-12-30 · Task 10 automatic review

Implemented evidence-first review and rewriting with confirmation, sample-only Gemini, Qwen fallback, offline writing patterns and an approximate privacy preview. Updated Docker and added regression checks for fixture isolation and edited documents. [Local evidence and remaining limits](../reports/2026-12-30-automatic-ai.md).

Task 10 follow-up. Moved suggestions ahead of manual editing and kept automatic suggestions running during draft changes. Added desktop and mobile checks in scripts/browser-edit-visibility.cjs.

Task 10 follow-up. Both career role searches now use an explicit grid gap. Verified the rebuilt frontend on desktop and mobile. See the [local report](../reports/2026-12-30-automatic-ai.md).

[Task 10C](../reports/2026-12-30-results-resume.md) · Moved content editing to Results and made Resume preview-first. Added print and navigation regression checks.
