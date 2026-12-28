# TASK-4 — Functional fixes and reliability

**Parked · Partial** · [Verification and retests](../reports/2026-12-27-workspace-reliability.md). Owner moved on to Task 5. The pinned-build retest remains open.

Protect the last usable document through failed operations in both workspaces. Extend UX-01 through UX-05 and CL-11 through CL-13. Start with the [existing browser evidence](../reports/2026-12-21-performance-implementation.md).

**Main components** — app/guest-workspace.tsx, app/local-workspace.tsx, app/job-board.tsx, app/market-tools.tsx and lib/use-private-requests.ts.

## Work and acceptance checks

- [x] **T4-01 · Safe PDF replacement (P0)** — Stage the selected file until extraction and validation succeed. Commit the new source and invalidate dependent state together. Clear pending file and password state on failure.
  - **Verify** — Cancel, corrupt file, timeout and failed OCR preserve text, accepted edits and export. A valid replacement clears old results.

- [x] **T4-02 · Job search consistency (P0)** — Clear obsolete listings and errors on query or source changes. Discard late results even when the response has already arrived and JSON parsing is pending.
  - **Verify** — Delay search A, complete B, then fail C. Only B ever appears for B and C shows a retry action with no stale listings.

- [x] **T4-03 · Salary comparisons (P0)** — Invalidate comparisons on changes to offer, experience, location, benchmark, pay basis or job. Guard asynchronous reference imports too.
  - **Verify** — Edit each field during a delayed response. Obsolete reports and errors stay hidden.

- [x] **T4-04 · Career requests (P0)** — Tie role searches and recommendations to the current résumé, search text and selected occupation codes. Reset obsolete selections.
  - **Verify** — Reverse response order and change target roles while waiting. Display only matching results.

- [x] **T4-05 · AI request lifecycle (P0)** — Reuse existing progress and stop controls. Separate analysis and optional AI cancellation. Explain when stopping the wait leaves server work running. Require explicit retries.
  - **Verify** — Simulate delay, outage and cancellation. Editing and PDF export work throughout. Old feedback stays discarded.

- [x] **T4-06 · Document validation (P0)** — Align messages for empty, large, malformed, encrypted, scanned, unrelated and multilingual inputs. Apply Task 3 password rules and preserve the unusual résumé confirmation path.
  - **Verify** — Exercise text and PDF entry points including an assignment, an unusual valid résumé and a scanned page.

- [x] **T4-07 · Revision integrity (P0)** — Bind accepted edits, template selection, undo and export to one server-validated revision. Invalidate pending decisions when inputs change.
  - **Verify** — Compare exported text with the reviewed revision after undo and reanalysis. Reject duplicate, stale and exaggerated edits.

- [x] **T4-08 · Shared workspace logic (P1)** — Extract common request, revision and validation handling behind the existing interfaces. Keep each operation’s busy state tied to its current request.
  - **Verify** — Run identical scenarios on the main and guest routes. Switching tabs preserves drafts and focus.

- [x] **T4-09 · Recoverable errors (P0)** — Use shared error translation for offline, HTML error bodies, timeouts, quota limits and unavailable tools. Respect retry delays and prevent duplicate submissions.
  - **Verify** — Inject 429, 503, disconnect and malformed responses. Each reaches a usable state without a page reload.

- [ ] **T4-10 · Regression suite (P0)** — Automate the failure cases above with fictional inputs. Cover clear, unmount, two sessions, double clicks and late completion of earlier requests.
  - **Verify** — Pass Python, Node, lint, type, build and desktop/mobile browser checks. Record failures and retests.

## Verification order

Reproduce each suspected issue before changing its implementation. Start with the guest PDF handler, which previously cleared the résumé before extraction succeeded. Capture the expected state before each test and compare it after failure. Explicit Clear session always wins over restoring previous work.

Run the pinned revision locally, including the Docker hosted configuration. The external regression run and shared proxy check belong to [TASK-10](TASK-10-plan.md) and do not block T4-10. Run CPU and mocked tests first. On the verification laptop repeat real scanned PDF extraction and cold and warm AI review and rewriting. Include the no-key guest smoke flow and inspect the downloaded PDF.

## Handoff

Follow the [sequential delivery rules](plan.md#sequential-delivery) and [task register](tasks.md). Record the tested revision, fixtures, environment, pass and failure counts, unresolved dependencies and retests in a dated [report](../reports/README.md). Use fictional or permitted de-identified cases. Keep private inputs out of Git.

After completion, update the [active handoff](active/TASK.md) for [TASK-5](TASK-5-plan.md).
