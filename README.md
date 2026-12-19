# CareerLens

**Compare a résumé with a job description, see the evidence behind the match, and export a revised copy.**

CareerLens is a local web app for people tailoring a résumé to a specific role. It shows which recognized skills appear in the résumé, surfaces qualifications that need a closer look, and lets users review changes before applying them. The core comparison runs without an AI model. Optional feedback and wording suggestions run through Gemma 4 E4B in Ollama, with no provider API key.

Prepared for the [GeeksforGeeks Build with Codex challenge](https://www.geeksforgeeks.org/build-with-codex).

[Quick start](#run-everything-with-docker) · [Demo walkthrough](#demo-walkthrough) · [Architecture](#architecture) · [Developer reference](.AI/context/reference/DEVELOPER_REFERENCE.md)

## What you can do

| Workflow | What CareerLens shows |
| --- | --- |
| Compare a résumé with a role | Start with pasted text, a PDF, or a built-in example. Review matched skills, gaps, required and preferred qualifications, and excerpts from the résumé. |
| Request local AI feedback | Get ATS structure, technical evidence, and recruiter clarity perspectives from Gemma. The app checks quoted evidence against the source. |
| Revise and export | Compare each suggested edit with the original, apply selected changes, and rerun the comparison. Download a paginated PDF or plain text. |
| Explore related roles | Compare demonstrated skills with ESCO occupation profiles when the local career index is installed. |
| Compare an offer in India | Check a salary offer against dated references or a local benchmark. The comparison accounts for INR units, experience bands, and base pay versus total compensation. [Salary reference details](.AI/context/reference/SALARY_REFERENCES.md). |

The score is the share of recognized job skills found in the résumé. Context such as proficiency, negation, and required versus preferred qualifications is shown alongside it. Treat the score as an aid for reviewing the documents. The project has no validated hiring probability or employer ATS benchmark.

## Run everything with Docker

Use Docker Desktop with the WSL 2 backend and NVIDIA GPU support. The checked-in Compose configuration requests an NVIDIA GPU. For a machine without that setup, use the [native instructions](#run-locally).

From the repository root:

```powershell
docker compose up -d --build
docker compose ps --all
```

Open [CareerLens](http://localhost:3000). Compose runs the frontend, API, and Ollama. The first run builds the application images and downloads `gemma4:e4b` if it is missing. The one-time `ollama-init` service should finish with exit code 0. Later launches reuse the model in the `ollama_data` volume.

If the first launch is still preparing the model, inspect its progress with `docker compose logs -f ollama-init`. Stop the stack with `docker compose down` to keep the downloaded model for the next run.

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

1. Open **Analyze**, select **Try an example**, and choose **Software Engineer** to load a fictional résumé and job description.
2. Select **Analyze Resume**. In **Results**, open a matching skill or requirement and compare its evidence with the source text. If Gemma is available, enable **Include detailed AI review** and run the comparison again.
3. Open **Resume**. Review the original and proposed wording, select an edit if one is available, and choose **Apply selected changes & reanalyze**. Then select **Download as PDF**.
4. Open **Graphs** to inspect observed entities and their links, or visit the [review workspace](http://localhost:3000/review) to inspect the fictional rewrite and job wording examples.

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

## Privacy and validation

Résumé and job-description analysis run within the local stack. Public job import uses external feeds and sends job search terms. Candidate content does not enter the training queue automatically. The default ports bind to loopback, and the PDF parser runs in a bounded worker process.

The standard Docker image includes the core workflow and Gemma integration. Optional semantic retrieval, career matching, and trained research features require additional dependencies and artifacts. The GAT, T5, BERT, Snorkel, and GraphSAGE experiments use synthetic or historical data and require independent evaluation before use in real hiring decisions. Salary coverage depends on the reference available for the role and experience band.

See [current capabilities](.AI/context/WHAT-THE-PRODUCT-IS-CURRENTLY-CAPABLE-OF.md), [data provenance](.AI/context/reference/DATA_SOURCES.md), and [validation gaps](.AI/context/gaps-and-next-steps.md).

## Development

```powershell
npm test
npm run lint
npm run test:pdf
npm run build
```

With the Docker stack running and the local Python development dependencies installed, `.\.venv\Scripts\python.exe scripts/docker_smoke.py --with-ai` exercises a fictional request through the frontend proxy, API, and local Gemma.

- [Developer reference](.AI/context/reference/DEVELOPER_REFERENCE.md) — configuration, API endpoints, review workflow, and research reproduction.
- [Project context](.AI/context/index.md) — product scope, runtime map, and pending work.
- [Evidence index](.AI/reports/README.md) — recorded experiments and verification results.
