# CareerLens setup handoff for Codex on Ubuntu

When the owner asks you to set up this laptop, execute the local steps below and verify them. Work in Bash on the Ubuntu laptop. Give short progress updates. Handle routine installation, diagnosis and retries yourself within the session's permissions. If interactive authentication is needed, let the owner enter it locally. Never request passwords, tokens or API keys in chat.

## Returning to the existing Ubuntu laptop · retest completed

The [initial setup](../.AI/reports/2027-01-01-ubuntu-local.md) is complete. Base passed, the model cache exists, and the original Qwen review was stopped after four minutes. The [final Ubuntu retest](../.AI/reports/2027-01-01-ubuntu-final-retest.md) passed. Qwen is running on loopback. Proceed to restricted deployment preparation under Task 1. Do not repeat the retest or tune models. The steps below are retained for reference.

1. In the existing checkout check branch, upstream and working tree. On clean `codex/testing`, run `git pull --ff-only` and record `git rev-parse HEAD`. Preserve local edits. Confirm AC, free memory, private base on port 3010, and review [retest.sh](retest.sh) and [laptop.sh](laptop.sh) before using sudo.
2. Run **`bash deploy/retest.sh`** from the root as the checkout owner. If the Codex sandbox still blocks sudo or Docker, give the owner just that command in their host terminal. Do not change socket permissions. Monitor `free -h` and sensors if available during inference. Interrupt for pressure, overheating or less than 1 GiB available.
3. The script checks dependencies and cache, switches profiles, builds the new candidate, runs the fictional smoke and checks one review and one rewrite. The 150-second test limit excludes the build. The laptop accepts one AI operation with a 45-second Ollama budget. Review returns three short tips. Rewrites prefer a checked candidate with a short rationale. A baseline response does not count as AI success.
4. On success leave private Qwen running. On a failed test or interruption the script attempts to stop Qwen and restore base, preserving the cache. Verify the active profile and HTTP smoke. If recovery fails, use the [manual commands](LAPTOP.md) and repair base only. No second Qwen attempt. Record the revision, provider, times, available RAM, active mode and limitations in the readiness record and active task. Push the sanitized evidence to the same branch if authorized.
5. Move to restricted deployment preparation with whichever mode passed. Base means evidence checks and PDF without document AI. Keep hosted Gemini, tunnel and DNS changes off until separately authorized. Do not expose the local listener. Follow [Task 1](../.AI/tasks/TASK-1-plan.md#laptop-ingress-and-recovery).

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

The intended hybrid flow masks both documents on the CareerLens server, shows a preview, requires explicit approval, sends eligible masked text to Gemini, restores details locally and falls back to Qwen. The server receives originals. Masking is heuristic. Both laptop profiles deliberately disable Gemini and live job feeds. A successful Qwen-only test leaves live hybrid verification outstanding. Use fictional data only. Keep secrets out of Git, logs and chat.

Leave the best verified profile running on loopback. Do not expose port 3010, change router or firewall rules, create a tunnel, register DNS, enable external document processing, spend money or submit the entry during local setup. Future restricted access needs a separate reviewed ingress and owner authorization under [Task 1](../.AI/tasks/TASK-1-plan.md). Continue independent local work if domain or challenge decisions are pending.

Record dated sanitized results in [.AI/reports](../.AI/reports/README.md), update the [readiness record](../.AI/reports/task-1-readiness.md), active handoff and work history. Report the tested commit, running profile, URL, measured timings and memory, failures, restart and stop commands, and next blocking step. Keep host checks, restricted deployment, [external verification](../.AI/tasks/TASK-2-plan.md) and [demo video, README and submission](../.AI/tasks/TASK-3-plan.md) separate.
