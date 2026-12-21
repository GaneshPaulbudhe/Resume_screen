# Shared site theme

**Delivery follow-up:** included with the centered header, shared theme and portable `.AI/context/reference/theme.md` in the current testing-branch delivery on parent `f2cef86`. Lint and TypeScript passed again during packaging. Local/unpushed wording below records the original verification time; use the active handoff to resolve the delivery commit and verify the remote. No fresh model benchmark or deployment claim is added.

## Portable theme follow-up

`.AI/context/reference/theme.md` now contains a self-contained source-derived visual specification and runnable dependency-free HTML/CSS/JavaScript example. Its code fences were extracted for verification; syntax, resolved local CSS variables and absence of required repository asset imports passed. Standalone Chromium checks covered 320/390/768/1440 widths without overflow, centered floating header, sample switching, focus, action/reset behavior and mobile Escape dismissal, without page errors. This validates the portable example, not a fresh application deployment. Exact self-hosted Noto Sans rendering is optional and is explicitly distinguished from its system-font fallback. No app rebuild or model test was required for this documentation-only change.

20 December 2026. Branch `codex/testing`, local changes on published parent `f2cef86e561c9e492e69e3f5df2abac55d7fb7bd`. This batch includes the previously unpushed floating-header work and is not committed or pushed.

## Scope

Applied the landing page's general visual language across the existing website: softly tinted glass cards, cool fine borders, subtle inset/drop shadows, rounded controls, metallic primary buttons, consistent heading weight and readable evidence/input surfaces. The user's clarification is preserved: **the animated aurora remains specific to the Analyze hero**. No site-wide animated background, new page wrapper or remote assets were added.

Shared semantic styles and design values live in `app/globals.css`. Explicit classes are applied to the maintained workspace, guest view, review page, typed-edit editor, career/salary/job tools, source evidence and optional model panels. Styling does not depend on runtime DOM mutation or class-substring selectors. Opaque text inputs and document previews stay readable; checkbox/radio behavior, status colors, navigation, layout order and content remain. Review task switches now expose their selected state with `aria-pressed` while keeping the existing handlers.

No new dependencies or backend/model changes were introduced. Existing centered desktop tabs, floating-header behavior and compact mobile menu remain. The standard-library career fallback and all 28 salary references are retained. Expanded salary coverage remains outside scope.

## Verification

- ESLint, TypeScript, native production build and final Docker frontend production build passed. Only the existing frontend service was refreshed.
- Source inspection verified **62 existing JSX event callbacks unchanged across 12 supporting components**, comparing their event expressions with the published parent. The main workspace also retains its analysis/export handlers; its previously added header change is a separate local task.
- Actual main Results, Graphs and Resume screens at 390 and 1440 pixels use the shared theme, with no horizontal overflow or browser page errors. Sample results rendered 16 themed panels, Graphs 10 and Resume 6. Additional Results/guest/review checks passed at 320 and 768 pixels. `/local` still aliases the complete workspace.
- Aurora DOM counts remain zero on Results, Graphs, Resume, `/guest` and `/review`, and one on the Analyze hero (including its `/local` alias). The global theme adds no animation.
- Main workflow: fictional sample analysis, career matching (five results), salary catalog loading (28 options), PDF/text downloads and session clear passed. Extracted PDF and downloaded text exactly matched the source. Print-media inspection still displays the original résumé only; no physical printer was tested.
- Guest workflow: exaggerated quantity/responsibility edit blocked, original red error treatment preserved, safe alternative accepted and reanalyzed, validated PDF downloaded, undo and clear passed. The PDF retained the accepted four-team wording and excluded the blocked forty-team wording.
- Review workflow: blank reviewer guard, keyboard task switching, three job-label checkboxes, progress download/restore and the link back to the main app passed. No new human decisions or training records were created; downloaded test progress remains in ignored temporary storage.
- Keyboard navigation retains visible focus on secondary and metallic PDF actions. Native fields retain opaque white backgrounds and explicit focus styling. Existing reduced-transparency fallback includes themed panels and controls; physical-device/browser-specific rendering remains outside this local check.

Screenshots: [Results](media/site-theme-results.png), [Graphs](media/site-theme-graphs.png), [Resume](media/site-theme-resume.png), [mobile Resume](media/site-theme-resume-mobile.png), [guest](media/site-theme-guest.png), [review](media/site-theme-review.png).

Optional research/model panels have the same explicit theme classes and pass type/lint/build checks, but their unavailable stock-Docker inference paths were not re-run for this visual-only task. Existing model provenance and validation limits remain unchanged. Main app: `http://localhost:3000`.

## 21 December follow-up — centered workspace introduction

Centered only the workspace introduction, capability labels, privacy explanation and sample selector. Added a restrained serif accent, outlined capability pills and the shared glass secondary control. The four sample choices and privacy wording remain intact; document cards stay left-aligned. The dropdown is centered beneath its trigger with a narrow-screen width constraint. `.AI/context/reference/theme.md` mirrors the updated optional introduction styles.

ESLint, TypeScript and the Docker frontend production build passed. Refreshed only the existing frontend service. Chromium checks at 320/390/768/1440 CSS pixels confirmed centered copy/button, no horizontal overflow and all four menu options inside the horizontal viewport. Sample selection populated both document fields and closed the menu at every width; keyboard Enter/Tab/Enter selection also passed. No page errors occurred. These are focused UI checks; no inference benchmark or new deployment acceptance was performed.

Screenshots: [desktop](media/workspace-intro-centered-desktop.png), [mobile with open dropdown](media/workspace-intro-centered-mobile.png). Local/uncommitted on published parent `bc12421`; no push requested for this follow-up.

## Publication follow-up — paired document workspace delivery

The earlier centered-introduction follow-up is included with the approved paired document workspace in the current authorized `codex/testing` delivery on parent `bc12421`. The approved mockup supersedes its earlier sample-control placement. See the [new acceptance report](2026-12-21-document-workspace.md) for final behavior and verification limits. Earlier local/unpushed notes retain their original task-time meaning; use the active handoff for delivery/remote verification.
