# CareerLens developer reference

For setup, a demo walkthrough, and the project overview, start with the [README](../../../README.md).

## Optional Docker model runtime

Use `compose.models.yml` with the existing base/career overrides to enable the three Advanced analysis controls on CPU. It builds `requirements/inference.txt` after the pinned CPU PyTorch wheel and mounts `Datasets/models/minilm` plus `ml/models` read-only. Existing artifacts and provenance are reused; no runtime training or Hugging Face downloads occur. Keep the override in later startup commands. `scripts/docker_models_smoke.py` checks actual API inference twice; restart the backend first when measuring a cold run. See the [acceptance report](../../reports/2026-12-21-docker-advanced-models.md) and root README for commands.

Training manifests can retain Windows separators: the semantic loader normalizes its resolved local encoder path without altering recorded provenance. Artifact hashes are streamed and cached by file identity/size/timestamps, with manifest rereads and cache invalidation on weight changes. Research-artifact health checks run off the async event loop so model mounts do not stall other requests.

## Runtime configuration

| Variable | Purpose |
| --- | --- |
| OLLAMA_BASE_URL | Native default http://127.0.0.1:11434; Compose sets http://ollama:11434. Only loopback, Docker Desktop's host gateway, and this exact Compose service address are accepted. |
| OLLAMA_MODEL | Downloaded local model tag, default gemma4:e4b. Cloud-backed tags/aliases are rejected. |
| OLLAMA_CONTEXT | Local context window, 8192 by default, bounded to 8192–16384. |
| OLLAMA_TIMEOUT | Per-generation timeout in seconds, default 300, bounded to 15–300. |
| REVIEW_SIGNING_KEY | Optional shared 32+ character signing secret for multiple backend workers. Otherwise proposals expire on process restart. |
| BACKEND_URL | Next.js proxy target, default http://127.0.0.1:8001. Set before build/dev. |
| BACKEND_PORT | Backend port, default 8001. |
| GAT_MODEL_DIR | Evaluated local semantic artifact directory, default ml/models/gat_entities. |
| API_AUTH_TOKEN | Optional private access token, 32+ characters, entered in the UI and kept in page memory. |
| CORS_ORIGINS | Allowed direct browser origins; does not replace authentication. |

Local generation accepts at most 14 KB of serialized prompt data; longer documents
still receive baseline analysis. The transport never silently slices the resume.
Only one generation runs per backend worker. Rewrite generation may use two calls.
Exact approved action-phrase rewrites keep the remaining source characters unchanged.
Free-form edits require model comparison as well as protected-fact checks.
Proposal generation considers up to 20 existing bullets and returns at most six edits.

## API

- `GET /health`: actual baseline/OCR/local-model/semantic/research capability states.
- `POST /api/analyze`: resume, jobDescription, optional useAI (local Gemma), useSemantic (GAT experiment), useResearch (BERT/Snorkel experiments), useEvidence (semantic passage retrieval). The UI enables passage retrieval by default.
- `POST /api/analyze-pdf`: multipart file, jobDescription, useAI, useSemantic, useResearch, useEvidence, pdfPassword. Scanned pages trigger OCR automatically. Legacy useOCR is accepted for compatibility and does not disable recognition.
- `POST /api/export-pdf`: resume text; returns a clean embedded-font, shaped PDF. Unsupported characters/scripts fail visibly.
- `POST /api/rewrite-proposals`: resume, jobDescription, and optional engine (gemma or t5); returns reviewable edits and an expiring signed proposalToken.
- `POST /api/optimize-preview`: source resume/jobDescription, acceptedEdits, template, optional proposalToken. Checks signature, expiry, source/job binding, duplicate/conflicting/stale IDs, and factual invariants.
- `GET /api/jobs?source=arbeitnow|remoteok&query=...&limit=10`: attributed public listings.
- `GET /api/career-roles?query=...` and `/api/career-explore?code=...`: local ESCO role lookup and historical research ranking, requiring an explicit role selection.
- `POST /api/career-recommendations`: resume, optional currentRoleCode and up to three targetRoleCodes; returns sourced skill evidence/development needs.
- `GET /api/salary-references` and `POST /api/salary-compare`: India reference lookup and explicit offer/reference comparison.
- `/api/graph-data/{id}` returns 410; use the graph in the same analysis response.

`analysis.atsScore` means recognized-skill coverage and can be null. GAT results remain
under `detailed_results.semantic_matching`; local foundation-model review remains under
`detailed_results.local_review`. Evidence-linked Gemma career ideas are separate from the historical GraphSAGE experiment.
Coverage sensitivity, learned entity removal, and attention are labeled separately.
Synthetic-label isotonic calibration is fitted on validation only and evaluated on test;
it does not estimate real hiring probability.
Accepted-edit reanalysis runs the deterministic baseline again; local review is not rerun automatically.

## Review the prepared examples

Open http://localhost:3000/review. The examples are AI-authored fictional practice data,
with no real candidates, vacancies, or hiring outcomes. The prepared records start with
explicit AI approvals; edits reset decisions, and your approval records a human attestation.
Download decisions before leaving the page; Restore progress accepts that downloaded file.

After reviewing a task, import the downloaded decisions:

```powershell
.\.venv\Scripts\python.exe -m data.review_queue import-decisions --bundle "C:\path\careerlens-review-decisions.json" --output Datasets/reviewed/session-1
```

A task exports a reviewed CSV and checksum-bound provenance only after every example
has an explicit approve/reject decision and named reviewer attestation. Names are not
independently verified identities. Human approval of this small templated synthetic set
can exercise training; it does not establish real-world quality or deployment readiness.

For separately licensed/consented source data, use `python -m data.review_queue seed
--help`. Optional `--local-drafts` runs Gemma teacher generation; drafts remain unreviewed.
No web upload enters a training queue automatically.

## Reproduce research models

Install a matching PyTorch wheel, then `requirements/ml.txt` (includes pinned English
spaCy NER). This machine uses CPU PyTorch so training does not compete with Ollama for
GPU memory. The trained files are installed locally and ignored by Git; final manifests
record their checksums, sources, splits and evaluation. Fresh checkouts must reproduce them.

```powershell
.\.venv\Scripts\python.exe -m data.acquire_public
.\.venv\Scripts\python.exe -m training.train_semantic --epochs 12 --jobs 300 --resumes 3000 --graph-mode entity-v1 --output ml/models/gat_entities
.\.venv\Scripts\python.exe -m data.acquire_jobhop
.\.venv\Scripts\python.exe -m data.acquire_esco
.\.venv\Scripts\python.exe -m data.acquire_career_profiles
.\.venv\Scripts\python.exe -m training.build_career_index
.\.venv\Scripts\python.exe -m training.train_career --people 10000 --epochs 60
# Explicit AI-reviewed synthetic experiment; no human-review claim:
.\.venv\Scripts\python.exe -m training.train_rewriter --data data/review_examples/ai-approved/rewrites-reviewed.csv --provenance data/review_examples/ai-approved/rewrites-reviewed.provenance.json --allow-ai-reviewed-synthetic --epochs 15
.\.venv\Scripts\python.exe -m training.train_bias --data data/review_examples/ai-approved/jobs-reviewed.csv --provenance data/review_examples/ai-approved/jobs-reviewed.provenance.json --allow-ai-reviewed-synthetic
.\.venv\Scripts\python.exe -m training.train_weak_wording
```

For independently human-reviewed data, omit `--allow-ai-reviewed-synthetic` and supply
its reviewed CSV and matching provenance. The default training gate still requires a
human-review attestation. AI-reviewed data can never set `reviewed=true`.

GAT uses licensed synthetic relevance labels. T5/BERT use AI-reviewed fictional data,
with repeated templates across source splits. The historical GraphSAGE ranking trails its frequency
baseline and does not use skills. The operational career matcher instead uses local
semantic retrieval and explicit skill evidence from the public occupation taxonomy. Research models remain `deployment_ready=false`;
explicit experimental inference does not change that status. Real-world calibration,
human factual/writing review, occupation/language robustness, and career fairness require
independent evidence. See [data sources](DATA_SOURCES.md) and [remaining validation gaps](../gaps-and-next-steps.md).

## Privacy and deployment

Candidate content is not intentionally saved or logged by this app. Framework uploads
may spool temporarily and are closed after processing. Parser-worker pipes contain text
and passwords in memory. Browser results last until refresh; downloads are user-controlled.
Local Ollama may retain model context in RAM while loaded (keep-alive five minutes);
review Ollama's own logging/configuration for your deployment. Public feed caches and
fictional/reviewed training datasets and the downloaded ESCO occupation catalog are separate from candidate history.

API bodies are bounded to 6 MB before parsing, with four requests per worker and a
30-second upload deadline. Local model generation is serialized per worker. Provider
errors fall back to visible baseline results without cloud requests. These are local
controls, not distributed rate limiting or a complete hostile-document sandbox.

For a public service, HTTPS, per-user identity/access control, distributed limits,
private networking, log policies, and worker isolation still need deployment work.
Docker Compose starts the frontend and API by default. The optional AI profile starts Ollama. A separate foreground initializer installs the model. See the [Docker startup instructions](../../../README.md#run-with-docker). Native `npm run dev:all` also runs the baseline and can connect to a separately started local Ollama server.
The mobile application scope is documented in [mobile scope](MOBILE_SCOPE.md).

## Additional checks

```powershell
npx tsc --noEmit
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe scripts/local_smoke.py
.\.venv\Scripts\python.exe -m training.evaluate_operational
```

The local smoke script calls Ollama with fictional inputs. Optional OCR and research checks require their dependencies. Both bundled fonts use SIL OFL and the license files are in [public/fonts](../../../public/fonts). The current PDF download uses ReportLab and HarfBuzz. The legacy jsPDF helper remains covered by its regression test. Unsupported glyphs and right-to-left scripts are rejected explicitly.
