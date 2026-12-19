# Layout verification — 2026-12-19

Revision and environment: local Windows worktree based on `d304251`, with uncommitted layout and context changes.

The first runtime probe found localhost ports 3000 and 8001 unreachable. Docker Desktop's Linux daemon was unavailable. The reorganization did not start or rebuild the stack.

## Checks completed

- Relative Markdown validation resolved 102 links and section anchors across 21 files and found one active task handoff.
- pip parsed all four requirements manifests without installing packages. Development and OCR both included the base dependencies.
- `docker compose config --quiet` passed. Both relocated Dockerfiles and their project COPY sources resolved against the configured build context.
- `git diff --check` passed. The touched OCR module parsed as Python.

## Remaining verification

Rebuilding the Docker images and exercising the application require a running Docker engine or native startup. The check covered configuration and repository paths.
