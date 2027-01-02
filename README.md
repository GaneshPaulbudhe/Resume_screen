# CareerLens

See which job requirements your résumé supports. Catch exaggerated edits before they reach the final PDF.

[![Play the CareerLens demo video, 2 minutes 5 seconds. Follow Maya from job requirements to her finished PDF.](.AI/reports/media/careerlens-cover.png)](.AI/reports/media/careerlens-demo.mp4?raw=true)

**[▶ Watch the demo · 2:05](.AI/reports/media/careerlens-demo.mp4?raw=true)** · [Transcript](.AI/reports/careerlens-transcript.md) · 9.77&nbsp;MB

[Setup](#run-with-docker) · [Sample](#demo-walkthrough) · [Key files](#architecture) · [Codex](#building-with-codex) · [Tests](#verify-the-workflow)

## What does a 100% skill match miss?

Maya lists both SQL and Excel. Her work history shows how she used SQL, but only her skills list mentions Excel. The employer also asks for team leadership. That leaves Maya with **100% skill coverage**, **50% experience evidence** and **one of three qualifications supported**.

![Maya’s results. 2 of 2 skills found, 1 of 2 demonstrated in experience and 1 of 3 qualifications supported.](.AI/reports/media/careerlens-results.png)

At **1:06** in the demo, Maya tries changing “Helped with SQL reporting for 4 internal teams” to “Led SQL reporting for 40 internal teams.” The editor catches two separate changes.

<p align="center">
  <img src=".AI/reports/media/careerlens-claim-check.png" width="670" alt="CareerLens flags a change in quantity from 4 to 40 and a change in responsibility from helped to led. The two versions are shown side by side.">
</p>

**Maya accepts “Supported SQL reporting for 4 internal teams.”** Her skill coverage stays at 100%. The wording is clearer, and the leadership gap stays visible.

## Run with Docker

Use Docker with a current Compose plugin and Linux containers. The sample runs on CPU without an account, API key, GPU or model download. Start in the root of this checkout with ports `3000` and `8001` free.

```sh
docker compose up -d --build --wait
```

Open **[CareerLens on localhost](http://127.0.0.1:3000)** and select **Explore a sample**. The [API health page](http://127.0.0.1:8001/health) shows which optional features are available.

The [local setup check](.AI/reports/2027-01-02-readme.md) took about a minute on a machine previously used for Docker builds. Allow extra time for the first build to download base images and dependencies. If startup fails, run `docker compose ps` and `docker compose logs --tail 50 backend frontend`.

When finished, run `docker compose down` from the same directory.

## Demo walkthrough

Use the [fictional résumé and job description](data/edit_demo.json) built into **Explore a sample**. No personal documents are needed.

1. **Analyze.** Select **Analyze Resume**, review the consent prompt and choose **Continue to analysis**. Select **Use evidence only** if prompted.
2. **Inspect the match.** In **Results**, open **Check the leadership requirement**. Compare the job’s request for leadership with Maya’s supporting role. Open **Experience evidence** to see why SQL and Excel count differently.
3. **Try a risky edit.** From the leadership finding choose **Edit this point**. Select **Try an exaggerated claim**, then **Check this edit**. Look for both the number and responsibility warnings.
4. **Review the correction.** Choose **Use source-preserving alternative**, check it again and select **Accept typed edit & reanalyze**. Compare the original and reviewed lines. You can undo the change here.
5. **Check the file.** Open **Resume**, choose a design under **Customize** if you like, then **Download as PDF**. Look for “Supported SQL reporting for 4 internal teams.” Choose **Clear session** when done.

<details>
<summary><strong>Explore more features</strong> · Documents, graphs, occupations and pay</summary>

- **Analyze** accepts pasted text and PDFs. The Docker build includes CPU OCR for scanned pages. Review the extracted text for recognition errors. **Find a job description** includes fictional examples. External listings depend on configuration.
- **Graphs** lets you inspect the résumé and job description side by side and explore their skill connections.
- **Results** includes career matching against [ESCO occupation profiles](.AI/reports/2026-12-20-career-recommendations.md) when installed. The [India salary tool](.AI/context/reference/SALARY_REFERENCES.md) distinguishes base pay from total compensation and depends on available role and experience references.
- **Resume** supports design previews, print, PDF, editable Word and plain text. Pending edits stay out of the final document.

</details>

## Architecture

The **Next.js** interface sends requests through its own origin to **FastAPI**. Python extracts the text, compares requirements and checks proposed edits. For a reviewed export, the server rebuilds the revision from the original text and accepted changes. It checks each typed edit again before creating the file.

| Follow the workflow | Start here |
| --- | --- |
| Start the web app and API | [Docker Compose](docker-compose.yml) · [Next.js entry](app/page.tsx) · [API routes](main.py) |
| Load the sample and manage a session | [Workspace](app/local-workspace.tsx) · [Guided sample](app/sample-guide.tsx) · [Consent](components/privacy-confirmation.tsx) |
| Read a résumé and explain the match | [PDF extraction](ml/pdf_processing.py) · [Requirements](ml/requirements.py) · [Results UI](components/results-overview.tsx) |
| Check an edit against its source | [Editor](app/claim-editor.tsx) · [Claim checks](ml/claim_auditor.py) · [Revision comparison](app/revision-comparison.tsx) |
| Rebuild the approved document | [Revision checks](ml/reviewed_revision.py) · [PDF](ml/pdf_export.py) · [Word](ml/word_export.py) |
| Inspect optional AI processing | [Masking](ml/document_privacy.py) · [Provider routing](ml/hybrid_ai.py) · [Local rewrites](ml/local_rewriter.py) |

[Full project map](.AI/context/reference/PROJECT_STRUCTURE.md) · [API and configuration](.AI/context/reference/DEVELOPER_REFERENCE.md) · [Interactive API docs](http://127.0.0.1:8001/docs)

## Building with Codex

For the [GeeksforGeeks × OpenAI Build with Codex challenge](https://www.geeksforgeeks.org/build-with-codex-access-code), I used Codex to trace the SQL example through the app, extend the checks to typed edits and verify the exported files. The [project instructions](AGENTS.md) explain how to reproduce and review changes.

| Stage | Decision and evidence |
| --- | --- |
| Understand | A [product review](.AI/reports/2026-12-19-challenge-review.md) identified a gap in keyword matching. A résumé can mention a skill without showing how it was used. |
| Plan | [Inspecting the original demo](.AI/reports/2026-12-20-entry-planning.md) exposed a rejection explanation specific to the SQL example. Typed edits needed a check that worked on the user’s own bullet. |
| Build | [Added source checks](https://github.com/GaneshPaulbudhe/Resume_screen/commit/7cd1a13d1b07b87c49bf47e65f6ad7d19c617aea) and [word-level comparisons](https://github.com/GaneshPaulbudhe/Resume_screen/commit/6ec7ab425b890d1a0eaaffbdb739173809c0ddc0) so the user can inspect exactly what changed. |
| Test | [API tests](tests/test_challenge_demo.py) check the rejection and extract text from the PDF. [Browser tests](scripts/browser-task7.cjs) exercise the same decisions through the interface. |
| Review | [Two AI reviewers](.AI/reports/2026-12-28-ai-review.md) exposed a blind spot. Without bullet markers the checker deferred all 77 useful rewrites. A separate test with bullet markers approved 50 of 77. |
| Document | The [four-step guide](app/sample-guide.tsx) and [captioned walkthrough](.AI/reports/media/careerlens-demo.mp4?raw=true) use the same fictional case as the regression tests. |
| Ship | The [local Docker build](.AI/reports/2027-01-02-readme.md) runs the full sample from tracked files. The [private hosting rehearsal](.AI/reports/2027-01-01-ubuntu-rehearsal.md) is separate. |
| Automate | The [smoke test](scripts/docker_smoke.py) checks the frontend, API proxy, analysis, edits and PDF. The [export checks](.AI/reports/2026-12-29-task9.md) inspected 16 PDF and Word downloads across four designs. |

**Where model judgment helped.** Code can compare the exported text with the accepted edit exactly. Deciding whether a wording change preserves meaning takes judgment. Two GPT-6.2 Sol reviewers used medium reasoning effort on the same [fixed rubric](evaluation/TASK-5-review.md). They agreed on 179 of 200 fictional edits. The 21 disagreements all involved changing “across” to “for”, which can change who benefited from the work. The [review report](.AI/reports/2026-12-28-ai-review.md) records those decisions. Agreement between two runs of the same model cannot establish human accuracy.

## Privacy and limits

The local demo sends documents to the API on your machine. The core comparison, edit checks and export run without a generative model. The checks compare text with its source. They can miss changes or flag reasonable paraphrases, and they cannot establish whether the original claims are true. Coverage does not predict hiring.

A hosted instance processes originals on its server. Optional external review requires separate consent and approval of masked previews. Masking can miss personal details. Use fictional data for demonstrations. Before hosting, set a monitored `PRIVACY_CONTACT_NAME` and `PRIVACY_CONTACT_EMAIL` and follow the [deployment guide](deploy/GUEST-APP.md).

[Privacy details](app/privacy/page.tsx) · [Data sources](.AI/context/reference/DATA_SOURCES.md) · [Credits](app/credits/page.tsx) · [Known limitations](.AI/context/gaps-and-next-steps.md)

## Development

### Run locally

For development without Docker, use Node.js 22 and Python 3.11. These commands use Windows PowerShell. On Linux or macOS, use `python3` to create the environment, activate it with `source .venv/bin/activate` and use `python` for the pip command. Replace the `Copy-Item` line with `test -e .env || cp .env.example .env`.

```powershell
npm ci
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements/dev.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev:all
```

Open [localhost:3000](http://127.0.0.1:3000). For scanned PDFs, install `requirements/ocr.txt` into the same virtual environment and restart the API.

### Verify the workflow

With development dependencies installed, run the focused test from the repository root. In PowerShell, use `.\.venv\Scripts\python.exe` in place of `python` unless the environment is active.

```sh
python -m unittest tests.test_challenge_demo
```

With the local app running, use `python scripts/docker_smoke.py`. For the broader checks, run `npm test`, `npm run test:pdf`, `npm run lint` and `npm run build`.

[Verification reports](.AI/reports/README.md) · [Developer reference](.AI/context/reference/DEVELOPER_REFERENCE.md) · [UI components](.AI/context/reference/UI_COMPONENTS.md) · [Design guide](.AI/context/reference/theme_Career_lense.md)

### Add local Gemma

<details>
<summary>Optional model setup for the private Docker stack</summary>

Start the [CPU stack](#run-with-docker) first. With an NVIDIA GPU configured for Docker, run these commands in order. The second command downloads `gemma4:e4b` if needed.

```sh
docker compose --profile ai up -d --wait ollama
docker compose --profile ai run --rm --no-deps -T ollama-init
```

Check [health](http://127.0.0.1:8001/health) and run `python scripts/docker_smoke.py --with-ai` in the project environment. The first review may take longer while the model loads. Native installations can instead run Ollama and `ollama pull gemma4:e4b`.

Stop with `docker compose --profile ai --profile model-init down`. This retains the model volume. To reuse a cache across Compose project names, set `OLLAMA_VOLUME_NAME` to the existing volume and `OLLAMA_VOLUME_EXTERNAL=true` in your local `.env`. Leave both unset for a fresh installation.

</details>

<details>
<summary><strong>Optional career data and research models</strong></summary>

With the project Python environment active, run `python data/acquire_career_profiles.py` to download the ESCO catalogue. The following override mounts `Datasets/esco` read-only and enables CPU career matching.

```sh
docker compose -f docker-compose.yml -f compose.career.yml up -d --build --wait
```

For MiniLM passage retrieval, experimental BERT wording analysis and the semantic GAT, first [prepare the model files](.AI/context/reference/DEVELOPER_REFERENCE.md#reproduce-research-models) under `Datasets/models/minilm` and `ml/models`. The override mounts existing files and does not train or fetch missing weights.

```sh
docker compose -f docker-compose.yml -f compose.career.yml -f compose.models.yml up -d --build --wait
python scripts/docker_models_smoke.py
```

Keep the same `-f` arguments for rebuilds and shutdown. Omit the career override if the catalogue is unavailable. Under **Advanced analysis**, try a supported role such as **Data Analyst** for GAT. Research results are experimental and separate from baseline coverage.

</details>

<details>
<summary><strong>Private guest rehearsal and optional hosted AI</strong></summary>

Run this profile separately from the main Docker setup.

```sh
docker compose -p careerlens-guest -f compose.guest.yml up -d --build --wait
```

Open [localhost:3010](http://127.0.0.1:3010). The default guest profile keeps Gemini and external job feeds off. The [configured review profile](deploy/GUEST-APP.md#automatic-review-on-loopback) can run review and rewriting after separate permission. The unchanged SQL sample can use Gemini. Personal documents use self-hosted inference unless [masked Gemini](deploy/GUEST-APP.md#masked-document-review) is enabled and the user approves both previews. Qwen can provide local fallback.

Stop with `docker compose -p careerlens-guest -f compose.guest.yml down`. See the [guest guide](deploy/GUEST-APP.md), [restricted staging instructions](deploy/STAGING.md) and [static demo](deploy/PUBLIC-DEMO.md).

</details>
