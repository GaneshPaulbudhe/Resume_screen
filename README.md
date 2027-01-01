# CareerLens

**Compare a résumé with a job description, see the evidence behind the match, and export a revised copy.**

CareerLens helps people tailor a résumé while preserving its source facts. The familiar **Analyze, Results, Graphs and Resume** tabs combine requirement evidence, career and salary tools, local models, reviewable proposals and exports. The Resume tab also checks typed edits, explains changed facts, supports undo and revalidates the downloaded PDF on the server. The core workflow runs on CPU without a generative model. Optional models require their local assets and runtime.

Created for the [GeeksforGeeks Build with Codex challenge](https://www.geeksforgeeks.org/build-with-codex).

Before public launch, configure a monitored privacy contact with `PRIVACY_CONTACT_NAME` and `PRIVACY_CONTACT_EMAIL`. Document submission and AI actions have separate confirmation steps. See the [privacy and storage verification](.AI/reports/2026-12-21-privacy-confirmations.md) and [hosted runbook](deploy/GUEST-APP.md) for temporary processing, diagnostics and remaining hosting checks. Missing contact information remains a launch blocker.

[Quick start](#run-with-docker) · [Demo walkthrough](#demo-walkthrough) · [Architecture](#architecture) · [Developer reference](.AI/context/reference/DEVELOPER_REFERENCE.md)

![CareerLens landing hero with the retained full workspace below](.AI/reports/media/hero-refinement-desktop.png)

## What you can do

| Workflow | What CareerLens shows |
| --- | --- |
| Compare a résumé with a role | Start with pasted text, a PDF, or a built-in example. Review matched skills, gaps, required and preferred qualifications, and excerpts from the résumé. |
| Request local AI feedback | Get ATS structure, technical evidence, and recruiter clarity perspectives from Gemma. The app checks quoted evidence against the source. |
| Revise and export | Compare each suggested edit with the original, apply selected changes, and rerun the comparison. Download a paginated PDF, editable Word document (.docx) or plain text. |
| Explore related roles | Rank ESCO occupations using work activities and skill evidence. Distinguish applied activities, skill mentions and learning interests, inspect source quotes and gaps, or compare a specific target. Local MiniLM adds semantic retrieval when installed. |
| Compare an offer in India | Check a salary offer against dated references or a local benchmark. The comparison accounts for INR units, experience bands, and base pay versus total compensation. [Salary reference details](.AI/context/reference/SALARY_REFERENCES.md). |

The score is the share of recognized job skills found in the résumé. Context such as proficiency, negation, and required versus preferred qualifications is shown alongside it. Treat the score as an aid for reviewing the documents. The project has no validated hiring probability or employer ATS benchmark.

## Public reviewer demo

Start the full guest application in private local staging:

```powershell
docker compose -p careerlens-guest -f compose.guest.yml up -d --build --wait
```

Open [CareerLens](http://localhost:3010). This uses the same familiar tabbed interface. Its public-mode API allows the retained analysis, graph results, jobs, career and salary workflows and validated exports; local inference is available on the private stack when installed. No account or saved history is created. Inputs travel to the processing server and remain in browser memory while the tab is active; clear or reload starts fresh. The [guest runbook](deploy/GUEST-APP.md) explains controls and deployment limits. The [restricted HTTPS rehearsal](deploy/STAGING.md) runs locally using disposable client certificates. Public HTTPS hosting is pending. The earlier simplified layout remains available separately at `/guest`; `/local` is an alias for the full interface and `/review` retains the training-example workspace.

The default guest build keeps Gemini off and external listing imports paused. In the [judge configuration](deploy/GUEST-APP.md#automatic-review-on-loopback), Analyze shows evidence first. After one AI confirmation it runs review and rewriting in the background. The unchanged SQL example can use Gemini. Documents use self-hosted AI unless the operator enables [masked Gemini](deploy/GUEST-APP.md#masked-document-review) and the user explicitly approves both previews. Qwen handles fallback. Edits always need your approval. The [static fallback](deploy/PUBLIC-DEMO.md) is separate.

## Run with Docker

The default Compose stack runs the frontend and API on CPU. Docker Desktop on Windows needs its Linux engine running. From the repository root:

    docker compose up -d --build --wait

Open [CareerLens](http://localhost:3000). Text and PDFs work in the default stack. Scanned pages are recognized automatically with bundled CPU OCR; no checkbox or paid OCR API is required. Review extracted text for recognition errors.

### Add local Gemma

Start the baseline first. On a machine with NVIDIA GPU support configured for Docker, start Ollama and wait for it to become healthy:

    docker compose --profile ai up -d --wait ollama

Then run the model initializer in the foreground:

    docker compose --profile ai run --rm --no-deps -T ollama-init

The initializer checks for `gemma4:e4b` and downloads it if needed. Its exit status tells you whether setup succeeded. After baseline analysis, use **Request detailed AI review** in **Results**. **Refresh connection** is under **Advanced analysis** in the Analyze workspace. The first review can spend time loading the model. Editing and export remain available during the separate review.

Stop the stack with `docker compose --profile ai --profile model-init down`. The model stays in the `ollama_data` volume.

To reuse an existing Docker model cache after changing the Compose project name, set `OLLAMA_VOLUME_NAME` to its exact volume name and `OLLAMA_VOLUME_EXTERNAL=true` in your local `.env` before starting Ollama. For example, this laptop reuses `resume-screen_ollama_data`. External mode requires that volume to exist, preventing a misspelled name from silently creating an empty cache. Leave the name blank and external mode false for a new installation. These settings persist across container rebuilds; avoid `down -v` when retaining models.

### Add offline career matching

Acquire the public ESCO profiles explicitly using the project's Python environment:

```powershell
.\.venv\Scripts\python.exe data/acquire_career_profiles.py
docker compose -p careerlens-testing -f docker-compose.yml -f compose.career.yml up -d --build --wait
```

The override mounts the existing `Datasets/esco` directory read-only. Career matching works on CPU without an API key, GPU, NumPy or language model. Add `--profile ai` before `up` to also start local Ollama on the GPU laptop. Native installations with the existing MiniLM encoder and matching career index use hybrid retrieval automatically. Public taxonomy files are not included in Git; acquisition retains provenance and checksums. See the [career validation report](.AI/reports/2026-12-20-career-recommendations.md) for measured development results and limitations.

### Enable the three Advanced analysis models

The optional model override adds CPU inference for MiniLM passage retrieval, experimental BERT wording analysis and the synthetic-trained semantic GAT. It reuses local model files through read-only mounts and disables Hugging Face network downloads at runtime. It needs no API key or GPU; the existing Ollama service remains separate.

On this laptop the artifacts already exist. A fresh checkout must first acquire/reproduce the local files following the [model reproduction instructions](.AI/context/reference/DEVELOPER_REFERENCE.md#reproduce-research-models): `Datasets/models/minilm` and the evaluated artifacts under `ml/models` (including `gat_entities`, `jd_bias` and the BERT weak-label comparison). Weights/tokenizers are ignored by Git. Missing, incomplete or mismatched checkpoints remain unavailable; the override does not train or download them.

```powershell
docker compose -p careerlens-testing -f docker-compose.yml -f compose.career.yml -f compose.models.yml --profile ai up -d --build --wait
.\.venv\Scripts\python.exe scripts/docker_models_smoke.py
```

Keep `-f compose.models.yml` in subsequent startup/rebuild commands to retain the ML runtime and mounts. Omit `--profile ai` for a CPU-only host. The career override also needs the public ESCO profiles described above; it can be omitted if career matching is not needed. `compose.models.yml` uses CPU-only PyTorch and a pinned inference dependency set; the default Compose path remains the smaller baseline image. OCR is installed by default and runs only for detected scanned pages.

Open **Advanced analysis**, refresh the connection if needed, and select the models you want. For a complete GAT demonstration use an explicitly supported title such as **Software Engineer** or **Data Analyst**. Existing fictional samples can use titles outside the GAT's recorded role families; those retain baseline results and show the explicit scope message. Passage retrieval and BERT are independent. BERT has a 510-token input limit; these experiments remain distinct from baseline coverage and are not validated hiring probabilities. No automatic Gemma review was added.

## Run locally

Use Node.js 22 or later and Python 3. The commands below use Windows PowerShell. On macOS or Linux, use `.venv/bin/python` in place of `.\.venv\Scripts\python.exe`.

```powershell
npm ci
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements/dev.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev:all
```

Open [CareerLens](http://localhost:3000). To use Gemma, run Ollama locally and download the model with `ollama pull gemma4:e4b`. For scanned PDFs, install `requirements/ocr.txt` into the same virtual environment and restart the API.

[API health](http://127.0.0.1:8001/health) reports whether Gemma, OCR, and the optional semantic components are available. The [interactive API reference](http://127.0.0.1:8001/docs) is available when the API is running.

## Demo walkthrough

[Watch the fictional walkthrough](.AI/reports/media/task7-walkthrough.webm) or select **Explore a sample** to start a four-step, no-key walkthrough with fictional data. Dismiss the guide at any time. Editing either document exits the guide. The same validator checks manual and sample edits.

![Comparison of an accepted edit with its original wording](.AI/reports/media/task7-reviewed.png)

1. In **Analyze**, open **Try an example**, choose **SQL reporting and safe edits**, and select **Analyze Resume**. In **Results**, compare skill coverage, experience evidence and qualifications. Select **Check the leadership requirement** to see why helping four teams does not establish leadership. Open **Experience evidence** to compare SQL and Excel.
2. Open **Resume**. In **Check Your Own Edit**, choose **Try an exaggerated claim** or type `- Led SQL reporting for 40 internal teams.` and select **Check this edit**. Inspect separate quantity and responsibility findings.
3. Choose **Use source-preserving alternative**, check it, then **Accept typed edit & reanalyze**. The original proposal checkboxes and section templates remain available alongside typed edits. Skill coverage may remain unchanged.
4. Select **Download as PDF** and inspect the accepted wording. Try **Undo all accepted changes** and **Clear session**. Text download and Print remain available. Open **Graphs**, career/salary tools in **Results**, or job imports in **Analyze** as needed.

### Optional live AI segment

Before timing or recording this segment, finish [Gemma setup](#add-local-gemma) and run a fictional review through the live app to warm the model:

    .\.venv\Scripts\python.exe scripts/docker_smoke.py --with-ai

Use the virtual environment from [local setup](#run-locally) for this check. In **Results**, open **Résumé feedback** and select **Request detailed AI review**. The Analyze-screen Gemma opt-in is removed, and analysis does not start a model review automatically. Baseline results appear first and the separate review continues while the Resume tab and exports remain usable. All reviewer findings, contextual explanations, extracted entities and career ideas are retained. The app keeps the model loaded for five minutes after a request.

The [review workspace](http://localhost:3000/review) contains additional fictional examples.

## Architecture

```mermaid
flowchart LR
    Browser["Next.js web app"] --> API["FastAPI"]
    API --> Evidence["Skill and qualification checks"]
    API --> Documents["PDF extraction and export"]
    API --> Ollama["Ollama · Gemma 4 E4B"]
    API --> Research["Optional semantic retrieval and research models"]
```

Next.js and TypeScript provide the UI and proxy API requests to FastAPI. Python handles document extraction, evidence checks, and edit validation. ReportLab and HarfBuzz generate shaped PDFs. Ollama provides local generation, while MiniLM supports optional passage retrieval. See the [project structure](.AI/context/reference/PROJECT_STRUCTURE.md) for entry points.

## Building with Codex

- [Task 5](https://github.com/GaneshPaulbudhe/Resume_screen/commit/617bbe3) separated skill mentions from qualification evidence. The SQL example illustrates why matching a skill does not establish leadership.
- [Task 6](https://github.com/GaneshPaulbudhe/Resume_screen/commit/b0a7b4d) reused unchanged baseline results and reduced font transfer. [Browser measurements](.AI/reports/2026-12-28-frontend-performance.md) document the test conditions.
- [Task 7](.AI/reports/2026-12-29-task7.md) added word-level comparisons and tested the downloaded revision against the accepted wording. The [browser journey](scripts/browser-task7.cjs) exercises the actual consent, validation and export endpoints.

**Finding roles in India.** In Analyze, open **Find a job description** for fictional Pune and remote examples or visit [National Career Service](https://ncs.gov.in/job-listing). Paste only descriptions you can use. Where feeds are enabled, check each original listing on Arbeitnow or Remote OK for restrictions. An unspecified remote region stays unconfirmed. See [credits and data sources](app/credits/page.tsx).

## Privacy and validation

Résumé and job-description analysis run within the local stack. Job import retrieves public feeds and filters the cached listings by the entered keywords; résumés are excluded from those requests. Candidate content does not enter the training queue automatically. The default ports bind to loopback, and all upload routes share a bounded PDF worker slot.

The competition build runs analysis, editing and export without an API key. Its optional self-hosted service provides detailed AI review and rewrite suggestions for user documents. Hosted document processing requires temporary permission. Review [privacy and launch checks](.AI/reports/2026-12-27-launch-review.md) before sharing a URL. The training-example review link remains available. The typed-edit auditor approves supported transformations and explains changed facts. Independent accuracy and usability studies remain pending. See the [hosted runbook](deploy/GUEST-APP.md).

The default Docker stack runs the core workflow, and the optional AI profile adds local Gemma. Career matching requires public occupation profiles and has a CPU fallback; optional semantic retrieval and trained research features require their additional dependencies and artifacts. The GAT, T5, BERT, Snorkel, and GraphSAGE experiments use synthetic or historical data and require independent evaluation before use in real hiring decisions. Salary coverage depends on the existing reference available for the role and experience band; expanded India salary coverage is outside the current scope.

See [current capabilities](.AI/context/WHAT-THE-PRODUCT-IS-CURRENTLY-CAPABLE-OF.md), [data provenance](.AI/context/reference/DATA_SOURCES.md), and [validation gaps](.AI/context/gaps-and-next-steps.md).

## Development

Reusable UI lives in `components/ui/`, with global styles in `app/globals.css` and `@/` imports mapped to the repository root. The landing page uses a local CSS aurora, subtle glass surfaces and shared metallic action buttons. See the [UI integration guide](.AI/context/reference/UI_COMPONENTS.md) for component props, shadcn-compatible setup and reduced-motion behavior.

```powershell
npm test
npm run lint
npm run test:pdf
npm run build
```

With the app running and the local Python development dependencies installed, `.\.venv\Scripts\python.exe scripts/docker_smoke.py` checks the baseline through the frontend proxy. Add `--with-ai` for the separate live Gemma check.

- [Developer reference](.AI/context/reference/DEVELOPER_REFERENCE.md) — configuration, API endpoints, review workflow, and research reproduction.
- [Project context](.AI/context/index.md) — product scope, runtime map, and pending work.
- [Delivery plan](.AI/tasks/plan.md) and [task register](.AI/tasks/tasks.md) — priorities, implementation status and acceptance work.
- [Portable theme guide](.AI/context/reference/theme_Career_lense.md) — reusable styles, components and responsive behavior.
- [Evidence index](.AI/reports/README.md) — recorded experiments and verification results.
