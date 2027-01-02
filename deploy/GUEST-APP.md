# Full guest application

## Privacy before public launch

Set `PRIVACY_CONTACT_NAME` and `PRIVACY_CONTACT_EMAIL` to an approved, monitored project contact in the deployment environment. Both Compose frontends pass them at runtime; `/privacy` renders dynamically. Missing or malformed email leaves an explicit pending-launch message, and no Git identity is published automatically. Verify the displayed contact and mailbox before launch.

Hosted users must confirm age 18+, permission to share and acceptance of the current notice and terms. The API requires a random 30-minute receipt for document, salary and personalized career operations. The tab and one API process hold this in memory. Clear session requests withdrawal. A restart invalidates all receipts. Review and rewriting have separate dialogs and action headers. These are self-declarations, not identity checks or durable proof of consent. Never log bodies, filenames, query strings or permission and authorization headers.

Keep one API process until the receipt store and quotas are shared across workers. Uvicorn ignores forwarded addresses. The worker allows 120 calls per minute. Each verified permission session gets up to 30 per minute within that ceiling. Anonymous and grant traffic have separate 30/minute socket-peer buckets. See the [restricted HTTPS rehearsal](STAGING.md). Apply per-client limits at the trusted ingress and test with multiple clients before publication. The private API must have no other route from the internet. See the [operator runbook](INCIDENT-RESPONSE.md) and [launch review](../.AI/reports/2026-12-27-launch-review.md).

Hosted PDF uploads require an unlocked copy. Text entry, fictional examples and OCR are available. Job and occupation searches use POST bodies. Hosted external listing imports default off until both feeds are cleared for reuse, display, caching and downstream processing. Only then set `CAREERLENS_JOB_FEEDS_APPROVED=true` on the API and recreate the guest stack. Manual entry stays available.

The hosted backend/frontend and shared Ollama service rotate Docker diagnostic logs at 10 MB per file, at most three files per container. This is a size bound, not an age-based retention policy. Access logs are disabled on FastAPI; model diagnostics include paths, statuses, timings and internal addresses. Do not enable prompt/body logging. Check the actual ingress, host swap, platform logs, backups and access policy independently. See [privacy acceptance](../.AI/reports/2026-12-21-privacy-confirmations.md).

Run `.\.venv\Scripts\python.exe scripts/privacy_audit.py --ai` against the running preview for a fictional-marker storage/log check. The script prints aggregate results and configuration only. It reads the existing model cache without deleting it. `scripts/verify_privacy_browser.js` is a Playwright Page function for desktop/mobile confirmations and the full edit/export path; execute it with a Playwright-capable browser harness. This local evidence does not certify a public host or legal compliance.

This package runs the full familiar tabbed Next.js and FastAPI interface on CPU. The earlier simplified layout is preserved at `/guest`, and `/local` aliases the full interface. The review workspace remains at `/review`. This is separate from the read-only static fallback in [PUBLIC-DEMO.md](PUBLIC-DEMO.md). Public hosting and external HTTPS acceptance are pending.

## Start private staging

From the repository root, with Docker Desktop's Linux engine running:

```powershell
docker compose -p careerlens-guest -f compose.guest.yml up -d --build --wait
.\.venv\Scripts\python.exe scripts/guest_smoke.py --url http://localhost:3010
```

Open http://localhost:3010. Build the development virtual environment using the README if running the smoke script on the host. Stop with `docker compose -p careerlens-guest -f compose.guest.yml down`.

The backend has no host port. The frontend binds only to loopback. Both containers run as non-root users with read-only filesystems, bounded temporary filesystems, memory, CPU and process limits. No document volumes or Ollama services are included. The API runs one worker: rate and concurrency bounds are process-local. Run behind authenticated staging ingress until the selected host is verified.

## Workflow and privacy boundary

- The browser keeps the source, job, decisions, permission receipt and results in React memory. It uses neither browser storage nor a result database. Reload starts fresh. Clear session cancels requests, advances the local revision, clears inputs and file controls, and discards late responses. A browser history cache restoration triggers a fresh reload. Downloaded files remain with the visitor.
- Text and PDFs are processed by the deployment server, not exclusively on the visitor's device. PDFs travel through an isolated parser over pipes, with one guest parser at a time. It has a 45-second timeout, 3 GiB worker virtual-address bound in the guest package, page and text limits and OS resource bounds. Uploaded spooled files close in `finally`, including failures. Scanned pages trigger bundled CPU OCR automatically, with no external recognition API. The parser writes no application document files. The container's temporary filesystem is memory backed. Host memory, swap and platform observability still require verification.
- The main interface combines original proposal IDs and checked typed edits through `/api/optimize-preview` and `/api/export-reviewed`. It retains the exact reviewed selection returned by the server, so unsaved checkbox/template changes do not silently change the downloaded revision. Both routes reconstruct from the source and reject stale lines, duplicates, conflicting changes and unapproved typed edits. Optional document AI retains signed expiring proposal tokens in page memory; hosted generation requires the AI overlay. No guest history can be fetched.
- Public mode allows the stateless workspace routes, text/PDF analysis, validated editing/export, jobs, career tools and salary APIs. Graphs and wording screening come from analysis responses. Public views hide experimental model controls and historical model exploration. `/review` remains available. Optional document AI is enabled through the overlay below. Arbitrary PDF export and API documentation remain unavailable. Health exposes availability without research manifests. API responses use `no-store`, validation responses omit rejected values, and API access logging is disabled. Verify ingress and platform logs separately.

## Enable document AI on the same Docker host

Start the existing AI stack with the model cache provisioned. Create the internal network once and attach the existing Ollama service without publishing its port. For the testing laptop use the following commands.

```powershell
docker network create --internal careerlens-document-ai
docker network connect --alias ollama careerlens-document-ai careerlens-testing-ollama-1
docker compose -p careerlens-guest -f compose.guest.yml -f compose.hosted-ai.yml up -d --build --wait
```

If the Ollama container is replaced, attach its replacement to the internal network. Use `-f compose.career.yml` when the verified ESCO profile files are provisioned to enable career recommendations in the hosted CPU build. The optional MiniLM, BERT/Snorkel, GAT and GraphSAGE research paths are exercised separately in the private model stack.
- Per-process bounds are 4 concurrent requests, 6 MB request bodies, a 120-second upload timeout, 120 requests/minute globally and 30/minute per valid receipt or shared anonymous or grant bucket. Withdrawal bypasses these quotas and processing slots. Up to four additional authorized analysis, audit or export calls can wait 500 ms before receiving a busy response. Uploads and inference do not enter this queue. Session limits do not establish identity. Never trust arbitrary `X-Forwarded-For`. Check a trusted ingress limit and document any capacity adjustments before adding replicas.

## Optional AI

Core checks and self-hosted inference need no Gemini key. The base guest configuration omits external AI credentials. The Gemini overlay below runs a separate service. Its document route is off by default.

Review [provider terms](https://ai.google.dev/gemini-api/terms), distribution, age, geography and costs before considering any change. The default configuration permits only fixed tips and server-owned fictional examples. See the additional document controls below.

`/api/workspace/review` and `/api/rewrite-proposals` process user document text through the self-hosted service in the private stack or the optional hosted overlay. Editing and export remain usable during inference. Changes to the source or job discard old feedback. The base guest deployment disables both endpoints.

## First deployment target

The owner selected the Ubuntu AMD A12 laptop for initial testing. Follow [Ubuntu preflight](../.AI/tasks/TASK-1-plan.md#ubuntu-preflight) and the [ingress and recovery checks](../.AI/tasks/TASK-1-plan.md#laptop-ingress-and-recovery). Capacity, free DNS renewal and external access are unverified. The development commands below assume prepared assets on a different machine. The configured gateway uses client certificates. Never forward the unauthenticated development port as restricted staging. Keep external Gemini disabled for hosted visitors pending [review of masking and audience](../.AI/reports/2027-01-01-release-audit.md). Oracle Mumbai remains a later migration.

## Release and rollback

1. Freeze a reviewed commit and record `git rev-parse HEAD`. Run Python checks, lint, production build, PDF checks and the guest smoke script. Inspect the full workflow at desktop/mobile widths with keyboard controls and separate browser sessions.
2. Tag the prior backend/frontend images with the previous release SHA locally before building the candidate. Retain those images; do not prune them during acceptance. Keep credentials outside images and Git.
3. Configure approved HTTPS ingress to the frontend only. Disable content/query logging and persistent document storage, cap anonymous traffic and keep backend/model ports private. Avoid paid upgrades and automatic overflow.
4. From another network, check trusted HTTPS, fresh typed edits, blocked exaggeration, accurate export text, reset, reload/back, cancellation, two sessions, private route denial and failure recovery. Inspect platform logs and temporary-file cleanup on success, failure, interruption and timeout. Record URL, SHA, image IDs, timestamps, host limits and failures.
5. If verification fails, close external access and restore the previous image tags and configuration using the same approved project, overlays and environment. Run `docker compose` with those exact arguments and `up -d --no-build --wait`. A base-only restart can change access controls. Repeat the smoke workflow. Record the restored revision. Do not announce launch or submission before confirmation.

## Independent evaluation

The [label template](../evaluation/claim_review_template.jsonl) is explicitly fictional development data. Replace it with separately permitted, held-out cases and two independent reviewer identifiers per case before reporting human evaluation. Run:

```powershell
.\.venv\Scripts\python.exe scripts/evaluate_claims.py evaluation/claim_review_template.jsonl --kind synthetic
# Keep private holdout inputs outside Git.
.\.venv\Scripts\python.exe scripts/evaluate_claims.py C:\private\reviewed-holdout.jsonl --kind human
```

The evaluator reports confusion counts by category, unsafe approvals, useful blocks and uncertain useful edits, with the base revision and dirty-worktree status. It does not copy document text into the aggregate output. Reviewer identifiers are required metadata; the tool cannot attest that reviewers are independent. Follow [the evaluation protocol](../.AI/tasks/TASK-1-plan.md#independent-validation) for matching labels and first-time user studies. Synthetic checks cannot close CL-08.

## Automatic review on loopback

Run from the repository root with the ESCO catalogue prepared and a preloaded Ollama volume containing qwen3:1.7b. Use a dedicated ignored file containing only GEMINI_API_KEY, GEMINI_MODEL, GEMINI_ELIGIBILITY_CONFIRMED and GEMINI_FREE_TIER_CONFIRMED. Set confirmations only after checking eligibility. Docker mounts this file read-only in the fixture service. Never include it in an image or commit.

```powershell
$env:STAGING_MODEL='qwen3:1.7b'
$env:STAGING_MODEL_VOLUME='careerlens_t10_qwen_single'
$env:GEMINI_DEMO_ENV=(Resolve-Path tmp/benchmark.env).Path
$judge = @('-p','careerlens-guest','-f','compose.guest.yml','-f','compose.career.yml','-f','deploy/compose.demo.yml','-f','deploy/compose.gemini.yml','-f','deploy/compose.staging-ai.yml')
docker compose @judge up -d --build --wait
```

Open http://127.0.0.1:3010 and choose Explore a sample. Analyze, confirm processing and inspect the masking preview. Continue with AI runs review then wording suggestions. Use evidence only skips both. The preview may miss identifiers. Private processing uses the original text to preserve facts. No edit is applied automatically.

For a no-key rehearsal use an empty dedicated file instead of the credential file and recreate the Gemini service. The SQL example then uses Qwen. If both providers fail the existing evidence and rule-based suggestions remain available. The private Gemma stack is independent. For protected access see [staging](STAGING.md).

## Masked document review

Off by default. To reproduce the local hybrid profile, run the variable assignments above through `$judge`, then run the following in the same PowerShell session. Use only one project on port 3010 at a time.

```powershell
$env:CAREERLENS_MASKED_GEMINI='true'
$judge[1]='careerlens-hybrid'
docker compose @judge up -d --build --wait
```

Open http://127.0.0.1:3010 and change the sample to your own fictional example to exercise document masking. This enables the document API and the internal Gemini adapter together. Use `STAGING_MODEL=qwen3:1.7b`. For native FastAPI, set `CAREERLENS_MASKED_GEMINI=true` and `OLLAMA_MODEL=qwen3:1.7b` alongside the existing approved Gemini settings in the private environment. Restart affected services. The base Docker stack alone does not configure the adapter. Disable the switch and restart to return to private-only document processing.

Check [Google’s terms](https://ai.google.dev/gemini-api/terms) and operator eligibility before enabling. Unpaid requests must exclude personal, sensitive and confidential information. Masking is best effort. The server sees the original résumé and job text even when hosted. Google receives masked text and derived skills or bullet lines only after the user checks both previews and chooses **Send masked text to Gemini**. Use **Use Qwen only** or **Use evidence only** if identifying context remains. Uncertain masks have no external option. The SQL demo still takes its own fixed route.

Review and rewriting run separately. Each checks the same 30-minute approval against both inputs and previews, tied to the active receipt in hosted mode. The server restores original excerpts and edits in memory, checks them against the originals, and signs eligible edits. Qwen receives originals if Gemini fails validation or is unavailable. If Qwen also fails, baseline results remain usable. No installed key or provider response proves the text is anonymous.

Use the approved hybrid stack and Chrome with Playwright available. Run `node scripts/browser-hybrid.cjs` to inspect both previews and decline AI. Provider checks require explicit modes. Use `node scripts/browser-hybrid.cjs gemini main` for a live fictional request, `node scripts/browser-hybrid.cjs fallback guest` during an approved adapter outage, or `node scripts/browser-hybrid.cjs baseline guest` with both providers unavailable. Restore all affected services and verify health. Run `node scripts/browser-hybrid.cjs qwen main` to test private selection in the hybrid dialog. These checks require the hybrid preview configuration, which is off in [the Ubuntu launcher](LAPTOP.md).

Rehearse with fictional documents. Verify each operation’s provider in the Results status. Run `python -m unittest tests.test_hybrid_ai tests.test_document_privacy` for intercepted transport, placeholder, fallback and receipt checks. Never paste keys or personal material into test reports.
