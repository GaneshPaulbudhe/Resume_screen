---
project: CareerLens
owner: Ganesh Paulbudhe
ownership: Individual project; sole developer and project owner
role: Product design, architecture, full-stack engineering, AI integration, testing, and delivery preparation
project_type: Personal product built for the GeeksforGeeks Build with Codex challenge
repository: https://github.com/GaneshPaulbudhe/Resume_screen
reference_branch: codex/testing
source_revision: b41a8d57054c447238f602318f7c0d68f3b854f1
evidence_period: December 2026
status: Implemented and verified locally in Docker; public deployment acceptance pending
primary_stack: Next.js, React, TypeScript, Tailwind CSS, Python, FastAPI, Docker Compose
ai_stack: Ollama, Gemma, MiniLM, spaCy, PyTorch, PyTorch Geometric, Transformers
primary_domains: Document processing, NLP, evidence retrieval, AI-assisted writing, career exploration
---

# CareerLens — Project and Contribution Profile

> Historical December snapshot. The January [hybrid update](../../reports/2027-01-01-hybrid-ai.md) supersedes fixture-only routing claims below. Check the [release audit](../../reports/2027-01-01-release-audit.md) before reusing privacy, host or provider claims.

## 1. Project identity and ownership

CareerLens is a résumé analysis and editing application that compares a person's experience with a target job description, explains the supporting evidence, and helps produce a revised résumé through individually reviewed changes.

Ganesh Paulbudhe designed and developed the project, using OpenAI Codex as an agentic coding assistant. Responsibility covered product decisions, architecture, frontend and backend implementation, AI and NLP integration, debugging, evaluation, Docker packaging, and verification. This is an individual project, not a team-management or employer-client engagement.

CareerLens was created for the GeeksforGeeks Build with Codex challenge. It is a new challenge project. This profile describes implemented work and recorded verification; it does not claim a competition award or confirmed public launch.

This document is a standalone source for a project portfolio, job-description matching, résumé generation, and interview preparation. The descriptions and bullet bank below can be selected according to the target role. Technical results retain their original testing conditions and limitations.

## 2. Concise project descriptions

### One-line description

Built CareerLens, a full-stack résumé analysis and editing platform combining evidence-linked job matching, optional AI feedback, source-based edit validation, automatic OCR, and reviewed PDF export.

### Short résumé description

Designed and implemented a Next.js and FastAPI application for résumé-to-job comparison, explainable skill coverage, AI-assisted feedback, and controlled rewriting. Added checks for changed quantities, responsibility and qualifications, automatic scanned-PDF extraction, and server-validated exports; packaged the application with Docker Compose and verified desktop/mobile workflows.

### Detailed portfolio description

CareerLens helps job seekers understand how their résumé supports a role's requirements and improve its wording while reviewing changes against the source. The application accepts text or PDFs, automatically reads scanned pages, identifies skills and qualification evidence, and shows matched requirements, gaps and contextual explanations. Users can request AI feedback from three reviewer perspectives, inspect proposed wording, check their own edits, accept supported transformations, undo changes, and download a server-validated PDF. The architecture separates deterministic analysis from optional self-hosted generation and experimental semantic models. Real-document AI requests remain on the configured self-hosted service; a separate Gemini demonstration accepts only a fixed fictional sample. The implementation includes responsive navigation, in-tab draft retention, request cancellation, loading/error states, bounded document processing, privacy notices, and repeatable Docker startup.

## 3. Problem addressed and product value

The project addresses several practical problems in tailoring résumés:

- A headline match percentage can obscure whether the résumé actually demonstrates a qualification.
- Rewriting can accidentally change numbers, dates, scope, ownership, technical skills or qualifying language.
- Extracting text from PDFs can lose reading order or fail on scanned documents.
- AI inference can delay useful results and make the interface appear unresponsive.
- A downloaded résumé can diverge from the version the user actually reviewed.
- AI-enabled document workflows need clear explanations of where data goes.

CareerLens connects job requirements to source excerpts, separates wording suggestions from approval, and reconstructs exports from reviewed source changes. Its checks assess consistency with the submitted text; they do not establish that the original résumé claims happened in the real world.

## 4. End-to-end user workflow

1. Paste a résumé and job description, select a fictional example, or select a résumé PDF.
2. Review the processing notice and confirm the initial submission. Guest PDF extraction has its own upload confirmation.
3. Extract native PDF text or automatically recognize scanned pages; handle a supplied PDF password when necessary.
4. Run baseline skill and qualification analysis without requiring a generative AI service.
5. Inspect recognized-skill coverage, required/preferred qualifications, supporting excerpts, missing evidence, wording flags and entity graphs.
6. Optionally request detailed AI review after a separate confirmation.
7. Open the Resume workspace, inspect constrained suggestions or submit an individually typed edit for checking.
8. Review changed quantities, responsibility, skills, units or qualifiers; accept supported edits or retain the source wording.
9. Reanalyze the selected revision, change section order where supported, or undo accepted changes.
10. Download the reviewed version as PDF or text, or print it.
11. Explore related occupations, target-role gaps, public job listings and compatible India salary references.
12. Clear the session to reset the current tab's application state.

The main interface retains Analyze, Results, Graphs and Resume tabs. A simplified guest interface, fictional-example review workspace, privacy page and separate fictional AI demo are also implemented.

## 5. Contributions and implementation details

### 5.1 Product architecture and application design

- Designed a layered application with a TypeScript/React frontend, Python API, document-processing workers, evidence-analysis modules, optional AI services and separate research-model paths.
- Defined a useful CPU baseline so analysis, checked editing and export remain available without a generative model or Gemini API key.
- Separated baseline results from optional model outputs, retaining the meaning of the recognized-skill score.
- Kept AI generation, proposal validation, user acceptance, revision reconstruction and final export as distinct steps.
- Maintained local/private and hosted-mode configurations with explicit capability checks and server-side route restrictions.
- Organized architecture notes, task handoffs, reproducibility instructions and dated verification evidence under a structured `.AI` directory.

### 5.2 Full-stack interface and user experience

- Built the responsive application using Next.js, React, TypeScript and Tailwind CSS.
- Implemented coordinated Analyze, Results, Graphs and Resume workspaces, including source evidence, reusable disclosures and themed selection controls.
- Developed a shared visual system with consistent typography, surfaces, fields, metallic actions and a hero-specific aurora background.
- Implemented a header that collapses into centered floating navigation when scrolling, with a compact mobile menu and reduced-motion support.
- Preserved visited-tab drafts, controls and scroll positions while rejecting stale responses after document changes.
- Added delayed skeletons, progress announcements, real byte-based PDF upload progress, cancellation, timeout guidance and retryable error states.
- Kept editing and export usable while separately requested AI work is pending.
- Added accessible confirmation dialogs with keyboard containment, initial Cancel focus, Escape/backdrop cancellation and focus restoration.

### 5.3 Backend APIs and input validation

- Built FastAPI endpoints for text/PDF analysis, document extraction, edit checking, reviewed previews, export, career recommendations, salary comparison and public job import.
- Used Pydantic schemas to validate inputs and structured AI results, including rejection of unexpected fields on strict request models.
- Added suitability checks that prompt the user to review likely assignments or job postings before treating them as résumés.
- Implemented body-size limits, upload deadlines, concurrency bounds and public-mode rate limits.
- Added explicit unavailable, busy, timeout and failure responses, with frontend recovery behavior.
- Configured API response caching policies, CORS, optional private access-token handling and restricted public routes.

### 5.4 Evidence-linked matching and qualification analysis

- Implemented canonical skill recognition, aliases and source-line evidence extraction.
- Calculated coverage as the share of recognized job skills found in the résumé.
- Added contextual checks for required/preferred qualifications, alternatives, negation, proficiency and uncertain qualification evidence.
- Distinguished an applied activity from a skill mention or learning-only statement.
- Presented source excerpts alongside requirements and gaps so users can inspect the reasoning.
- Added entity and relationship graph views to support document exploration.

The baseline score is not a hiring probability, employer ATS acceptance estimate or validated prediction of suitability.

### 5.5 Controlled résumé rewriting and export correctness

- Implemented constrained wording transformations and a typed-edit auditor.
- Checked protected facts such as quantities/dates, units, recognized skills, qualifiers and supporting-versus-leading responsibility.
- Kept unfamiliar or unsupported free-form wording in a review-required/advisory state rather than automatically approving it.
- Added source/job-bound, signed, expiring proposal tokens for AI-generated changes where applicable.
- Rejected stale source lines, duplicate/conflicting changes and unsupported edits during server-side reconstruction.
- Reused reviewed reconstruction for previews and PDF export so an unreviewed form change cannot silently alter the downloaded résumé.
- Implemented accepted-edit reanalysis, undo, section ordering, text download and Print.
- Generated paginated PDFs with embedded Noto Sans fonts and HarfBuzz shaping.

Representative demonstration:

| Text | Outcome |
| --- | --- |
| `Helped with SQL reporting for 4 internal teams.` | Original source |
| `Led SQL reporting for 40 internal teams.` | Flags both responsibility and quantity changes |
| `Supported SQL reporting for 4 internal teams.` | Supported transformation can be reviewed, accepted and exported |

These checks deliberately do not guarantee that every semantically different statement can be classified correctly.

### 5.6 AI review, generation and provider separation

- Integrated Ollama and Gemma 4 E4B for optional self-hosted résumé review and rewrite generation.
- Defined structured review outputs for ATS/structure, technical evidence and recruiter clarity perspectives.
- Checked returned evidence quotes against the submitted source before presenting grounded findings.
- Added source-backed qualification explanations, contextual job-description flags and career ideas to optional review results.
- Applied schema validation, prompt/input limits, bounded inference concurrency and explicit error handling.
- Kept real-document review and rewriting on the self-hosted service in the current hosted architecture.
- Added a separate Gemini demo whose API loads a repository-owned fictional résumé and job description; visitor documents cannot be supplied through that endpoint.
- Restricted general Gemini writing tips to fixed server-selected topics that exclude visitor documents.
- Kept Gemini credentials server-side and the features disabled until provider configuration and eligibility are confirmed.

Gemma is an integrated pretrained foundation model; the project does not claim to have trained it. Live self-hosted review/rewriting was verified. Gemini transport and UI boundaries were tested with mocks; live Gemini acceptance remains pending.

### 5.7 NLP, semantic retrieval and experimental ML

| Component | Work performed and purpose | Evidence/status |
| --- | --- | --- |
| MiniLM | Integrated sentence embeddings for related-passage retrieval and optional hybrid occupation ranking | Real local/Docker inference verified; broad relevance validation pending |
| spaCy and entity graphs | Combined pretrained English NER with canonical career spans and observed source relationships | Integrated document/semantic pipeline; not a custom career-NER accuracy claim |
| Siamese GAT | Implemented experimental entity-graph semantic matching using PyTorch/PyTorch Geometric | Synthetic-data experiments and real Docker execution; supported-role restrictions retained |
| BERT and Snorkel | Built experimental job-description phrase classification and weak-label workflows | Local execution verified; fictional/synthetic labels limit generalization |
| T5 | Implemented an experimental rewrite-proposal path with downstream fact checks and Gemma validation | Experimental research path; not a validated general rewriting service |
| GraphSAGE | Implemented a separate career-transition experiment using historical structured career data | Execution verified; recorded ranking did not justify replacing the simpler recommendation baseline |

ML work included acquisition/provenance records, reproducible configuration, separate evaluation splits, optional model availability checks and CPU-only inference packaging. Model artifacts and downloaded datasets are provisioned separately rather than embedded in the public repository.

### 5.8 Career exploration, salary tools and job import

- Built occupation recommendations over sourced ESCO profiles using IDF-weighted lexical retrieval, optional MiniLM similarity and bounded essential-skill evidence.
- Added a CPU-only fallback that does not require a language model or GPU.
- Connected recommendation explanations to activity quotes, skill mentions, learning statements and missing requirements.
- Supported current-role context, explicit target-role comparisons and occupation exploration.
- Implemented India salary comparison with INR amount/unit normalization, experience bands, source dates and base-pay versus total-compensation compatibility checks.
- Retained existing reference coverage and local benchmark import; broad salary-market expansion is not claimed.
- Integrated bounded public-feed import from Arbeitnow and Remote OK, with attribution, content cleanup, cached listings and résumé-free outbound requests.

### 5.9 PDF processing and automatic OCR

- Supported native-text, scanned, mixed-content and password-protected PDFs.
- Automatically detected image-dominated pages with sparse native text and invoked bundled RapidOCR CPU recognition only where needed.
- Preserved page order in mixed documents and skipped unnecessary OCR for blank pages.
- Isolated parsing/OCR in a subprocess with an execution timeout and resource limits.
- Bounded uploaded file size, page count, scanned-page count and extracted text length.
- Fixed resource exhaustion caused by host-sized OpenCV/BLAS thread pools in constrained containers.
- Closed multipart uploads on successful extraction and failure; added cleanup regression coverage for simulated timeouts and interrupted request bodies.

### 5.10 Docker, privacy and delivery engineering

- Packaged Next.js, FastAPI and optional Ollama services with Docker Compose, health checks and reproducible startup instructions.
- Added separate Compose overlays for career assets, CPU inference models, hosted mode and self-hosted document AI.
- Preserved model caches in an explicit persistent volume and used read-only mounts for model/profile assets.
- Connected the hosted API to the AI service through an internal Docker network without publishing the model port.
- Configured hosted API/frontend containers with read-only root filesystems and memory-backed temporary storage.
- Added processing notices, separate AI confirmations, a privacy page and runtime-configurable privacy contact fields.
- Kept application work in tab memory, with no saved résumé-history database and no automatic use of uploads for training.
- Added size-bounded diagnostic log rotation and performed fictional-marker checks of logs, temporary files and AI caches.
- Used separate CPU coding/static verification and GPU-laptop model acceptance workflows, with revision-specific handoffs and reports.

This is privacy-aware engineering, not a claim of complete privacy, secure memory erasure, legal certification or audited public-host compliance.

## 6. Technology and demonstrated skills

| Area | Technologies and techniques |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix Select, Lucide icons, responsive CSS, accessible native dialogs |
| Backend | Python, FastAPI, Pydantic, Uvicorn, JSON APIs, asynchronous orchestration, bounded worker/thread execution |
| AI generation | Ollama, Gemma 4 E4B, structured JSON output, schema validation, source quote checks, prompt/input bounds |
| NLP and ML | MiniLM, sentence-transformers, spaCy, Transformers, PyTorch, PyTorch Geometric, GAT, BERT, Snorkel, T5, GraphSAGE |
| Documents | pdfplumber, PyPDF2, RapidOCR, ONNX Runtime, pypdfium2, ReportLab, HarfBuzz, embedded fonts |
| Retrieval and data | ESCO occupation taxonomy, IDF-weighted retrieval, hybrid ranking, provenance/checksums, synthetic development fixtures |
| Delivery | Docker, Docker Compose, Linux containers on Windows, NVIDIA GPU integration, private networks, persistent/read-only mounts |
| Verification | Python unittest, Node regression tests, Playwright browser acceptance, API smoke tests, lint, TypeScript checks, production builds |
| Performance | Lazy loading, immutable asset caching, WOFF2 compression, state retention, stale-response rejection, simulated slow-4G/CPU testing |
| Engineering workflow | Git/GitHub, PowerShell, Codex-assisted development, CPU/GPU handoffs, architecture notes, reproducible verification reports |

Keywords describe actual project work. Job-specific technologies outside the demonstrated stack must not be inferred from general role titles.

## 7. Measured results and their scope

Results below come from recorded development verification, not a new benchmark run for this profile. Earlier reports can contain dated local/unpushed markers describing the state at their original test checkpoint.

| Result | What can be stated | Conditions and limitations |
| --- | --- | --- |
| 124 Python tests passed | Verified automated checks across application workflows and regressions | Recorded complete suite; not a code-coverage percentage or independent model evaluation |
| Frontend/build checks passed | ESLint, TypeScript and Docker production builds passed | Build success is separate from public-host acceptance |
| Responsive acceptance | Verified selected workflows at 320, 390, 768 and 1440 px across recorded checks | No claim of every device/browser combination |
| Slow-4G first contentful paint | 848 ms median across five simulated cold-mobile runs | 1.6 Mbps down, 0.75 Mbps up, 150 ms latency, Chromium 4× CPU throttling; local Docker lab, not field performance |
| Initial resource transfer | Approximately 571 KB before optimization and 430 KB afterward | Reported subresource samples; different from total hosted page weight or a universal speedup |
| Font optimization | WOFF2 reduced the font from 569,208 to 194,228 bytes while retaining the mapped characters | Static font artifact comparison; original TTF retained for PDF/other consumers |
| Tab rendering | 53.5 ms median over 20 observations | Click-to-second-frame after event delivery; not field INP |
| Large slow upload recovery | A 5,115,370-byte PDF completed with HTTP 200 in 55.29 s under simulated slow upload | One lab sample; upload progress and processing limits retained |
| Career recommendation development set | Expected occupation family ranked first improved from 6/12 to 10/12; hybrid family top-five retrieval reached 12/12 | Twelve fictional development cases; exact target top-five stayed 10/12; not real-world career accuracy |
| Career consistency checks | 39/39 model-backed invariants passed | Narrow source/evidence and ranking-invariance checks; not a fairness certification |
| Constrained offline OCR | Extracted a fictional scanned PDF with no network, 1 CPU and 1 GiB container RAM | Recorded 12.69 s and approximately 357 MiB parser child peak resident memory for that fixture |
| No-key API workflow | Full fictional guest smoke completed in 2.82 s | Local API sequence, not an end-user completion-time or production SLA claim |
| Privacy probe | No unique fictional document marker found in inspected frontend/API/AI logs or AI model/GPU/temporary caches | Scoped spot-check; does not prove zero retention or inspect public-host backups/swap |

## 8. Résumé-ready achievement bank

The bullet IDs support selecting relevant achievements without treating the entire list as one résumé entry.

### Architecture and full-stack delivery

- **A1:** Designed and built CareerLens, a Next.js/TypeScript and FastAPI résumé platform integrating job-requirement evidence, controlled editing, career exploration and reviewed PDF export.
- **A2:** Architected a CPU-first analysis workflow with separately requested AI services, preserving editing and export availability during model inference and provider failures.
- **A3:** Implemented shared source-based revision reconstruction for previews and exports, rejecting stale, conflicting and unsupported changes before generating the downloaded résumé.

### Backend and document engineering

- **B1:** Developed validated FastAPI endpoints for résumé/PDF analysis, evidence checks, edit auditing and exports, with request-size limits, rate bounds and concurrency controls.
- **B2:** Implemented automatic scanned-PDF OCR in resource-bounded subprocesses, supporting mixed and encrypted documents with timeout, upload-cleanup and reading-order checks.
- **B3:** Built paginated PDF export with embedded fonts and HarfBuzz shaping, verifying downloaded text against the accepted source revision.

### AI and NLP engineering

- **C1:** Integrated self-hosted Gemma through Ollama for structured résumé review and rewrite proposals, adding schema validation, source-quote checks and protected-fact validation.
- **C2:** Implemented a typed-edit auditor that flags changes to quantities, responsibility, skills, units and qualifiers before supported wording can be accepted.
- **C3:** Developed hybrid ESCO occupation retrieval using IDF-weighted text, MiniLM similarity and skill evidence, improving first-ranked occupation-family retrieval from 6/12 to 10/12 fictional cases.
- **C4:** Implemented and evaluated experimental MiniLM, GAT, BERT/Snorkel, T5 and GraphSAGE paths, retaining explicit synthetic-data and model-availability boundaries.
- **C5:** Separated self-hosted document AI from a fixture-only Gemini demo, enforcing server-owned sample inputs and keeping real résumé text outside the Gemini paths.

### Performance, reliability and UX

- **D1:** Optimized frontend loading through WOFF2 compression, immutable static caching and lazy loading, reducing sampled initial subresource transfer from approximately 571 KB to 430 KB.
- **D2:** Measured 848 ms median first contentful paint across five simulated slow-4G mobile runs after optimizing initial rendering and asset delivery.
- **D3:** Implemented draft-preserving tab navigation, stale-response rejection, upload progress, cancellation and skeleton/error states; verified responsive edit/export workflows on desktop and mobile.
- **D4:** Added accessible provider-specific AI confirmation dialogs with focus containment/restoration and cancellation checks that verified zero outbound requests before approval.

### Verification, infrastructure and delivery

- **E1:** Verified the application with 124 passing Python tests, lint/type checks, Docker builds, API smoke tests and Playwright browser acceptance covering editing and reviewed export.
- **E2:** Packaged frontend, API and optional GPU-backed AI with Docker Compose, private networking, health checks, persistent model caches and read-only model/profile mounts.
- **E3:** Implemented privacy-aware document handling with in-tab state, memory-backed temporary storage and bounded logs; verified upload cleanup and fictional-marker absence in inspected storage/log paths.
- **E4:** Used Codex-assisted development with separate CPU coding and GPU verification workflows, maintaining reproducible handoffs, failure evidence and revision-linked acceptance reports.

## 9. Matching the project to a job description

| Target role | Most relevant evidence | Suggested bullet IDs |
| --- | --- | --- |
| Senior Full-Stack Engineer | Application ownership, React/Next.js, Python APIs, complete document workflow, responsive behavior | A1, A3, D3, E1 |
| Backend Engineer | Validation, resource bounds, document workers, revision correctness, reliable exports | B1, B2, A3, B3 |
| AI Application / GenAI Engineer | LLM integration, structured output, source-grounded checks, provider routing, deterministic fallback | C1, C2, C5, A2 |
| NLP / Applied ML Engineer | Passage retrieval, entity graphs, hybrid ranking, experiments and qualified evaluation | C3, C4, C1, E1 |
| Software / Solution Architect | Layered boundaries, CPU/GPU separation, optional service dependencies, deployment configurations | A1, A2, A3, E2 |
| Frontend Engineer | Responsive UI, accessibility, state retention, asset loading and browser measurements | D1, D2, D3, D4 |
| Platform / Reliability Engineer | Container packaging, isolation, bounded processing, observability limits and recovery | E2, B2, E3, E1 |
| Technical Lead / Engineering Lead | End-to-end technical decisions, verification discipline and tradeoff ownership | A1, A2, E1, E4 |

Leadership positioning refers to technical ownership of this individual project. It does not imply a managed team, direct reports, hiring authority, enterprise rollout or commercial adoption.

### Example compact résumé entry

**CareerLens — Evidence-linked Résumé Analysis and Editing**  
**Role:** Sole Developer / Architect · **Stack:** Next.js, TypeScript, Python, FastAPI, Ollama, Docker

- Designed and built an end-to-end résumé comparison, evidence review and editing workflow with optional AI feedback and server-validated PDF export.
- Implemented source-based edit checks and revision reconstruction to flag changed quantities/responsibility and reject unsupported or stale edits during export.
- Added automatic PDF OCR, responsive draft-preserving workspaces and bounded processing; verified the application with 124 Python tests and Docker/browser acceptance checks.

**Repository:** https://github.com/GaneshPaulbudhe/Resume_screen

## 10. Interview examples and engineering decisions

### Preventing an AI suggestion from becoming an unsupported résumé claim

**Problem:** Stronger wording could change supporting work into leadership or increase the reported metric.  
**Implementation:** Separated generation from validation and acceptance; audited protected facts and constrained transformations; rechecked reconstructed output on the server.  
**Evidence:** The fictional SQL example flags both the leadership and 4-to-40 change while permitting the supported wording and verified PDF.  
**Tradeoff:** Restricting automatic approval limits paraphrase flexibility, so unfamiliar wording is explicitly left for review.

### Keeping the application useful during inference

**Problem:** Model startup and inference can delay results or leave the user waiting.  
**Implementation:** Delivered deterministic baseline results first, requested optional AI separately, retained tab state, added cancellation/error feedback and version-guarded responses.  
**Evidence:** Browser checks preserved drafts and kept export available while optional work was pending.  
**Tradeoff:** Client cancellation ends waiting and discards stale responses; already-running server inference can continue within its own bounds.

### Making OCR work on a constrained CPU host

**Problem:** Scanned PDFs need recognition, while host-sized OpenCV/BLAS thread pools exhausted parser resources in the restricted container.  
**Implementation:** Detected scans automatically, bounded OCR pages, isolated parsing and limited native thread pools.  
**Evidence:** Native, scanned, mixed and encrypted fixtures passed; offline OCR worked under the recorded 1-CPU/1-GiB constraints.  
**Tradeoff:** The service retains limits on scanned pages, document size and processing time.

### Choosing evidence-aware retrieval over an underperforming career experiment

**Problem:** A graph-model label or similarity score alone did not establish useful occupation recommendations.  
**Implementation:** Added IDF-weighted retrieval, optional MiniLM ranking and explicit skill/activity evidence; kept GraphSAGE as a separate experiment.  
**Evidence:** Broad occupation-family retrieval improved on the twelve-case development set, with exact-target limitations still recorded.  
**Tradeoff:** Recommendations remain exploratory and need independent qualification/relevance review.

## 11. Scope boundaries for accurate reuse

### Implemented and locally verified

Core analysis, evidence views, checked editing, undo, reviewed export, automatic OCR, responsive workspaces, optional self-hosted review/rewriting, career tools with provisioned profiles, existing salary comparisons and bounded hosted Docker configuration.

### Implemented with material limitations

- Semantic/research models require separately provisioned assets and remain experimentally evaluated.
- Gemini demo/tips integration has mocked boundary verification but no recorded eligible live-provider acceptance.
- Career recommendation evaluation is based on small fictional development cases and historical experiments.
- Salary comparison is limited by existing reference coverage and compatible compensation definitions.
- Privacy mechanisms are implemented locally; a monitored contact and selected public-host acceptance remain pending at the evidence snapshot.

### Claims this project does not support

- A publicly launched, production-scale SaaS serving a stated number of users.
- A proven increase in interview callbacks, ATS acceptance, hiring success or recruiter conversion.
- A validated automated hiring or candidate-selection system.
- Broad real-world recommendation accuracy, certified fairness or legal/privacy compliance.
- Guaranteed factual correctness of source résumés or every possible rewrite.
- Training Gemma from scratch, live Gemini production acceptance, cloud autoscaling, enterprise SSO or a completed native mobile app.
- Competition awards, commercial revenue, managed-team size or production service-level guarantees.

## 12. Evidence and source references

The links below are pinned to the source snapshot so this file remains useful when copied into a separate portfolio repository. Repository source links establish implementation; reports establish the specific historical verification recorded there.

- [Repository snapshot and README](https://github.com/GaneshPaulbudhe/Resume_screen/tree/b41a8d57054c447238f602318f7c0d68f3b854f1)
- [FastAPI endpoints and orchestration](https://github.com/GaneshPaulbudhe/Resume_screen/blob/b41a8d57054c447238f602318f7c0d68f3b854f1/main.py)
- [Typed-edit claim auditor](https://github.com/GaneshPaulbudhe/Resume_screen/blob/b41a8d57054c447238f602318f7c0d68f3b854f1/ml/claim_auditor.py)
- [Reviewed revision reconstruction](https://github.com/GaneshPaulbudhe/Resume_screen/blob/b41a8d57054c447238f602318f7c0d68f3b854f1/ml/reviewed_revision.py)
- [Responsiveness measurements](https://github.com/GaneshPaulbudhe/Resume_screen/blob/b41a8d57054c447238f602318f7c0d68f3b854f1/.AI/reports/2026-12-21-performance-implementation.md)
- [Career development evaluation](https://github.com/GaneshPaulbudhe/Resume_screen/blob/b41a8d57054c447238f602318f7c0d68f3b854f1/.AI/reports/2026-12-20-career-recommendations.md)
- [Automatic OCR verification](https://github.com/GaneshPaulbudhe/Resume_screen/blob/b41a8d57054c447238f602318f7c0d68f3b854f1/.AI/reports/2026-12-21-automatic-ocr.md)
- [Hosted AI integration verification](https://github.com/GaneshPaulbudhe/Resume_screen/blob/b41a8d57054c447238f602318f7c0d68f3b854f1/.AI/reports/2026-12-21-hosted-ai-providers.md)
- [Privacy, 124-test checkpoint and browser acceptance](https://github.com/GaneshPaulbudhe/Resume_screen/blob/b41a8d57054c447238f602318f7c0d68f3b854f1/.AI/reports/2026-12-21-privacy-confirmations.md)
- [Data provenance and research limitations](https://github.com/GaneshPaulbudhe/Resume_screen/blob/b41a8d57054c447238f602318f7c0d68f3b854f1/.AI/context/reference/DATA_SOURCES.md)

For future résumé tailoring, retain metric conditions, select achievements that match the role, and refresh deployment/provider status before changing any pending claim to completed.
