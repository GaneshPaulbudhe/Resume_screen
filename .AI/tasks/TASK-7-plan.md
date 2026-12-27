# TASK-7 — Product polish and competition readiness

**Planned** · Queued after [TASK-6](TASK-6-plan.md) · Estimated 4–6 focused development days excluding external dependencies.

Finish the complete competition experience, including professional PDF layouts and India-focused job sourcing. Follow the [theme guide](../context/reference/theme.md) and extend CL-00, CL-08, CL-09 and CL-12. Reuse Task 6's checks for final acceptance.

**Main components** — Results, Resume, job board, career cards, PDF export handlers, ml/pdf_export.py, integrations/job_boards.py, README and submission materials.

## Work and acceptance checks

- [ ] **T7-01 · Results hierarchy (P0)** — Lead with the skill coverage, experience and qualification summaries from Task 5. Surface priority actions and expandable evidence.
  - **Verify** — Users can trace a result to a job requirement and an exact résumé excerpt.

- [ ] **T7-02 · Revision comparison (P0)** — Highlight changed words in original and reviewed text, side by side on desktop and stacked on mobile. Support accept, reject and undo.
  - **Verify** — Compare multiple edits, changed section order and restored originals with the exported revision.

- [ ] **T7-03 · Professional PDFs (P0)** — Implement all three visual designs and the preview contract below independently of section-order templates.
  - **Verify** — Verify text, pagination, multilingual output and visual rendering for every style in both workspaces.

- [ ] **T7-04 · India job sourcing (P0)** — Implement India and remote eligibility filters, a permitted India source, board attribution, original links and supported imports as described below.
  - **Verify** — Verify an authorized live India listing, location labels, unavailable feed fallback and credential-free fictional examples.

- [ ] **T7-05 · Career guidance (P1)** — Display prioritized gaps, reasons, evidence and next steps from Task 5 in expandable role cards.
  - **Verify** — Confirm each action maps to the selected role on desktop and mobile.

- [ ] **T7-06 · Mobile experience (P0)** — Check graphs, document inputs, dropdowns, comparison, PDF preview and compact navigation at 320, 390, 768, 1024 and 1440 px.
  - **Verify** — Verify touch use and browser zoom up to 200% with readable controls and no unintended page overflow.

- [ ] **T7-07 · Accessibility (P0)** — Exercise keyboard-only use, focus restoration, screen-reader announcements, reduced motion, contrast and validation messages.
  - **Verify** — Complete sample to download using keyboard and record screen-reader and device results.

- [ ] **T7-08 · Visual consistency (P1)** — Apply the established typography, spacing, buttons and chevrons across secondary tools, errors, loaders and policy pages. Keep aurora in the hero.
  - **Verify** — Review responsive screenshots including loading, empty, failure and populated states.

- [ ] **T7-09 · Guided demonstration (P0)** — Offer a dismissible sample walkthrough using the real edit validator, preserving manual upload and normal navigation.
  - **Verify** — Complete the no-key demonstration within 90 seconds from a running app.

- [ ] **T7-10 · Usability study (P0)** — Give 5–10 first-time testers a goal without coaching. Track assistance, time, device, drop-off and correct PDF contents.
  - **Verify** — Target at least 80% unaided completion. Record actual counts and limitations separately from scripted demos.

- [ ] **T7-11 · Entry materials (P0)** — Verify current organizer requirements and prepare README, screenshots, architecture explanation, credits, recording and examples of Codex-assisted fixes tied to diffs and tests.
  - **Verify** — Check reproducible startup, measured claims, attribution, fictional examples and signed-out links against the release revision.

- [ ] **T7-12 · Release rehearsal (P0)** — Repeat Task 6 performance and rollback checks plus Task 3 privacy checks on the final revision. Verify the full workflow from another network.
  - **Verify** — Record tested SHA, release artifacts, failures, retests and remaining decisions. Track publication and submission separately upon confirmation.

## PDF design contract

Add optional pdfStyle to both reviewed export requests. Omission uses the current renderer. Offer Classic (minimal single column), Professional (subtle rules and strong headings) and Modern (restrained accent colour). Reject unknown styles. Keep existing section ordering independent. Preview and download the same generated PDF blob. Revoke stale preview URLs on change, clear and unmount.

Use selectable text, consistent A4 margins, existing Unicode and Devanagari support, and headings kept with their following content. Test long lines, multipage text, page limits, bullet markers, blank pages and unsupported characters. Compare normalized extracted text against the approved revision and inspect rendered pages. Rebuild layout from reviewed text without promising exact reproduction of uploaded formatting.

## India job discovery

Retain Arbeitnow and Remote OK. Normalize provider ID, title, company, location, eligibility, description availability, original URL and attribution. Distinguish India, explicitly India-eligible remote and international listings. Treat ambiguous remote eligibility as unknown. Keep existing salary scope.

Provide [National Career Service](https://ncs.gov.in/) discovery links and evaluate Adzuna India access under the [provider terms](https://developer.adzuna.com/docs/terms_of_service). Check region, permitted display, attribution, caching, costs and full-text rights under Task 3 before enabling a provider. Use link-out and manual entry where import permission is missing. Mark live integration Blocked if permission or coverage is unavailable. Keep fictional Indian examples clearly labeled.

## Timed rehearsal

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

After completion, record release readiness and outstanding owner actions in the [active handoff](active/TASK.md).
