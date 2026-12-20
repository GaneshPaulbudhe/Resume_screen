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

Run `npm run dev:all` from the root for native startup after following the [installation steps](../../README.md#run-locally). Start native Ollama if using Gemma. Alternatively, `docker compose up -d --build --wait` starts the CPU baseline. Use `docker compose --profile ai up -d` to add Ollama and initialize the model on the GPU machine. The UI defaults to port 3000 and FastAPI to port 8001. Use `GET /health` to check feature availability separately from service reachability.

Latest runtime observation is in the [CPU challenge batch](../reports/2026-12-20-cpu-challenge.md). Native browser and proxy checks passed on Windows. Docker container startup and live model work are pending on the GPU computer.
