# CareerLens release fixes

Base revision `e25d6b76e0b0d5a41d470ccc505b325d55beae70` on `codex/testing`. The [GPU verification at 95aac00](2026-12-20-gpu-challenge-verification.md) records the original behavior and model timings. Its results apply to that revision.

## Startup and demo

The default services are frontend and backend. The AI profile adds Ollama. The model initializer has a separate profile and runs in the foreground after Ollama reports healthy. Its exit code distinguishes installed or downloaded models from failed downloads. The smoke check waits briefly for the API to report the model available, then performs a timed fictional review through the Next.js proxy to warm it.

Use the [baseline walkthrough](../../README.md#demo-walkthrough) first. The GPU laptop measured 138.16 s cold and 48.91 s warm on `95aac00`. Keep the cold start outside any timed AI segment. The baseline and optional model setup steps are in the [README](../../README.md#run-with-docker).

## Dependency audit

The initial production audit flagged the Next.js runtime, SemVer from the image tooling dependency chain, and DOMPurify via jsPDF. A source search found the legacy jsPDF helper imported only by its regression test. The application exports PDF using FastAPI. Moved jsPDF to development dependencies, updated its DOMPurify dependency, and updated SemVer and Next.js. Next.js is pinned to 16.5.3, following the [16.5.2 security release](https://github.com/vercel/next.js/releases/tag/v16.5.2). The SemVer and DOMPurify fixes are covered by their [SemVer advisory](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) and [DOMPurify advisory](https://github.com/advisories/GHSA-hrxw-jjj6-2g2j). The development audit also flagged cross-spawn and the TypeScript ESLint chain through minimatch. The updated lockfile resolves cross-spawn 7.1.2, TypeScript ESLint 8.76.0, minimatch 11.0.19 in that chain, SemVer 7.8.6 and DOMPurify 3.5.1.

## CPU verification

- Windows, Node 26.15.1, Python 3.11.9, Docker Compose 5.8.1.
- Python unittest discovery ran 84 tests with 76 passing and eight optional checks skipped. New tests covered model unavailable during a baseline run, the model becoming available, and a readiness timeout.
- Compose configuration checks separated the baseline, AI profile and model initializer. A shell check with a stub Ollama command verified the initializer exit status for an existing model, a successful pull and a failed pull.
- The production and full npm audits each reported zero findings. ESLint, the JavaScript PDF checks, and the standalone Turbopack production build with TypeScript checks passed.
- The standalone frontend and local API passed the baseline smoke through the proxy. A separate SQL fixture request verified applied source evidence, the unsupported leadership requirement, the rejected edit, no coverage change, and the accepted text in the exported PDF.
- The Docker Desktop Linux daemon was unavailable on the CPU computer. Live model and real container startup checks are pending on the GPU laptop.

## GPU laptop acceptance

After push approval and publication, fetch the exact commit and verify its SHA in the dedicated checkout.

1. Start the default stack with `docker compose up -d --build --wait`. Run the CPU SQL walkthrough. Inspect the original SQL evidence, the missing leadership requirement, the accepted four-team wording and the rejected exaggeration. Confirm the PDF contains the accepted edit and skill coverage stays the same.
2. Start the AI service with `docker compose --profile ai up -d --wait ollama`, then run `docker compose --profile ai run --rm --no-deps -T ollama-init`. Confirm both commands succeed and a second initializer run reports the installed model.
3. Run `.\.venv\Scripts\python.exe scripts/docker_smoke.py --with-ai` immediately after the first model startup, then run it again while the model is warm. Record both timings, Ollama model tag, and actual GPU use. Before timing the live demo, run the same warm-up and verify all three reviewers are available. Repeat the reviewed edit and PDF export.
4. Record results against the exact revision. Entrant requirements, first-time user timings and independent data remain separate release gates.
