# TASK-7 — Product polish and competition readiness

**Current active task · Partial** · Started at the owner’s request with T6-08 parked in [TASK-6](TASK-6-plan.md) · Estimated 4–6 focused development days excluding external dependencies.

Prepare the comparison, India-focused job discovery, career cards and demonstration. Follow the [theme guide](../context/reference/theme_Career_lense.md) and extend CL-00, CL-08, CL-09 and CL-12.

[Verification and walkthrough](../reports/2026-12-29-task7.md) · T7-06 and T7-07 passed browser checks. A physical phone and listening pass with a screen reader remain. The public feed approval and submission decisions are separate from local feature testing.

## Work transferred to later tasks

- T7-03 is covered by [TASK-8](TASK-8-plan.md), including PDF preview and mobile checks.
- T7-01, T7-10 and T7-12 are covered by [TASK-9](TASK-9-plan.md), including Results hierarchy, the first-time study and local rehearsal. [TASK-10](TASK-10-plan.md) owns the external walkthrough, signed-out link checks and live release verification.

## Work and acceptance checks

- [x] **T7-02 · Revision comparison (P0)** — Highlight changed words in original and reviewed text, side by side on desktop and stacked on mobile. Support accept, reject and undo.
  - **Verify** — Compare multiple edits, changed section order and restored originals with the exported revision.

- [x] **T7-04 · India job sourcing (P0)** — Implement India and remote eligibility filters, a permitted India source, board attribution, original links and supported imports as described below.
  - **Verify** — Verify an authorized live India listing, location labels, unavailable feed fallback and credential-free fictional examples.

- [x] **T7-05 · Career guidance (P1)** — Display prioritized gaps, reasons, evidence and next steps from Task 5 in expandable role cards.
  - **Verify** — Confirm each action maps to the selected role on desktop and mobile.

- [ ] **T7-06 · Mobile experience (P0)** — Check graphs, document inputs, dropdowns, comparison, current export controls and compact navigation at 320, 390, 768, 1024 and 1440 px.
  - **Verify** — Verify touch use and browser zoom up to 200% with readable controls and no unintended page overflow.

- [ ] **T7-07 · Accessibility (P0)** — Exercise keyboard-only use, focus restoration, screen-reader announcements, reduced motion, contrast and validation messages.
  - **Verify** — Complete sample to download using keyboard and record screen-reader and device results.

- [x] **T7-08 · Visual consistency (P1)** — Apply the established typography, spacing, buttons and chevrons across secondary tools, errors, loaders and policy pages. Keep aurora in the hero.
  - **Verify** — Review responsive screenshots including loading, empty, failure and populated states.

- [x] **T7-09 · Guided demonstration (P0)** — Offer a dismissible sample walkthrough using the real edit validator, preserving manual upload and normal navigation.
  - **Verify** — Run the no-key walkthrough with the existing download. Time the full design selection flow in T9-09.

- [x] **T7-11 · Entry materials (P0)** — Verify current organizer requirements and prepare README, screenshots, architecture explanation, credits, recording and examples of Codex-assisted fixes tied to diffs and tests.
  - **Verify** — Check startup, claims, attribution and fictional examples. Refresh screenshots and verify local links in T9-09.

## India job discovery

Retain Arbeitnow and Remote OK. Normalize provider ID, title, company, location, eligibility, description availability, original URL and attribution. Distinguish India, explicitly India-eligible remote and international listings. Treat ambiguous remote eligibility as unknown. Keep existing salary scope.

Provide [National Career Service](https://ncs.gov.in/) discovery links and evaluate Adzuna India access under the [provider terms](https://developer.adzuna.com/docs/terms_of_service). Check region, permitted display, attribution, caching, costs and full-text rights under Task 3 before enabling a provider. Use link-out and manual entry where import permission is missing. Mark live integration Blocked if permission or coverage is unavailable. Keep fictional Indian examples clearly labeled.

## Timed rehearsal

Prepare this sequence in TASK-7 and verify the complete timing in T9-09.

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

Follow the [sequential delivery rules](plan.md#sequential-delivery) and [task register](tasks.md). Record the tested revision, fixtures, environment, pass and failure counts, unresolved dependencies and retests in a dated [report](../reports/README.md). Use fictional or permitted de-identified cases. Keep private inputs out of Git.

After completion, update the [active handoff](active/TASK.md) for [TASK-8](TASK-8-plan.md).
