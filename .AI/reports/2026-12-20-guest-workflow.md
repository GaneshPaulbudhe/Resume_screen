# Guest workflow implementation and local verification

Historical implementation checkpoint: the later [interface restoration report](2026-12-20-interface-restoration.md) supersedes this report's home-page layout and public route restrictions. The simplified layout is retained at `/guest`; the familiar interface is restored at the main route with the new improvements integrated.

Implemented on local branch `codex/testing`, based on `57339cdc0d192b5db4b6f9ec1bbbc473c313231b`. This report describes uncommitted working-tree changes on 20 December 2026; it is not a claim about a published commit or deployment. All documents used for checks were fictional. The pre-existing untracked `skills/` folder was preserved.

## Delivered behavior

- General claim comparisons now report changed numbers/dates (including common number words), units/currencies, recognized skills, qualifiers/negation, and responsibility separately. A quantity-only change does not receive a responsibility explanation. Exact supported phrase transformations can be accepted. Unfamiliar phrasing is marked `needs_review`, without an unsupported accusation of fabrication.
- The home page now provides one guest flow for text/PDF extraction, job requirements and source passages, typed edits, individual acceptance, reanalysis, undo, section ordering and PDF download. Existing local tools remain at `/local`, and the review workspace is retained for private use. The public guest mode returns 404 for those private pages and APIs.
- The server reconstructs each preview and export from the supplied original and revalidates all selected edits. Stale source lines, duplicate lines, blocked/uncertain changes and extra fields cannot bypass export checks. This proves comparison with the supplied document; it cannot attest that the original claims are true.
- Work is held in tab memory, without a guest database, saved history, browser storage or document-bearing approval tokens. Clear session removes UI inputs, selected files, passwords, edits and results, aborts pending requests and discards late replies. Input and revision changes also invalidate responses. PDF passwords clear immediately after use; history-cache restores trigger reload.
- Public API restrictions, bounded bodies/uploads/concurrency, shared request limits, sanitized validation, disabled API access logs and a separate CPU Compose package support private staging. Containers are non-root, read-only and resource bounded. One guest PDF parser runs at a time, with a 45-second timeout and a 512 MiB address-space bound in that package. Parser IPC uses pipes. Temporary directories were empty after tested processing.
- Optional local review is a separate request. Baseline work and PDF export remain available during inference. The generic Gemini integration accepts only fixed topic identifiers, builds fixed prompts on the server, forwards no visitor headers or content, and has shared 2/minute and 20/day call caps. It is disabled until private configuration and explicit eligibility/free-tier checks are supplied. No provider credentials were requested or changed.
- A reusable guest smoke script, aggregate claim evaluator and explicitly fictional labeling template support the next verification batch. The evaluator records revision and dirty-tree status and requires provenance; human-mode metadata requires two distinct reviewer identifiers. These checks cannot attest actual human review.

## Verification

| Check | Observed result |
| --- | --- |
| `python -m unittest discover -s tests -v` through `.venv` | 94 tests passed, including 10 guest tests and the existing optional research/OCR checks available on this machine |
| `npm run lint` and TypeScript checks | Passed |
| `npm run build` | Passed with locked Next.js 16.5.3; both native and Docker production builds completed |
| `npm run test:pdf` | Passed; existing Unicode and pagination coverage retained |
| `docker compose -p careerlens-guest-check -f compose.guest.yml up -d --build --wait` | Both frontend and backend healthy; only frontend loopback port 3010 published |
| `python scripts/guest_smoke.py` through `.venv` against rebuilt Docker | Passed in 3.09 seconds: baseline, individual/combined fact changes, safe edit, unchanged coverage, PDF contents, blocked export, PDF extraction and private route denial |
| Browser edit workflow | SQL quantity-only and combined quantity/responsibility changes explained; supported alternative accepted, reanalyzed and downloaded; undo restored the original |
| Actual downloaded PDF | Host PDF parser confirmed the accepted four-team wording and absence of the forty-team exaggeration |
| Browser PDF workflow | Upload extracted the expected text; password field cleared; section-order round trip completed |
| Session clearing and stale work | Delayed baseline response did not restore cleared data; delayed local AI reply was discarded after editing; reload started empty |
| Independent browsers and storage | Second browser context began empty; no localStorage/sessionStorage entries or guest result cookies |
| Responsive and keyboard use | Desktop 1440 px and mobile 390 px inspected; no mobile horizontal overflow; keyboard activation completed analysis, supported acceptance and PDF download |
| Private routes | `/local`, `/review`, `/api/analyze`, `/api/export-pdf`, `/api/workspace/review`, `/docs` and `/openapi.json` returned 404 in public mode |
| Operational privacy sample | Fictional input and a unique query marker absent from backend logs; backend `/tmp` empty following successful uploads; no document volumes in guest Compose |
| Template evaluator | Three synthetic development fixtures classified as expected; this is a harness check, not independent accuracy evidence |

Backend Docker image identifier was `e6f09d3bc5a6`; frontend `10abcbbfe949`. The local host used Windows, Docker Engine 29.2.1 and an RTX 4050 Laptop GPU with 6,141 MiB VRAM. A Docker memory sample before the final parser-limit change showed approximately 72 MiB backend and 40 MiB frontend after fictional requests; this is not a peak-memory/load result.

An old native `node_modules` tree initially contained Next.js 16.4.0, whose CLI rejected the build with a security upgrade warning. `npm ci` refreshed it from the existing lockfile to 16.5.3, matching Docker; the build and PDF checks then passed. No dependency manifest change was needed. The CLI-generated AGENTS upgrade-reminder block was retained. Existing PyTorch/dependency deprecation messages remain unrelated to acceptance results.

## Live local Gemma

An isolated native API/frontend at ports 8012/3012 used a temporary Ollama 0.21.1 container with the existing `gemma4:e4b` model directory mounted read-only. No new model download occurred. The initial unavailable-service path returned an explicit 503 and left export usable. After connecting the correct cache directory, both real review requests returned three reviewer perspectives.

| Observation | Value |
| --- | --- |
| Cold review through the browser | 184.043 s |
| Cold runner startup reported by Ollama | 108.05 s |
| Warm review through the browser | 48.305 s |
| Concurrent PDF download during cold review | Available; browser download event in 0.073 s |
| Model allocation reported by Ollama | 67% CPU / 33% GPU at 8192 context |
| Host GPU sample during inference | 3,511 MiB of 6,141 MiB used |

These are individual observations on a shared laptop, not a controlled latency benchmark. They include model-loading and system-load effects and do not establish a speedup over prior releases. Temporary native verifiers and the extra Ollama container were stopped after checks. The new guest Docker app remains available at http://localhost:3010; the prior running services were preserved.

## Evidence and remaining limits

![Fictional SQL edit with separate quantity and responsibility findings](media/guest-workspace.png)

The complete runbook is [GUEST-APP.md](../../deploy/GUEST-APP.md). Local regression tests do not establish independent matching accuracy, broad rewrite equivalence, hiring validity, first-time user completion or production readiness. Approval remains intentionally limited to supported transformations. Unknown paraphrases may be useful but cannot yet be applied.

CL-00 terms/invitation confirmation, CL-08 permitted holdout labeling and user sessions, and CL-09 recording/credits/submission remain open. CL-14 needs actual Gemini eligibility, an unbilled free model/account and a live provider check; it remains disabled. CL-15 needs a confirmed zero-cost host, protected staging and host-specific logs, interrupted/failed/timeout upload cleanup, anonymous traffic capacity, swap/observability checks, trusted external HTTPS, rollback exercise and external acceptance. No external publication or remote push occurred in this batch.
