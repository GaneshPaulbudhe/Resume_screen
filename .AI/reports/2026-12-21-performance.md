# CareerLens responsiveness audit

21 December 2026 · `codex/testing` · `c210cb0` · [Improvement plan](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/plan.md#responsiveness-and-loading-plan)

Tested the running production frontend and local Docker API on port 3000 using Chromium and the fictional SQL example. No application changes. Public hosting, an actual cellular connection, physical devices and sustained concurrent traffic remain untested. These are diagnostic observations, not population percentiles.

## First visit and reload

At 390 × 844, the simulated slow 4G connection used 1.6 Mbps down, 0.75 Mbps up and 150 ms added latency. The slower CPU profile used 4× throttling. Times start at navigation. A frame sampler read the landing group’s computed opacity. A separate observer recorded the browser’s largest contentful paint (LCP).

| Cache disabled, one run per profile | Browser LCP | Hero at least 99% opaque | Window load |
| --- | ---: | ---: | ---: |
| Local, native CPU | 156 ms | 787 ms | 146 ms |
| Slow 4G, native CPU | 784 ms | 2,978 ms | 3,268 ms |
| Slow 4G, slower CPU | 824 ms | 3,125 ms | 3,303 ms |

With caching enabled in a fresh context, three consecutive slow 4G visits at 4× CPU reached full opacity in **3.63, 3.22 and 3.21 s**. The first 50% opacity readings came at 3.20, 2.79 and 2.78 s. Each visit transferred 570,519 bytes of subresources. The document, scripts and font returned `Cache-Control: no-store`. A fresh load including HTML totaled 578,410 bytes, with 286,589 font bytes and 265,740 JavaScript bytes. See `next.config.js` and `app/layout.tsx`.

The headline counted as painted while its wrapper was almost invisible. With JavaScript disabled the group stayed at opacity 0.001 and there was no fallback message. `components/landing-intro.tsx` starts a 650 ms entrance after client code runs. It mounts again on return to Analyze. Check visible text and first successful interaction separately from LCP.

## PDF upload

Using the main form, upload a Chromium-generated PDF of the fictional SQL résumé padded with whitespace before the cross-reference table, updating its offset. Keep the sample job and default options. Under the simulated 0.75 Mbps uplink, a 3,515,370-byte trial was still pending at 47 s when observation stopped. With a 3,115,370-byte fixture, the same analysis message remained at 8, 25 and 53 s. Chromium reported `net::ERR_CONNECTION_ABORTED` at 62 s. The user saw “Failed to fetch” and an empty Results prompt. The equivalent 3,115,370-byte control without throttling returned HTTP 200 and a score in about 0.88 s.

The advertised 5 MiB maximum needs roughly 56 s of transfer at this upload rate before processing. The API guard in `integrations/request_guard.py` reads a body within 30 s, while the main browser request allows 90 s. A proxy may buffer the upload before that guard starts. The browser received no HTTP status in the failed run, so the precise aborting layer remains unknown. Trace timing at browser, proxy and API before changing limits. Use bounded timeouts, early size feedback, cancellation, actionable retry and a text fallback.

## Navigation and work in progress

Each switch below used an existing analysis. Timing is from a capturing click listener to the second animation frame, a rendering proxy that excludes input delay. It is not a field INP measurement.

| Profile | Graphs | Resume | Results | Analyze |
| --- | ---: | ---: | ---: | ---: |
| Desktop 1440 × 900 | 11 ms | 9 ms | 10 ms | 12 ms |
| Desktop, 4× CPU | 31 ms | 50 ms | 51 ms | 44 ms |
| Mobile touch emulation, slow 4G and 4× CPU | 60 ms | 109 ms | 66 ms | 64 ms |

- The real baseline analysis returned HTTP 200. On simulated mobile the request took 186 ms and the Results heading appeared in the DOM 453 ms after click. The desktop API request took 20 ms. Tab changes did not rerun analysis. Four Resume visits made four capabilities requests from `app/writing-tips.tsx`.
- Type an unsubmitted proposal in Resume, open Graphs and return. The draft reverted. Scroll Resume to 900 px and choose Results. The page retained that offset, leaving the Results heading 670 px above the viewport. See conditional panel mounts in `app/local-workspace.tsx` and state in `app/claim-editor.tsx`.
- In a separate mobile test, holding the analysis request showed a spinner without a live status. Graphs and Resume incorrectly suggested starting analysis. A simulated HTML 503 exposed a JSON parsing error. A simulated disconnect showed “Failed to fetch”. The résumé input survived the failure.
- A 2.5 s scripted scroll at mobile width and 4× CPU had no frame gaps over 50 ms in two normal passes or two temporary passes with aurora motion and selected backdrop filters off. The 95th percentile gap was 14 ms normally and 7 ms with effects paused. This comparison cannot isolate individual effects or establish physical GPU performance.

The [previous Docker test](2026-12-21-docker-advanced-models.md) measured 12.70 s cold and 0.32 s warm with all three optional models on a different fixture. These are historical figures. No new model timing was taken.
