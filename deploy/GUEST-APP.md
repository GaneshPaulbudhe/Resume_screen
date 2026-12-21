# Full guest application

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

- The browser keeps the source, job, decisions, password and results in React memory. It uses neither browser storage nor a result database. Reload starts fresh. Clear session cancels requests, advances the local revision, clears inputs and file controls, and discards late responses. A browser history cache restoration triggers a fresh reload. Downloaded files remain with the visitor.
- Text and PDFs are processed by the deployment server, not exclusively on the visitor's device. PDFs travel through an isolated parser over pipes, with one guest parser at a time. It has a 45-second timeout, 3 GiB worker virtual-address bound in the guest package, page and text limits and OS resource bounds. Uploaded spooled files close in `finally`, including failures. Scanned pages trigger bundled CPU OCR automatically, with no external recognition API. The parser writes no application document files. The container's temporary filesystem is memory backed. Host memory, swap and platform observability still require verification.
- The main interface combines original proposal IDs and checked typed edits through `/api/optimize-preview` and `/api/export-reviewed`. It retains the exact reviewed selection returned by the server, so unsaved checkbox/template changes do not silently change the downloaded revision. Both routes reconstruct from the source and reject stale lines, duplicates, conflicting changes and unapproved typed edits. The private model-proposal path retains signed expiring proposal tokens in page memory; the public package cannot generate them. No guest history can be fetched.
- Public mode allows the stateless workspace routes plus retained analysis/PDF upload, validated preview/export, jobs, career catalogs/recommendations/exploration and salary APIs. Graphs and word screening come from analysis responses. `/local` and `/review` are available; model controls report actual availability. Local model review/generation, arbitrary PDF export, `/docs` and `/openapi.json` remain denied. Health reports feature availability without research manifests. API responses use `no-store`; validation responses omit rejected values. API access logging is disabled to avoid recording query strings. Verify ingress and platform logs separately.
- Per-process bounds are 4 concurrent requests, 6 MB request bodies, a 120-second upload timeout, 120 requests/minute globally and 30 requests/minute per socket peer. The proxy's socket peer is shared by visitors; these are shared abuse bounds, not authenticated identities. Never trust arbitrary `X-Forwarded-For`. Check a trusted ingress limit and document any capacity adjustments before adding replicas.

## Optional AI

The guest CPU path never needs a key. The generic tip endpoint accepts exactly one of three fixed topic identifiers and rejects extra fields. The server constructs an allowlisted prompt. It sends neither visitor documents, raw edits, headers, identifiers nor passwords to Gemini. Responses are advisory text, rendered without HTML, and cannot approve changes or affect coverage. It limits all calls, including failures, to 2/minute and 20/day per worker; it never retries or falls back to a different model.

Enable only after the owner has verified the actual distribution against [Gemini terms](https://ai.google.dev/gemini-api/terms), age and region requirements, an unbilled project and a currently eligible free model and quota. Set the private `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_ELIGIBILITY_CONFIRMED=true` and `GEMINI_FREE_TIER_CONFIRMED=true`. The application cannot verify an account's billing configuration. Environment flags record an operator assertion, not proof of zero charges. Keep billing disabled and do not enable paid overflow. No live provider check has been performed for this release.

The native private stack also supports separate Gemma review at `/api/workspace/review`. That explicit local request includes both documents; the UI remains usable during inference. Changes to source, job, selected bullet or revision discard old feedback. The guest deployment blocks this route.

## Select and verify a zero-cost host

No host or account has been chosen. The existing laptop can run this package; any external tunnel or publication requires owner approval. Before selecting a service, verify current free compute eligibility without a card or paid overflow, HTTPS, Next.js and Python worker memory, request timeouts, sleeping behavior, logs, and the host's handling of sensitive inputs. Do not claim zero cost merely because a service has a free static tier. On 20 December 2026 the [Spaces overview](https://huggingface.co/docs/hub/en/spaces-overview) stated Docker Spaces require a paid plan to create; that does not satisfy the current budget without a separately confirmed entitlement.

## Release and rollback

1. Freeze a reviewed commit and record `git rev-parse HEAD`. Run Python checks, lint, production build, PDF checks and the guest smoke script. Inspect the full workflow at desktop/mobile widths with keyboard controls and separate browser sessions.
2. Tag the prior backend/frontend images with the previous release SHA locally before building the candidate. Retain those images; do not prune them during acceptance. Keep credentials outside images and Git.
3. Configure approved HTTPS ingress to the frontend only. Disable content/query logging and persistent document storage, cap anonymous traffic and keep backend/model ports private. Avoid paid upgrades and automatic overflow.
4. From another network, check trusted HTTPS, fresh typed edits, blocked exaggeration, accurate export text, reset, reload/back, cancellation, two sessions, private route denial and failure recovery. Inspect platform logs and temporary-file cleanup on success, failure, interruption and timeout. Record URL, SHA, image IDs, timestamps, host limits and failures.
5. If verification fails, stop the candidate, retag the retained images as the Compose service images and run `docker compose -p careerlens-guest -f compose.guest.yml up -d --no-build --wait`. Repeat the smoke workflow. Record the restored revision. Do not announce launch or submission before confirmation.

## Independent evaluation

The [label template](../evaluation/claim_review_template.jsonl) is explicitly fictional development data. Replace it with separately permitted, held-out cases and two independent reviewer identifiers per case before reporting human evaluation. Run:

```powershell
.\.venv\Scripts\python.exe scripts/evaluate_claims.py evaluation/claim_review_template.jsonl --kind synthetic
# Keep private holdout inputs outside Git.
.\.venv\Scripts\python.exe scripts/evaluate_claims.py C:\private\reviewed-holdout.jsonl --kind human
```

The evaluator reports confusion counts by category, unsafe approvals, useful blocks and uncertain useful edits, with the base revision and dirty-worktree status. It does not copy document text into the aggregate output. Reviewer identifiers are required metadata; the tool cannot attest that reviewers are independent. Follow [the evaluation protocol](../.AI/tasks/TASK-1-plan.md) for matching labels and first-time user studies. Synthetic checks cannot close CL-08.
