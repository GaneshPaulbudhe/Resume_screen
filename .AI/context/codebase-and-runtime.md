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

Run `npm run dev:all` from the root for native startup after following the [installation steps](../../README.md#run-locally). Start native Ollama if using Gemma. Alternatively, `docker compose up -d` starts the Compose stack and prepares the local model. The UI defaults to port 3000 and FastAPI to port 8001. Use `GET /health` to check feature availability separately from service reachability.

Last runtime observation: 2026-12-19 on the local Windows worktree based on `d304251`. Ports 3000 and 8001 were unreachable and the Docker Desktop Linux daemon was unavailable at the time of inspection. The services were not started for this folder reorganization. See [verification evidence](../reports/README.md) for the scope of checks.
