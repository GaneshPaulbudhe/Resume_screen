# Restricted staging rehearsal

Run this on an isolated development host with Docker Compose supporting !reset, the project Python environment and fictional documents. This rehearsal binds only to loopback. It does not provision a host, issue public certificates or grant publication approval. Keep the normal guest and private configurations separate.

## Start without a key or GPU

From the repository root in PowerShell, use a clean shell without external provider credentials. Prepare the ESCO catalogue first if using compose.career.yml. Omit that pair of arguments if the catalogue is absent and record the reduced coverage.

```powershell
$python = '.venv/Scripts/python.exe'
& $python scripts/staging_smoke.py --prepare
$env:STAGING_TLS_DIR = (Resolve-Path tmp/staging-mtls/server).Path
$stack = @('-p','careerlens-mtls10','-f','compose.guest.yml','-f','compose.career.yml','-f','deploy/compose.staging.yml')
docker compose @stack config --quiet
docker compose @stack up -d --build --wait
& $python scripts/staging_preflight.py
& $python scripts/staging_smoke.py
& $python scripts/staging_smoke.py --sessions
& $python scripts/privacy_audit.py --staging
& $python scripts/staging_inventory.py > tmp/staging-inventory.json
```

Stop on any error. The one-day CA signing key exists in memory only. The server directory contains the server identity and CA certificate. Keep client.key and client.crt on the tester side. Do not share, commit or deploy these files. On Linux generate as a non-root user, set `export STAGING_GATEWAY_UID="$(id -u)"` so the gateway can read its 0600 key and retain restricted directory permissions. The default UID 101 was exercised with Docker Desktop. After shutdown remove only the generated identities and their empty directories before preparing a fresh set. Preparation refuses an existing directory.

Only https://localhost:3443 is published. The proxy requires a client certificate, strips forwarding and authorization headers, disables access logs and buffering, and limits API calls by certificate to 60 per minute with a burst of 30. Permission withdrawal bypasses this request quota. The upload limit is 6 MiB, body inactivity timeout 30 seconds and upstream read timeout 660 seconds. Keep the app on one API worker. Check [application limits](GUEST-APP.md) separately. The API, web and inference services use internal networks. External feeds and third-party inference stay off.

The gateway health check tests syntax. Run the smoke test for actual denial without credentials and authenticated end-to-end health. The sessions check interleaves five grants, it does not simulate simultaneous uploads. The audit searches for fictional markers in selected logs and temporary locations. Inventory covers package metadata and selected asset hashes. Review native libraries, model licences, data rights and actual host logging separately.

## Optional offline CPU test

Use a separately provisioned, licensed, digest-verified cache containing models/ readable by UID 10001. Record the model manifest hash with the test results. This example assumes the already populated test volume. It performs no pull of model weights. Do not change the user-facing model on this evidence.

```powershell
$env:STAGING_MODEL = 'qwen3:1.7b'
$env:STAGING_MODEL_VOLUME = 'careerlens_t10_qwen_single'
$stack += @('-f','deploy/compose.staging-ai.yml')
docker compose @stack config --quiet
docker compose @stack up -d --build --wait
& $python scripts/staging_preflight.py --ai
& $python scripts/privacy_audit.py --staging --ai
```

Ollama has a read-only cache, temporary home, two CPU threads and a single inference slot. Check evidence quality separately from response status. No cloud fallback is allowed.

## Recovery and shutdown

Before replacing an image, record the image IDs from preflight and tag the previous backend locally. For a backend-only rehearsal use the following sequence, keeping the same stack arguments and environment. Run the restore command only after building the replacement and checking that its image ID differs.

```powershell
docker image tag careerlens-mtls10-backend:latest careerlens-mtls10-backend:previous
'services: {backend: {image: "careerlens-mtls10-backend:previous"}}' | Set-Content tmp/staging-rollback.yml
docker compose @stack up -d --build --wait backend
docker compose @stack -f tmp/staging-rollback.yml up -d --no-build --wait backend
& $python scripts/staging_smoke.py
docker compose @stack up -d --no-build --wait backend
& $python scripts/staging_smoke.py
docker compose @stack stop gateway
docker compose @stack down
```

Verify image IDs after each switch. A restart invalidates in-memory grants. Reconfirm permission before retrying. Leave the gateway stopped if recovery fails. Never remove the model volume. The [Ubuntu deployment](../.AI/tasks/TASK-1-plan.md#laptop-ingress-and-recovery) needs its own tested ingress, identities, firewall, certificate renewal, monitoring, alert delivery, full rollback, regional processing and cost checks. Reserve native Arm testing for Oracle migration. Follow [hosted checks](../.AI/tasks/TASK-2-plan.md) and the [incident procedure](INCIDENT-RESPONSE.md).

### Fictional AI rehearsal

For a configured [judge profile](GUEST-APP.md#automatic-review-on-loopback), add deploy/compose.demo.yml and deploy/compose.gemini.yml before deploy/compose.staging.yml and retain deploy/compose.staging-ai.yml. Use Compose with !override support. Choose a separate staging project. Verify the gateway is the only listener and run scripts/staging_preflight.py with --ai --gemini and the staging project name. The loopback judge stack alone provides no client certificate protection.
