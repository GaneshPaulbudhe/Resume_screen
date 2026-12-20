# GPU acceptance for the CareerLens release fixes

Tested the clean `codex/testing` checkout at [`ccb8b285081c4b717f6bdd8baad7427d4592122e`](https://github.com/GaneshPaulbudhe/Resume_screen/commit/ccb8b285081c4b717f6bdd8baad7427d4592122e) on December 20, 2026. Used Windows, Docker Desktop, an NVIDIA RTX 4050 Laptop GPU with 6,141 MiB VRAM, and fictional inputs.

## Docker and baseline

- Rebuilt and started frontend and backend with `docker compose -p careerlens-testing up -d --build --wait`. The Next.js 16.5.3 production build and TypeScript checks passed. Both services reached healthy status with Ollama stopped.
- Through the frontend proxy, verified applied SQL evidence, missing leadership, protection of the four-team claim, rejection of the exaggerated edit, zero change in skill coverage, and the accepted wording in extracted PDF text.
- Assignment text, a pasted job listing and an assignment PDF triggered input review. The conventional résumé, nontraditional résumé and explicit override were accepted.
- Desktop and mobile browser walkthroughs passed at 1280 and 390 px. Both downloaded the PDF and fit the viewport. The scripted runs took 0.54 s and 1.18 s from an open page, excluding human reading time.
- All three new readiness tests passed on the Windows host.

## AI startup

- The AI profile successfully waited for Ollama on its own. The explicitly started initializer exited successfully twice and reported that `gemma4:e4b` was installed both times. The run used the existing model cache mounted read-only. It did not exercise a fresh model download.
- Ollama 0.21.1 showed an empty model list before the first live request. The earlier failure caused by waiting on the completed initializer did not recur with the split startup.
- The first live request passed through the frontend proxy and returned three reviewers in 51.64 s. The full smoke run took 53.10 s. Ollama logged 11.56 s for runner startup, CUDA detection and 42 of 43 layers offloaded. Its process report showed 67% CPU and 33% GPU at an 8192-token context. A host sample showed 3,509 MiB VRAM in use.
- The warm request returned the three reviewers in 44.99 s. The full smoke run took 46.26 s. Text, PDF extraction, accepted edits, zero coverage change and PDF font requests passed on both runs. The cold review was faster than the earlier 138 s measurement at `5042d06`. These are observed durations from different runs and do not establish a speed improvement from the release changes.

## Live edit and remaining work

- The desktop browser returned three reviewer perspectives in 45.11 s and generated one accepted candidate and rejected one in 6.72 s. After selection and reanalysis, the preview retained four internal teams and showed zero coverage change and the stale-review notice. The revised PDF downloaded successfully (15,639 bytes). No browser page errors occurred.
- No blocking defects were reproduced in the requested workflows. Pre-warm the model if a live AI segment is timed. Fresh uncached model download, independent quality evaluation, first-time user timings, and entrant or submission decisions remain outside this run.
