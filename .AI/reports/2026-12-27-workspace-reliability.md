# TASK-4 verification, 27 December 2026

Local working tree based on `cd1d7c6`. Windows, Chrome, Docker Desktop, hosted configuration on loopback port 3010 without a Gemini key. Private Next development server on 3034 with FastAPI on 8034 for comparison. All fixtures were fictional. No public deployment.

## Regression evidence

- A failed replacement previously emptied the guest SQL example (199 characters to zero) and removed access to the reviewed export on the main route. Both now stage the replacement. Tests check that failed inputs retain the accepted revision and a valid replacement drops old decisions.
- Three delayed market responses previously survived input changes. The private browser checks now delay JSON parsing or file reading for listings, roles, recommendations, offers and benchmark imports. Mocked responses verify invalidation, retry and recovery at 1440 and 390 pixels. No live feed or salary accuracy claim.
- Main browser flow passed at 1440 and 390 pixels on both builds. It exercises stop, immediate retry suppression, checked edit, bad PDF, undo, new PDF and download. Additional draft retention and focus assertions passed on the private build. Guest tests cover cancellation, bad responses, offline errors, clear during upload, late completion and revision export at 1440 and 360 pixels. Browser AI delays and outages were simulated.
- The first development test timed out during hot reload. Repeated hosted tests also timed out on downloads. An independent consent request returned HTTP 429 with Retry-After 60. The guard counts 30 requests per socket peer per minute, so runs through the same proxy can share a limit. Keep independent hosted runs in separate windows. The main desktop rerun passed. Track shared proxy capacity in TASK-6.
- The two-tab test initially raced the confirmation dialog and route handler. Wait for the actual handler before closing the tab. Both isolated hosted runs passed (1440 and 360 pixels, zero failures). A double click on the confirmation started one analysis and closing that tab left the other draft untouched.

## Automated and live checks

- `npm test` passed 138 tests with zero failures. `npm run test:pdf` passed the four-page check. Lint, TypeScript, Docker production build and diff whitespace checks passed.
- Playwright Page functions under `scripts/` are `verify_main_reliability.js`, `verify_guest_reliability.js` and `verify_market_browser.js`. Supply a fresh Chrome context with reduced motion, a page, the origin and viewport width. For the hosted guest suite pass 1440 or 360 as the third argument and leave at least 60 seconds between runs. A combined test run also timed out at upload consent. Use the private build for market tests.
- No-key guest smoke passed. Image-only PDF from `tests.test_auto_ocr.scan_pdf` used real OCR on both upload routes. Extracted and re-exported text included SQL.
- Four live self-hosted Gemma 4 E4B requests returned HTTP 200. Review produced three perspectives in 76.2 seconds cold and 70.8 seconds warm. Rewriting produced one proposal in 16.1 and 3.8 seconds respectively. Model residency was checked between runs. These are single observations on a shared machine before the final client retry and pending-change edits. They do not establish model quality or hosted latency.

## Graphs follow-up

After the main suite, the graph explanation moved inside the populated results view. The rebuilt Docker frontend passed Chrome checks at 1440 and 390 pixels. The explanation was absent before analysis, visible alongside the sample graphs and absent after Clear session. Only the focused browser checks were repeated after this UI change.

## Handoff

Repeat on the pinned release revision before closing T4-10. This is local verification only. TASK-3 launch decisions remain open.
