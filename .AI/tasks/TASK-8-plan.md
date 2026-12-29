# TASK-8 · Résumé template studio

**Implemented · [Verified locally on 29 December 2026](../reports/2026-12-29-task8.md)** · Deployed HTTPS acceptance stays with Task 10.

Let users see how their reviewed résumé will look before downloading it. Extend the existing Resume tab and the guest workspace’s reviewed document section. This task takes over T7-03. Follow the [theme guide](../context/reference/theme_Career_lense.md).

**Main components** · Main and guest workspaces, shared template chooser, reviewed PDF routes, `ml/pdf_export.py` and PDF tests.

## Work and acceptance checks

- [x] **T8-01 · Four design choices (P0)** · Add a Choose template control and a labelled radio group with four thumbnails generated from the same fictional résumé. Show the selected design and a one-line description. Keep Section order separate.
  - **Verify** · Each design is identifiable by name and keyboard selectable. Switching designs preserves section order, accepted edits, pending edits and scores.

- [x] **T8-02 · Reviewed PDF generation (P0)** · Extend both reviewed export routes using the contract below. Apply visual styles only after server validation. Reuse the existing renderer, font checks and pagination limits.
  - **Verify** · Both routes accept all four styles, reject invalid settings and still serve old requests. Changing appearance makes no analysis or AI requests.

- [x] **T8-03 · Preview and download (P0)** · Place the gallery beside a paginated preview on desktop. On phones use a two-by-two grid and full-screen preview with back, page count and zoom controls. Offer a direct download if inline viewing fails.
  - **Verify** · Preview and download use identical PDF bytes. Returning from preview restores selection and focus. A plain download still works without opening the gallery.

- [x] **T8-04 · Appearance controls (P1)** · Offer preset accents (ink, navy, teal), heading fonts (sans or serif) and spacing (compact, standard or comfortable). Use bundled fonts with existing script fallbacks. Reset restores the selected design’s defaults.
  - **Verify** · Settings apply only in this session, survive tab switches and reset on Clear session. Text download stays unchanged.

- [x] **T8-05 · Safe preview lifecycle (P0)** · Render only the selected style on demand. Debounce rapid changes, cancel obsolete requests and show progress. Reuse a matching preview for download. Keep a failed selection separate from the last valid preview.
  - **Verify** · Delayed responses, offline errors and quota limits cannot substitute an older PDF. Retry works, and clearing or replacing a résumé removes the old preview.

- [x] **T8-06 · Document fidelity (P0)** · Preserve selectable text, consistent A4 margins, heading placement, bullets, reading order, Unicode and Devanagari support. Keep headings with their following content. Reflow long lines and avoid blank trailing pages.
  - **Verify** · Compare normalized extracted text with the approved revision and inspect rendered pages for every style, including long names, URLs, short and multipage documents, unsupported glyphs and the page limit.

- [x] **T8-07 · Cross-workspace acceptance (P0)** · Exercise the complete sample, edit, preview, undo, reorder, download and clear flow locally on both hosted and private builds without an API key. [TASK-10](TASK-10-plan.md) repeats the export check over deployed HTTPS. Include guest and main routes.
  - **Verify** · Record browser checks at 320, 390, 768, 1024 and 1440 px, keyboard navigation, 200% zoom, preview errors and downloaded file inspection.

- [x] **Editable Word export** · Both workspaces passed the local Docker download check for all four designs in DOCX and PDF. See the [verification report](../reports/2026-12-29-task8.md#docker-retest-after-word-integration).

## Gallery

| Design | Appearance | Best suited to |
| --- | --- | --- |
| Classic | Minimal single column, black text, standard spacing | General applications |
| Professional | Bold section headings and fine dividing rules | Formal and corporate roles |
| Modern | Restrained accent headings and an open page layout | Technical and project-focused résumés |
| Compact | Tighter paragraph spacing with readable type | Longer work histories |

Use one column throughout for predictable reading order. Keep the current layout as Classic. Show how the reviewed text will be typeset without promising to reproduce uploaded formatting, fit every document on one page or guarantee ATS acceptance.

## Export and state contract

Add optional `pdfStyle` (classic, professional, modern, compact) and `pdfOptions` (accent, headingFont, spacing) to POST `/api/export-reviewed` and POST `/api/workspace/export`. Omission preserves current output. Validate presets server-side, reject unknown options with 422 and keep the PDF response format. Keep `template` for existing section ordering. Use the same local renderer for all styles.

Key the in-memory PDF by reviewed revision, style and options. If edits are pending, explain that the preview shows the last reviewed revision and link to reanalysis. On a failed style change, label any retained same-revision preview and require retry or explicit return to its design before download. Revoke object URLs on replacement, revision change, clear and unmount. Keep document content out of persistent storage and third-party preview services.

## Handoff

Follow [sequential delivery](plan.md#sequential-delivery) and the [task register](tasks.md). Record the tested revision, fictional fixtures, rendered output checks, failures, retests and limits in a dated [report](../reports/README.md). Update the [active handoff](active/TASK.md) for [TASK-9](TASK-9-plan.md) only after acceptance.
