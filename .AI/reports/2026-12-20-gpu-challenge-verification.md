# CareerLens challenge verification on the GPU laptop

Verified branch `codex/testing` at [`95aac0085126b2f301e03957d654079737f657a2`](https://github.com/GaneshPaulbudhe/Resume_screen/commit/95aac0085126b2f301e03957d654079737f657a2) in a dedicated checkout on December 20, 2026. The machine ran Windows, Docker Engine 29.2.1, Node 22.18.0 and Python 3.13.6 for host checks. Device was an NVIDIA GeForce RTX 4050 Laptop GPU with 6,141 MiB VRAM. All inputs were fictional.

## Baseline and automated checks

- Built and ran both images with `docker compose -p careerlens-testing up -d --build --wait`. Both services became healthy. With Ollama off and optional assets absent, health reported local AI and semantic passage retrieval unavailable.
- Through the frontend API, SQL had applied evidence and leadership was missing. The accepted edit retained four internal teams. The rejected edit could not be applied. The exported PDF contained only the accepted phrasing and skill coverage stayed unchanged.
- The API flagged a DSA assignment and pasted job description before scoring, accepted explicit override and a nontraditional résumé, and returned extracted text for a flagged assignment PDF. Browser correction worked at 390 px.
- Browser automation opened SQL evidence with the keyboard, verified the rejection reason and downloaded a PDF at 1280 px and 390 px. Neither viewport overflowed. The scripted paths took 0.47 s and 1.15 s from an already-open page. This timing excludes human reading and first-time setup.
- All 81 Python tests passed. ESLint, the PDF JavaScript checks, and the Docker production build with TypeScript checks passed.

## Model checks

- The AI profile used Ollama 0.21.1 and the existing `gemma4:e4b` Q4_K_M model mounted read-only through an ignored checkout override. No model download was required. Ollama reported an 8192 context and 67% CPU and 33% GPU allocation. A device sample showed 3,509 MiB VRAM used at 50% GPU utilization.
- The cold and warm live smoke runs passed through the frontend proxy with all three reviewers in 138.16 s and 48.91 s respectively. Ollama spent about 96 s starting the runner. The CPU demonstration remains the predictable path for the 90-second walkthrough.
- The desktop browser received all three live reviewers in 44.52 s and returned one checked suggestion in 6.93 s. A second candidate was rejected. Applying the offered edit retained four internal teams, preserved coverage and displayed the notice that the earlier AI review used the original wording. No browser page errors occurred.
- Using the pulled source and existing Windows model assets, MiniLM returned the expected SQL passage at 0.9652 similarity and withheld an unrelated passage. A separate in-process request also ran the experimental GAT and BERT paths successfully and confirmed they left baseline coverage intact.

## Limits and follow-up

- Compose `--wait` returned an error for the completed one-shot initializer even though it exited with code 0 and the app reported Gemma ready. For the AI profile, use detached startup, then confirm the initializer exit status and check the app's health. Baseline `--wait` passed.
- T5 with live Gemma validation, the independent held-out evaluation, first-time reviewer timings and entrant requirements were outside the completed evidence.
- The Docker frontend build printed an npm audit warning. The advisory list and production dependency exposure still need triage before a public release.
