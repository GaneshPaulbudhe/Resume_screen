# CareerLens CPU batch and GPU handoff

The CPU batch covers CL-01 through CL-07 and prepares the CL-08 evaluation and CL-09 walkthrough. The repository is [Resume_screen](https://github.com/GaneshPaulbudhe/Resume_screen.git), branch `codex/testing`. The base was `6e8fa39c46f87285f2c5a21a12fe0a6ba2a9ff98`. The commit containing this report is the handoff revision. Record its full SHA in the verification result.

## CPU workflow

Windows, Node 26.15.1, npm 11.21.3, Python 3.11.9. The native localhost API and webpack production frontend ran without Ollama. At 1280 px and 390 px, the edit screen fit the viewport. The keyboard walkthrough opened SQL and team leadership evidence, applied the supported change, showed coverage at 100% before and after, and triggered the PDF download. The automated API check extracted text from the exported PDF and checked that it contains “Supported SQL reporting for 4 internal teams.” It also checked that the rejected wording cannot be applied as an edit.

CPU check results:

- Python unittest discovery ran 81 tests with 73 passing and 8 skipped for optional ML, OCR, or Snorkel dependencies. NumPy was installed in the local virtual environment for the weak-label regression. No live model was run.
- `npm run lint` and `npm run test:pdf` passed. `node node_modules/next/dist/bin/next build --webpack` compiled, type checked and exited successfully on its second run. The installed Next.js command emitted a security upgrade notice.
- `.\.venv\Scripts\python.exe scripts/docker_smoke.py` passed against the native services through the Next.js proxy, covering health, text analysis, PDF extraction, accepted edits, and font availability.


Compose configuration listed frontend and backend by default, and added Ollama and its initializer under the AI profile. Container startup was unavailable because the Docker daemon could not be reached on the coding machine. The local browser run did not time a first-time user or establish clean machine startup.

## Verify on the GPU computer

1. From a dedicated, clean checkout of the challenge remote, fetch and switch to the handoff branch. Verify the full commit SHA from the push.

       git fetch origin codex/testing
       git switch codex/testing
       git pull --ff-only origin codex/testing
       git rev-parse HEAD
       git status --short

   If the branch has no local tracking copy, use `git switch --track origin/codex/testing` on the first run.

2. Run the baseline first with `docker compose up -d --build --wait` and open [CareerLens](http://localhost:3000). On a native checkout, follow the [local setup](../../README.md#run-locally). Check `/health` and confirm that unavailable model controls are disabled and baseline analysis is available.
3. Follow the [SQL example](../../README.md#demo-walkthrough). Check source evidence, the missing leadership requirement, 4 teams and supporting involvement in the approved edit, the reason for rejecting 40 teams and a leadership claim, the unchanged coverage, and the exported PDF. Test a programming assignment, pasted job listing, conventional résumé and nontraditional résumé. Confirm the warning appears before scoring and both correction and override work.
4. Follow the [current Gemma setup steps](../../README.md#add-local-gemma). Confirm the initializer completed and the health response reports Gemma ready. Run `.\.venv\Scripts\python.exe scripts/docker_smoke.py --with-ai` twice for cold and warm runs, with the first request after a fresh Ollama start. Verify detailed AI review, generate local wording proposals, then apply a supported edit and confirm the earlier AI review is marked stale. If MiniLM or the research artifacts are installed, try those enabled controls and confirm that weak MiniLM suggestions are withheld. Record actual device use, model tags, runtimes, failures and which artifacts were installed. Live inference and device verification are pending.
5. Record completion, screenshots or permitted sanitized output, device and runtime versions, and the full tested SHA in a separate dated report. If there is a release commit later, repeat the baseline walkthrough on that revision.

## Independent evaluation protocol

Use [TASK-1](https://github.com/GaneshPaulbudhe/Resume_screen/blob/42a3e6c36d43e020ee432e289e388407c9a27815/.AI/tasks/TASK-1-plan.md) for permission, dataset ownership and adjudication. The [fictional feature tests](../../tests/test_challenge_demo.py) exercise behavior and are known implementation examples. Keep them out of the held-out evaluation.

- Give two reviewers the same de-identified, permitted résumé and job pairs. Keep people and job postings disjoint between development and holdout. Label each requirement as missing, mentioned, supported by a quoted activity, or needing human review. Include aliases, alternative qualifications, negation and limited experience. Label excerpts independently and resolve disagreements before scoring results.
- Run the base SHA and the handoff SHA on the same held-out cases. Record false positives, missing supported requirements, and source excerpt agreement. Report vocabulary coverage separately from qualification evidence. When available, run semantic retrieval as a separate condition and record withheld and irrelevant suggestions.
- Label proposed edits as useful and factual, factual but low value, or unsafe. Include ownership, negation, numbers and dates. Report unsafe accepted and useful rejected counts with denominators and adjudicated failure examples. Record request latency and environment for each run.
- Give up to five first-time reviewers the goal of checking the job requirement and exporting the safer edit with the app open. Capture independent completion, seconds, rejection explanation and where they needed help. Four independent completions and a 90-second walkthrough are project targets. Archive sanitized results only.

The approved independent dataset, reviewer assignments, measured usability and organizer submission details remain pending. Use the [public organizer page](https://www.geeksforgeeks.org/build-with-codex) and the entrant invitation and form to confirm reuse, attribution and final submission requirements before recording or publishing the entry.
