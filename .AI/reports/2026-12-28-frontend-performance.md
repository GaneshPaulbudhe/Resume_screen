# Browser performance and revision isolation

28 December 2026. Base `617bbe3` with Task 6 changes. Chrome 159.0.8154.113 on Windows, production Docker guest build, loopback HTTP. No external hosting or real mobile device. Run `node scripts/browser-perf.cjs http://127.0.0.1:3017` and `node scripts/browser-perf-tabs.cjs http://127.0.0.1:3017` with Playwright and Chrome installed. Use an isolated guest stack and a fresh quota window.

## Landing and sample

Five fresh contexts per profile, each followed by a return navigation. Timings in ms from navigation start, median (min to max). Element Timing captures the headline. A 50 ms poll attempts the sample action until the résumé text is populated. This bounds automated readiness, not human reaction time. Desktop 1440×900, mobile 390×844. Slow mobile adds 4× CPU throttling, 150 ms latency and 1.6/0.75 Mbps down/up. No failed visits, page errors or horizontal overflow in 30 visits.

| Profile | Headline | Sample ready | Total transferred bytes at capture |
| --- | --- | --- | --- |
| Desktop cold | 84 (80 to 576) | 183 (169 to 684) | 272940 |
| Desktop repeat | 52 (52 to 104) | 123 (120 to 173) | 9733 |
| Mobile cold | 108 (76 to 376) | 221 (166 to 473) | 272940 |
| Mobile repeat | 52 (52 to 64) | 120 (119 to 127) | 9733 |
| Slow cold | 1024 (1008 to 1140) | 2155 (2129 to 2320) | 272444 |
| Slow repeat | 340 (320 to 352) | 469 (454 to 535) | 9733 |

The earlier full-font build transferred 431397 static bytes. The UI subset keeps the original font as a fallback. Final cold static transfer was 263207 bytes including 223662 bytes of JS, repeat static transfer zero. This is a 39% smaller cold static transfer and 100% repeat reduction. Versioned assets were immutable. HTML, health and observed API responses carried no-store. Timings cover resources completed at observation time. Real cellular performance, LCP, INP and CLS require separate field evidence.

## Loaded workspace

The extended fictional sample adds 400 repeated sentences and a skills list. The decoded analysis response was 165885 bytes with 29 résumé nodes. Twenty loaded transitions per viewport cycled Analyze, Results, Graphs and Resume. Two animation frames after activation, desktop median was 11.5 ms (9 to 15), mobile 12 ms (8 to 13). The menu-opening gesture is excluded. The test checked focus, restored editor scroll at 650 px, retained unsaved text, no overflow and no duplicate background analysis. Twelve inserted characters took 11 to 121 ms each on desktop and 6 to 14 ms on mobile by the same two-frame method.

The first repeat-analysis test counted two requests instead of one. The fixed build reused the current unedited baseline and preserved a draft, issued a second analysis only for changed input, and cleared inputs on reload. Optional analysis, uploads and edited revisions bypass this shortcut. The browser retains no cross-session result cache.
