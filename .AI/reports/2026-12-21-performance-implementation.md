# Responsiveness implementation and acceptance

21 December 2026. Local changes on published parent `c210cb0`. No publication requested.

## Implemented

- Per-tab scroll and focus navigation with instant restoration. Visited panels remain mounted behind `hidden` so drafts, job searches, career and salary fields, disclosure state and writing tips survive tab switches. Panels mount on first visit. Clear, source revisions and access changes invalidate dependent state. This bounded retention approach replaces the proposed broad state-lifting refactor. Hidden animations pause and hidden controls leave keyboard navigation and the accessibility tree.
- Visible initial hero and anchor, no repeated entrance fade, no-JavaScript message. Smaller WOFF2 font retains all 2,840 mapped characters. Original TTF remains for other consumers. Font compression requires no new runtime dependency.
- Exempt hashed Next static assets from the application-wide no-store header. HTML, APIs, health and exports retain private response handling. Career tool code loads on demand. Offscreen and background aurora motion pauses.
- Shared request status with delayed static skeletons, live announcements, long-wait guidance and cancellation. Graphs and Resume share the pending analysis state. Optional checks and export use compact feedback. Existing local tool loading labels remain. Optional-tip checking and connection failures have distinct messages.
- Baseline analysis arrives before the optional model request, with a separate cancellation/version guard. Optional results merge only their own report fields. Editing invalidates stale optional work. Baseline export stays available while optional checks run. The second call currently uses the existing analysis endpoint, which repeats the inexpensive baseline calculation.
- Upload progress uses actual browser byte events in the full and guest workspaces. Distinguishes sent upload from processing. Upload requests allow 180 seconds and the bounded server body-read window allows 120 seconds. Request size, parser and concurrency limits remain. Cancellation stops client waiting and does not promise server cancellation.
- Reviewed export has progress and duplicate-submit protection. Failed edit preview preserves the previous reviewed output and the proposal. JSON, HTML proxy, offline, timeout and busy errors provide recovery guidance. Rate-limit messages include numeric Retry-After values without automatic replay. Added route loading/error fallback.

## Evidence

Production Docker app with fictional inputs. Slow 4G means 1.6 Mbps down, 0.75 Mbps up and 150 ms latency. Slower CPU means Chromium 4× throttling. Timings are lab samples, not field percentiles.

| Check | Result |
| --- | --- |
| Lint, TypeScript, production Docker build | Passed |
| Python suite | Existing 112 tests passed; two additional bounded slow-upload regression tests passed |
| Request error regression | Four Node tests passed using `node --test tests/request-errors.test.mjs` |
| Cold mobile first contentful paint, five runs | 976, 804, 840, 872, 848 ms; median 848 ms. Hero fully visible without hydration |
| Cold mobile first successful sample, five runs | 2434, 2089, 2108, 2106, 2114 ms; median 2108 ms. A 100 ms probe clicked the fictional example until its textarea populated |
| Repeat visits, four samples after first load | Static transfer 0 bytes versus 424,000 first visit. Total subresources about 6,244 bytes. Reused font/script headers are public, max-age=31536000, immutable |
| Initial transfer | About 430 KB of subresources compared with about 571 KB before. Compressed font on disk 194,228 bytes versus 569,208 original TTF; character map identical |
| Mobile tab rendering, five cycles | 20 click-to-second-frame observations, median 53.5 ms, range 31–162 ms. Measures rendering after event delivery, not field INP |
| Draft and position | Unsubmitted draft survived Graphs/Resume/Results. Resume restored 850 px; first Graphs and Results opened at 0. Capability request count stayed at one |
| Slow PDF upload | 3,115,370 bytes completed HTTP 200 in 33.95 s. Near-limit 5,115,370 bytes completed HTTP 200 in 55.29 s. Byte progress updated during both. Previously the 3.1 MB fixture aborted at 62 s |
| Editing and PDF | Source-preserving edit approved with original bullet marker, reanalysis succeeded, downloaded PDF text contains Supported SQL reporting for 4 internal teams |
| Optional model integration | Real MiniLM, BERT and GAT smoke passed, source preserved, baseline 100. First request after restart 13.16 s, repeat 0.30 s. Separate browser check confirmed baseline ready with export enabled while the selected optional call was held |
| Errors and cancellation | HTML 503 and simulated disconnect gave recovery text, delayed analysis showed three skeletons, Stop waiting cleared busy state and clear removed inputs |
| Layout and routes | No horizontal overflow at 320/390/768/1440. `/local`, `/guest`, `/review` returned 200. Guest PDF extraction returned 200 and populated text |
| Local concurrent API bursts | One request 200 in 32 ms. Four requests all 200 in 12–32 ms. Eight requests had seven 200 in 12–47 ms and one 429 in 34 ms, preserving the capacity bound |

## Limits and follow-up

Hero action follow-up restored the padding, flex and typography classes omitted when the button became an anchor. Browser checks at 320/390/768/1440 confirmed a 12-pixel text/arrow gap, matching vertical centers and no overflow. The action still focuses the résumé input. Lint/type/build passed and the Docker frontend was refreshed. [Fixed action](media/hero-button-fixed.png).

All existing features and the visual theme remain. Work is local and unpushed. Only the existing testing services were refreshed, using all career/model compose overrides. No models or data were deleted. One Docker Hub TLS timeout succeeded on retry. Windows sandbox network isolation required escalated local API checks.

Physical Android/iOS, real cellular service, selected-host cold start, HTTPS, restricted public ingress behavior, sustained multi-user capacity, production cleanup and aggregate field measurements remain pending. The concurrency numbers above cover the existing private stack, not the public host. No new model-quality validation or Gemma generation benchmark is claimed.

The route error fallback retries the affected tree. A catastrophic component failure can still require the user to re-enter affected transient state. Client cancellation does not reclaim an already-running model job. Long-lived production job queues and independent optional subrequests would require further backend work if hosted load justifies them. Skeletons are static and decorative, with no fabricated progress or score. Public publication and hosting acceptance remain separate tasks.
