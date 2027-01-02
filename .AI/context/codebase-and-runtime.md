# Codebase and runtime

## Current deployment target · 1 January 2027

The [audit](../reports/2027-01-01-release-audit.md) verified the development Docker Desktop project `careerlens-hybrid` at http://127.0.0.1:3010. The [profile](../../deploy/GUEST-APP.md#masked-document-review) merges guest, career, demo, Gemini and staging AI in that order. It uses an external Qwen volume and local ESCO files. The [mTLS rehearsal](../../deploy/STAGING.md) on 3443 is a separate configuration. Neither profile establishes public access or Ubuntu readiness.

The [final Ubuntu retest](../reports/2027-01-01-ubuntu-final-retest.md) passed with the compact Qwen profile on loopback. Review took 33.1 s and rewrite 33.3 s. The [initial setup](../reports/2027-01-01-ubuntu-local.md) verified base and OCR before the compact changes. The laptop profile uses a 45-second local AI budget, one operation at a time and three short recommendations. The restricted deployment adds a dedicated Gemini adapter as primary for approved masked review and rewrite. The offline laptop profile is only a fallback rehearsal. [Ubuntu hybrid rehearsal](../reports/2027-01-01-ubuntu-rehearsal.md) passed on retry. The isolated review stack replaced the loopback listener. The [24-hour owner-only test](../reports/2027-01-01-ubuntu-rehearsal.md#restricted-test-window) uses a single connector with restart disabled for the test.

Follow the [laptop launcher guide](../../deploy/LAPTOP.md). Run [Ubuntu preflight](../tasks/TASK-1-plan.md#ubuntu-preflight) on the separate AMD A12 machine. Record exact overlay order, limits and digests. Start without an external key. Keep masked Gemini restricted to approved fictional testing. Oracle is a later migration.

## Earlier private development configuration

**Private model runtime (21 December 2026)** the same `careerlens-testing` stack now also uses `-f compose.models.yml`. MiniLM passage retrieval, BERT wording and semantic GAT have real Docker inference and enabled UI controls. Start with `docker compose -p careerlens-testing -f docker-compose.yml -f compose.career.yml -f compose.models.yml --profile ai up -d --build --wait`; retain the model override on subsequent starts. The dependency image uses CPU-only Torch, pinned inference packages and read-only existing artifact mounts. Models run offline; root baseline Compose remains lightweight. Automatic OCR is now enabled in default and guest Docker builds; see the [OCR verification](../reports/2026-12-21-automatic-ocr.md). See [verification and scope](../reports/2026-12-21-docker-advanced-models.md).

| Area | Entry point |
| --- | --- |
| Frontend and npm scripts | [app](../../app), [package.json](../../package.json) |
| Guest workflow and claim checking | [workspace router](../../ml/guest_workspace.py), [auditor](../../ml/claim_auditor.py) |
| Restricted guest staging | [compose.guest.yml](../../compose.guest.yml), [runbook](../../deploy/GUEST-APP.md) |
| FastAPI and local launcher | [main.py](../../main.py), [scripts/python_env.py](../../scripts/python_env.py) |
| Source analysis and local model transport | [ml](../../ml), [integrations](../../integrations) |
| Examples and research | [data](../../data), [training](../../training), [evaluation](../../evaluation) |
| Containers and build inputs | [Compose](../../docker-compose.yml), [Docker files](../../docker), [Python requirements](../../requirements) |
| Tests and smoke commands | [tests](../../tests), [scripts](../../scripts) |
| User setup and developer details | [README](../../README.md), [project structure](reference/PROJECT_STRUCTURE.md) |

Run `npm run dev:all` from the root for native startup after following the [installation steps](../../README.md#run-locally). Start native Ollama if using Gemma. Alternatively, `docker compose up -d --build --wait` starts the CPU baseline. Follow the [Gemma startup steps](../../README.md#add-local-gemma) on the GPU machine to start Ollama, run the initializer, and confirm model readiness. The UI defaults to port 3000 and FastAPI to port 8001. Use `GET /health` to check feature availability separately from service reachability.

The [interface restoration report](../reports/2026-12-20-interface-restoration.md) records the implementation on base `57339cd`. The familiar interface is at `/`; `/local` aliases it, `/review` retains the example workspace, and `/guest` preserves the simplified view. After the [requested cleanup](../reports/2026-12-20-runtime-cleanup.md), only `careerlens-testing` runs, at port 3000. Preview containers on 3010/8080 and the extra Ollama were removed; native verifiers on 3012/8012 were stopped. Their volumes, images and installed assets remain. Docker's base images still omit the optional research/OCR dependencies and assets used for the earlier native checks. Historical reports retain their original scope.

The career-improvement batch rebuilds the same three main containers using `docker compose -p careerlens-testing -f docker-compose.yml -f compose.career.yml --profile ai up -d --build`. The optional override mounts the existing public ESCO directory read-only without creating a missing directory, changing datasets or adding model dependencies. This enables CPU career matching in the stock image. Native `.venv` validation also exercises the existing local MiniLM hybrid path. No extra verification services are started. See the [career report](../reports/2026-12-20-career-recommendations.md).

The model cache is selected persistently by ignored local `.env` settings: `OLLAMA_VOLUME_NAME=resume-screen_ollama_data` and `OLLAMA_VOLUME_EXTERNAL=true`. The tracked Compose configuration supports these optional settings; fresh installations keep a project-local volume by default. This avoids losing the model mount when changing project names or recreating containers. The prior empty testing volume remains preserved. See the [cache recovery](../reports/2026-12-20-ollama-cache-recovery.md).
