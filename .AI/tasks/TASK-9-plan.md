# TASK-9 · Results experience redesign

**Implemented locally · Study carried into T10-00A** · Follows [TASK-8](TASK-8-plan.md) · Estimated 4–5 focused development days excluding study recruitment and external acceptance.

Help a first-time user answer three questions in order. How well does my résumé match? What needs attention first? Where can I check or improve it? This task takes over T7-01 and the final study and rehearsal from T7-10 and T7-12.

**Main components** · Results in the main workspace, guest analysis summary, shared evidence disclosures, Resume editor, career and salary tools. Follow the [theme guide](../context/reference/theme_Career_lense.md).

[Local results and limitations](../reports/2026-12-29-task9.md) · [First-time study sheet](../reports/task9-study.md)

## Work and acceptance checks

- [x] **T9-01 · Overview first (P0)** · Show one Results heading and three linked summaries for skill coverage, experience evidence and qualifications. Reuse [Task 5](../reports/2026-12-28-matching.md) counts and reasons. Give each a plain-language label, denominator and link to its evidence.
  - **Verify** · Counts agree with the detail rows after edits and undo. Unavailable coverage is distinct from zero. Explain that coverage measures recognized job skills and cannot predict hiring.

- [x] **T9-02 · What to improve next (P0)** · Show up to three distinct actions using the priority rules below. Each names the issue, why it matters and the next action. Put the highest priority first and let users see all remaining findings.
  - **Verify** · Strong, weak, ambiguous and no-match fixtures give consistent priorities. No filler actions or invented experience appear.

- [x] **T9-03 · Evidence in context (P0)** · Open the relevant row from a summary or action. Keep the exact job wording, résumé excerpt when available and reason together. Allow comparisons with multiple rows open. Explicitly label missing evidence and uncertainty.
  - **Verify** · A user reaches supporting evidence within two interactions and can return to the originating control without losing their place.

- [x] **T9-04 · Organize secondary tools (P0)** · Use the grouped layout below. Inventory existing features and their visibility rules in both workspaces before moving them. Keep the guest flow compact and preserve deployment-specific permissions.
  - **Verify** · Every existing tool remains reachable where enabled. Baseline findings remain visible without AI. Opening a section alone never sends documents to AI.

- [x] **T9-05 · Connect actions to editing (P0)** · Open the relevant editable passage in Resume or the guest editor, using current revision and source references. Provide paths to review qualifications, correct extracted text, inspect graphs and explore roles.
  - **Verify** · Start an edit within two interactions. Preserve drafts, scroll, focus and open sections on return. If the passage is ambiguous or obsolete, open the editor for manual selection without changing text.

- [x] **T9-06 · Loading and recovery (P0)** · Reserve space for the overview skeleton. Show baseline results as soon as available. Keep optional progress, stop, errors and retries near the affected tool. Keep input warnings and correction steps visible before scoring.
  - **Verify** · Empty, pending, rejected, partial, offline, stale AI, quota, reanalysis and cleared states show only relevant information. Late responses cannot restore old feedback.

- [x] **T9-07 · Responsive and accessible layout (P0)** · Use three columns on wide screens and compact stacked rows on phones. Retain the floating navigation, right chevrons, metallic primary action and hero-only aurora. Respect reduced motion.
  - **Verify** · Check 320, 390, 768, 1024 and 1440 px and 200% zoom. Verify touch, keyboard, screen-reader announcements, visible focus below the sticky header and status labels independent of colour.

- [ ] **T9-08 · First-time usability study (P0)** · Give 5–10 first-time users a fictional résumé and a job. Ask them to explain the result, find the most important gap, inspect the supporting text, make a supported edit and export a chosen design without coaching.
  - **Verify** · Target 80% unaided completion, understanding within 10 seconds and identifying a priority within 20 seconds. Report observed times, counts, help, device, drop-off and PDF correctness. Record untested outcomes as pending.

- [x] **T9-09 · Local competition rehearsal (P0)** · Run the [Task 7 walkthrough](TASK-10-plan.md#timed-rehearsal) with the final screens and all four designs available. Refresh submission materials. Repeat the local Task 6 and Task 3 checks on the release revision. Hand external verification to [TASK-10](TASK-10-plan.md).
  - **Verify** · Complete the no-key walkthrough within 90 seconds. Record the SHA, release artifacts, local Docker results, failures, retests and unresolved owner decisions. Track submission and publication separately.

## Reading order and interactions

1. Show the three summaries together. Keep important warnings, their meaning and the next action visible without opening another tab.
2. Show **What to improve next**. Rank required qualifications with missing or uncertain evidence first, then required skills with mentions alone, supported wording improvements and preferred gaps. Merge duplicate findings and use job order to break ties. When nothing needs attention, offer review and export.
3. Let the user open **Skills and qualifications**, **Résumé feedback**, **Job wording**, **Career and salary** or **Advanced analysis**. Use short section summaries and descriptive links. Put matched excerpts, gaps and qualification checks together. Group structure and reviewer feedback with optional AI review. Keep job wording findings distinct from candidate feedback. Preserve career, salary, semantic and experimental tools with their limitations.
4. Keep the original top-level navigation. Preserve the guest editor and download controls in place. Use existing data and Task 5 summaries without changing scoring, consent or export APIs. Reset obsolete selections on a new revision or Clear session.

The design hypothesis is that users can compare summaries more easily on one page and open only the supporting detail they need. [GOV.UK guidance on tabs](https://design-system.service.gov.uk/components/tabs/) flags comparison and first-use difficulties. Its [accordion guidance](https://design-system.service.gov.uk/components/accordion/) advises keeping essential content visible. Test this choice with real users in T9-08. Use manual observation with fictional data and aggregate results, without adding session recording.

## Handoff

Follow [sequential delivery](plan.md#sequential-delivery) and the [task register](tasks.md). Attach dated [evidence](../reports/README.md) for browser checks, user observations and release rehearsal. Record local readiness, the revision awaiting deployment and unresolved launch gates in the [active handoff](active/TASK.md). Task 10 is active for local preflight. T9-08 remains pending by owner request. Task 3 clearance and Task 10 staging checks remain required for public access.
