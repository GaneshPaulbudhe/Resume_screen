# CareerLens setup handoff for Codex on Ubuntu

When the owner asks you to set up this laptop, execute the local steps below and verify them. Work in Bash on the Ubuntu laptop. Give short progress updates. Handle routine installation, diagnosis and retries yourself within the session's permissions. If interactive authentication is needed, let the owner enter it locally. Never request passwords, tokens or API keys in chat.

## Returning laptop · start here and stop before login

For a request to pull and continue, use this section only. Read AGENTS.md and the active handoff. The [local setup](../.AI/reports/2027-01-01-ubuntu-local.md) and [Qwen retest](../.AI/reports/2027-01-01-ubuntu-final-retest.md) are complete. Do not reinstall Docker, download weights or repeat benchmarks.

1. Check `git status -sb` and `git branch -vv`. On clean `codex/testing` tracking the challenge repository's matching branch, run `git pull --ff-only`, record `git rev-parse HEAD` and reread this handoff. Preserve local edits and report any branch mismatch or divergence.
2. Read [Cloudflare setup and boundaries](CLOUDFLARE.md#1-returning-host-preflight). Check AC power, memory, swap, free disk and connectivity. Check Docker and Compose versions, running containers and port bindings, the existing private listener at 127.0.0.1:3010 and the cached Qwen volume. Use read-only checks such as:

```bash
free -h
df -h / /var/lib/docker
docker version
docker compose version
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
docker volume inspect careerlens_laptop_qwen --format '{{.Name}}'
curl --max-time 10 -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3010/
cloudflared --version
```

3. Check the running Ollama container with `docker exec <ollama-container> ollama list` using its actual name. Confirm `qwen3:1.7b` is present. A volume name alone cannot prove that. If cloudflared is missing, install only cloudflared following section 1. If Docker or sudo is blocked, give the operator the exact host-terminal commands and continue independent checks. Never collect passwords, login URLs, certificates, keys or the AUD in chat or Git.
4. **Stop before Cloudflare login.** Report revision, service health, bindings, cache evidence, resources, CLI version and unverified items. Leave services, DNS, router, firewall and billing unchanged. Do not stage, authenticate, create or run a tunnel yet. The owner's next action is interactive login after confirming readiness.

Later follow sections 2–5 of the guide. Gemini is primary for approved masked review and rewrite with local restoration. Keep Qwen for fallback and local-only use. Require both live Gemini checks before connection and explicit approval before publishing a route.

---

**First installation only.** The rest of this file is for an empty host. Skip it on the existing laptop.
## Goal and starting point

Get CareerLens running privately at http://127.0.0.1:3010 for the GeeksforGeeks Build with Codex challenge. Establish whether this machine can reliably handle the app and local AI. The owner wants ₹0 additional service fees, including any future stable URL. Oracle Mumbai reported no A1 host capacity for 2 OCPUs and 12 GB. Revisit it later. No permanent URL or public deployment has been verified.

The owner reports Ubuntu 26.04.1 LTS, 64-bit AMD A12-9720B with Radeon R7, four CPU cores, 8 GB installed RAM (7.21 GB reported total), 4.29 GB swap, 512 GB SSD with about 400 GB free, Wi-Fi, working battery and continuous AC power. Docker was absent. Check current state before changing anything. Measure available memory separately. Assume CPU inference.

Use [codex/testing](https://github.com/GaneshPaulbudhe/Resume_screen/tree/codex/testing). The tested application commit is `07112709e9038f055a8818097d814f25f25c3bf5`. This handoff follows it. Check for subsequent changes. Preserve existing work and avoid resetting a checkout. Read [AGENTS.md](../AGENTS.md), the [active handoff](../.AI/tasks/active/TASK.md), [preflight evidence](../.AI/reports/2027-01-01-preflight.md) and [launcher guide](LAPTOP.md). Windows Docker results do not establish Ubuntu performance.

## 1. Inspect and install

From the repository root run these individually. A missing Docker engine can cause the last command to exit nonzero on the first pass.

```bash
git status -sb
git rev-parse HEAD
git merge-base --is-ancestor 07112709e9038f055a8818097d814f25f25c3bf5 HEAD
ss -ltn 'sport = :3010'
bash deploy/laptop.sh preflight
```

- Check CPU flags, idle load, available RAM, swap usage, disk, cooling, AC sleep and lid behavior. Keep the laptop awake during tests. Ask before rebooting or changing persistent power settings. Leave unrelated services alone.
- If missing, install Git, curl, CA certificates and Docker Engine with Buildx and the Compose plugin using [Docker's Ubuntu apt instructions](https://docs.docker.com/engine/install/ubuntu/). Verify the actual release and architecture, existing packages and Docker workloads first. Avoid replacing a working engine or removing conflicting packages blindly. Enable Docker at boot for this host. Verify with `sudo docker run --rm hello-world` and `docker compose version`.
- Use the local system socket. If access requires sudo, review the launcher and Compose files first, then prefix the launcher and Docker commands below with sudo as needed. Keep Git and editor operations under the owner account. Avoid opening the socket permissions or granting permanent Docker group access. Rerun preflight and capture the results.

## 2. Prove the base application first

Follow [the launcher guide](LAPTOP.md) for exact commands. Start with `LAPTOP_ESCO` unset. Run config, start and status for base. Watch memory during the fresh build. Check loopback binding and actual HTTP responses. Run the fictional guest smoke through port 3010 using the project Python environment. Verify the SQL sample, permission refusal, evidence-only review, supported edit, PDF contents, session clearing and a fictional scanned document. Distinguish automated checks from browser checks. Record any missing dependencies or unavailable browser tests.

If startup fails, inspect the affected service health and limited logs locally. Check port conflicts, disk, build memory and OOM events. Never prune unrelated resources. Stop base before starting Qwen. Only one profile can own port 3010.

## 3. Prepare and measure Qwen

The launcher does not download weights. Inspect `careerlens_laptop_qwen` first. Reuse a verified cache. For a new cache, check the model source and license, then use the pinned Ollama image from [the staging overlay](compose.staging-ai.yml). The following Bash example is for an **absent** volume only. Check for an existing container with the same name first. Stop on errors. The temporary downloader needs outbound access and publishes no ports.

```bash
image=$(awk '$1 == "image:" && $2 ~ /^ollama\/ollama:/{print $2; exit}' deploy/compose.staging-ai.yml)
docker volume create careerlens_laptop_qwen
docker run -d --name careerlens-model-fetch -v careerlens_laptop_qwen:/cache \
  -e OLLAMA_MODELS=/cache/models -e OLLAMA_NO_CLOUD=1 "$image" serve
# Wait for the local service to respond before pulling.
docker exec careerlens-model-fetch ollama list
docker exec careerlens-model-fetch ollama pull qwen3:1.7b
docker exec careerlens-model-fetch ollama show qwen3:1.7b
docker exec careerlens-model-fetch ollama list
docker stop careerlens-model-fetch
docker rm careerlens-model-fetch
```

Record the model ID and manifest digest. Clean up only the downloader you created, including after a failure. Preserve the volume. Verify the runtime can read /cache/models as UID 10001 through its read-only mount. Diagnose permissions if needed. Avoid broad permission changes.

Run config, start and status for qwen. Use fictional inputs and confirm both review and rewrite actually return Qwen. Verify edit acceptance and model unloading. Measure cold and repeated request times, concurrent scan and PDF export, container stats, available RAM, swap, restarts and thermal behavior using the [benchmark](../.AI/tasks/TASK-2-plan.md#hosted-qwen-benchmark). The Ollama container has a 3 GiB limit, one inference slot and immediate unloading. If available RAM falls below 1 GiB or health degrades, stop Qwen and return to the verified base profile. Report slow requests and assess timeout handling before any tunnel. ESCO requires separate catalog preparation and testing.

## 4. Privacy, boundaries and handback

The intended hybrid flow masks both documents on the CareerLens server, shows a preview, requires explicit approval, sends eligible masked text to Gemini, restores details locally and falls back to Qwen. The server receives originals. Masking is heuristic. The two offline rehearsal modes omit the adapter. The restricted deployment adds Gemini and keeps live job feeds disabled. A successful Qwen-only test leaves live hybrid verification outstanding. Use fictional data only. Keep secrets out of Git, logs and chat.

Leave the best verified profile running on loopback. Do not expose port 3010, change router or firewall rules, create a tunnel, register DNS, enable external document processing, spend money or submit the entry during local setup. Future restricted access needs a separate reviewed ingress and owner authorization under [Task 1](../.AI/tasks/TASK-1-plan.md). Continue independent local work if domain or challenge decisions are pending.

Record dated sanitized results in [.AI/reports](../.AI/reports/README.md), update the [readiness record](../.AI/reports/task-1-readiness.md), active handoff and work history. Report the tested commit, running profile, URL, measured timings and memory, failures, restart and stop commands, and next blocking step. Keep host checks, restricted deployment, [external verification](../.AI/tasks/TASK-2-plan.md) and [demo video, README and submission](../.AI/tasks/TASK-3-plan.md) separate.
