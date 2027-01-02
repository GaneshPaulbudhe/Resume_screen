# CareerLens on Ubuntu · local rehearsal

The retest is complete. For deployment use the [Gemini-first restricted stack](CLOUDFLARE.md). The following is for offline rehearsal and recovery only. Run from the repository root. Use fictional documents. Both modes bind only to http://127.0.0.1:3010 and keep Gemini and live job feeds disabled. Do not point a public tunnel at this port. See the [access and recovery plan](../.AI/tasks/TASK-1-plan.md#laptop-ingress-and-recovery).

## Inspect first

For inspection alone, you can copy just `deploy/laptop.sh` to Ubuntu and run `bash laptop.sh preflight` from its folder. All other modes require the checkout. If Docker is absent or the local daemon is not accessible, the final check will fail. Preserve the preceding hardware results.

```bash
bash deploy/laptop.sh preflight
```

This reads OS, processor, RAM, swap, disk, uptime and Docker information. Missing Docker or unavailable daemon access returns a nonzero status. No packages, images or credentials are installed. Check battery condition, cooling, sleep settings, wired connectivity and available disk space independently.

## First fictional run

Use a supported Ubuntu release with Bash, curl, Docker Engine on the local system socket and a current Docker Compose v2 or later. Use a reviewed clean checkout. The launcher ignores the development dotenv file. Building images requires network access and can consume more RAM than running them. Keep port 3010 free and run one mode at a time.

```bash
bash deploy/laptop.sh config base
bash deploy/laptop.sh start base
bash deploy/laptop.sh status base
```

Open the local URL, try the SQL sample, choose evidence only, check a rejected exaggeration, apply a supported change, verify it in a downloaded PDF and clear the session. With the [project Python environment](../README.md#run-locally) available, run `.venv/bin/python scripts/guest_smoke.py --url http://127.0.0.1:3010`. Stop with `bash deploy/laptop.sh stop base`. This leaves images and volumes intact. The two modes use separate projects, so stop the previous mode even after a failed start.

## Optional offline Qwen

The Qwen mode requires an existing local Docker volume named `careerlens_laptop_qwen` with the approved `qwen3:1.7b` model under `models/` readable by UID 10001. Provision and verify the licensed model and manifest separately. The launcher checks for the volume before starting and never pulls model weights. A new empty volume cannot satisfy the Ollama health check. The ESCO catalog is independent. To enable it, prepare [the catalog](../README.md) and export `LAPTOP_ESCO=1` before running the launcher.

```bash
bash deploy/laptop.sh config qwen
bash deploy/laptop.sh start qwen
bash deploy/laptop.sh status qwen
docker --host unix:///var/run/docker.sock stats --no-stream
free -h
```

The model check establishes presence only. Repeat the sample with AI enabled and inspect the providers on **both** responses. Run the [host benchmark](../.AI/tasks/TASK-2-plan.md#hosted-qwen-benchmark) including a scan and export while inference is active. Ollama has one inference slot, 3 GiB with swap disabled for that container and zero model retention after each call. This can add a cold load to rewriting. The frontend and API limits remain 512 MiB and 1 GiB. Check available RAM, swap pressure and container restarts during each test. If headroom falls below 1 GiB or health degrades, stop the test, record the failure and return to base mode.

```bash
bash deploy/laptop.sh stop qwen
bash deploy/laptop.sh start base
```

The inherited restart policy is `unless-stopped`. Confirm reboot behavior separately. These commands do not establish external access, protected ingress, monitoring or a verified rollback to an earlier release.
