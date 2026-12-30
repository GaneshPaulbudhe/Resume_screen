# Task 10C · Results editing and final résumé

Local Docker rehearsal on port 3010 using fictional data. The main workspace keeps content changes in Results and presents the reviewed PDF in Resume. Guest preview also opens separately. No API or storage migration.

- Production Docker rebuild, ESLint and TypeScript passed.
- Chrome Results checks passed for main and guest at 320, 390, 768, 1024 and 1440 CSS pixels. Verified draft preservation, navigation and focus. The pending AI response test used an intercepted request at 390 and 1360 pixels.
- The guided sample passed at 390 and 1440 pixels including blocked claim, correction, acceptance, export and undo.
- All four designs downloaded as PDF and Word in both workspaces. Browser tests exercised multi-page navigation and checked that the downloaded design PDFs matched the rendered response. Print uses the loaded PDF. Chrome automation intercepted the native print call and checked for content on every page of the Classic sample in each workspace. A physical printer and OS print dialog were not tested.
- The first print implementation using the native embedded PDF viewer crashed headless Chrome. Replaced with PDF.js page rendering and retained the print regression check.

Hosted verification, device checks and first-time study remain open. No live AI benchmark repeated for this layout change.

The extended export workflows passed with 24 main and 11 guest attempts, including customization, section order and undo. The main workflow also simulated stale responses, offline failure and quota recovery.

Spacing regression. The AI progress panel originally touched Findings (0 px). After rebuilding the frontend, scripts/browser-edit-visibility.cjs measured 16 px at 1360 and 390 px while waiting and after cancellation, plus 16 px before the desktop editor.
