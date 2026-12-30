# Task 10 • Automatic review on loopback

Tested with fictional inputs on Windows Docker Desktop and Chrome. No public deployment. [Start the judge profile](../../deploy/GUEST-APP.md#automatic-review-on-loopback).

## Routing and recovery

- Analyze returns baseline evidence first. One confirmation covers background review followed by rewriting. Declining retains analysis and editing. Accepting a suggestion updates the document without silently submitting another AI request.
- In the isolated rehearsal on port 3018, Chrome confirmed that each demo request carried only an operation. The live sample review returned Gemini. Its rewrite returned Qwen with gemini_unavailable. The provider failure reason does not establish why Gemini was unavailable.
- In the no-key Docker test, the sample review and rewrite both returned HTTP 200 via Qwen 3 1.7B on two CPUs. Review took 88.92 seconds for three perspectives. Rewrite took 105.05 seconds including queue time when started a second later. The two timings overlap. The approved suggestion retained SQL and four internal teams.
- Without either provider the demo returned baseline. Additional input fields were rejected with 422. Uploaded, pasted and edited documents are restricted to the document service. The separate demo service constructs its inputs from the repository fixture.
- The offline library has 156 fictional patterns with 84 enabled exact transformations. The [privacy experiment](2026-12-30-privacy-experiment.md) found qualification changes on masked text. The preview is advisory and never qualifies an upload for Gemini.

## Checks

207 Python tests and 12 Node tests passed. TypeScript, ESLint, production Docker build and Compose configuration validation passed. The rebuilt guest profile on port 3010 reported healthy frontend, backend, Ollama and Gemini services. A healthy service alone does not prove model availability.

At 390 pixels, the edited guest sample returned HTTP 200 for both self-hosted review and rewrite with no demo call. Chrome passed Results at 320, 390, 768, 1024 and 1440 CSS pixels in both workspaces. With AI declined, all four templates downloaded as Word and PDF in each workspace. Reproduce with Playwright and Chrome using `node scripts/browser-task8.cjs http://127.0.0.1:3010 main guest --exports-only` and `node scripts/browser-task9.cjs http://127.0.0.1:3010`. Use `node scripts/browser-auto-ai.cjs` for the approved fixture and add `--guest --edited` for the private route.

## Limits

The 30-case masking comparison ran offline. Live model parity across all variants, physical devices, public hosting, capacity, external retention and protected host checks remain open. Allow for CPU latency, model outages and free-tier quotas. The judge stack binds to loopback. No authorization to publish or spend is implied.

### Edit visibility follow-up

Rebuilt the 3010 frontend. Chrome passed scripts/browser-edit-visibility.cjs at 1360 and 390 pixels with the fictional sample and an intercepted pending AI request. Verified the pill button, suggestions before manual editing, live word differences, draft retention on cancellation and horizontal fit. This checks UI behavior without live inference. Results regression passed at all five widths in both workspaces. ESLint and diff checks passed.

### Career search spacing

The final frontend rebuild passed. In Chrome at 1360, 390 and 320 CSS pixels, both role inputs had a measured 12 px gap to their left-aligned search buttons. Both buttons enabled after typing and the page fit the viewport. This check did not submit a search. Targeted ESLint passed.
