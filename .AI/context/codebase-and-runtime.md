# Codebase and runtime

| Area | Entry point |
| --- | --- |
| Frontend and npm scripts | [app](../../app), [package.json](../../package.json) |
| FastAPI and local launcher | [main.py](../../main.py), [scripts/python_env.py](../../scripts/python_env.py) |
| Source analysis and local model transport | [ml](../../ml), [integrations](../../integrations) |
| Examples and research | [data](../../data), [training](../../training), [evaluation](../../evaluation) |
| Containers and build inputs | [Compose](../../docker-compose.yml), [Docker files](../../docker), [Python requirements](../../requirements) |
| Tests and smoke commands | [tests](../../tests), [scripts](../../scripts) |
| User setup and developer details | [README](../../README.md), [project structure](reference/PROJECT_STRUCTURE.md) |

Run `npm run dev:all` from the root for native startup after following the [installation steps](../../README.md#run-locally). Start native Ollama if using Gemma. Alternatively, `docker compose up -d --build --wait` starts the CPU baseline. Follow the [Gemma startup steps](../../README.md#add-local-gemma) on the GPU machine to start Ollama, run the initializer, and confirm model readiness. The UI defaults to port 3000 and FastAPI to port 8001. Use `GET /health` to check feature availability separately from service reachability.

The [release follow-up](../reports/2026-12-20-release-fixes.md) records the standalone frontend and native API checks on Windows. The [GPU report](../reports/2026-12-20-gpu-challenge-verification.md) records Docker and Gemma results for the earlier CPU batch. Retest the new Compose flow on the GPU laptop.
