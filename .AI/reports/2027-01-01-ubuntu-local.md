# Ubuntu local setup · 1 January 2027

## Host and revision

- Checkout `codex/testing` at `006104e191b2dad841fd2fd1329510748fcf078f`, descendant of the handoff application revision `0711270`.
- Ubuntu 26.04.1 x86_64 reports AMD A12-9720P, four cores, 6.7 GiB visible RAM, approximately 3 GiB available during preflight, 4 GiB swap and 421 GiB free on the root filesystem. Load was approximately 3.2 during inspection. These are session observations.
- AC was initially offline at 49% battery. Owner connected AC before the build. Thermal sensors reported 62°C and 48°C at inspection. Sustained cooling, lid behavior and reboot recovery remain unverified.
- Docker Engine 29.1.3 was installed and the service reported active. Owner installed Ubuntu Compose 2.40.3, Buildx 0.30.1 and Python venv support and enabled Docker at boot using the host terminal.
- The Codex process has `NoNewPrivs=1` and cannot use sudo or access the Docker socket, including through elevated tool execution. Host terminal commands require owner authentication. No socket permissions or Docker group memberships were changed.

## Local checks

- Both launcher configurations rendered successfully with Compose. The original preflight could not query the daemon from the sandbox.
- Created the ignored project `.venv` and installed requests, PyPDF2, reportlab and uharfbuzz. Imports passed. This environment is for smoke testing.
- Owner started the base profile. The private HTTP guest smoke passed in 4.59 seconds, covering consent and withdrawal, policy pages, analysis, blocked quantity and responsibility changes, supported edit, PDF contents, blocked export, extraction and private routes. A generated fictional scanned PDF returned SQL in 15.12 seconds.
- Owner stopped the base profile after testing. The Qwen volume was absent before provisioning. The owner downloaded the pinned Ollama image and qwen3:1.7b into the new volume, verified the Apache 2.0 license and removed the temporary downloader. Owner-reported model ID 8f68893c685c and manifest SHA-256 8f68893c685c3ddff2aa3fffce2aa60a30bb2da65ca488b61fff134a4d1730e7. Owner reported all Qwen services healthy and frontend bound to 127.0.0.1:3010. Browser interaction, sustained memory measurements and reboot recovery remain unverified. No public ingress, paid services, provider keys or submissions were configured.

## Qwen attempt

- Core guest smoke passed again while the first fictional AI request was pending (5.98 seconds).
- The first review had not returned after more than four minutes. The client benchmark was interrupted. No Qwen provider response or rewrite was verified. Sampled minimum available RAM was 1,996 MiB, minimum free swap 3,146 MiB and maximum reported thermal sensor 81°C. These are partial observations, not sustained capacity results.
- The owner stopped Qwen and restored base. The restored fictional guest smoke passed in 3.58 seconds. Capabilities reported AI review, demo and tips disabled. The owner-reported Qwen stop closes the inference container; client interruption alone would not establish that.

## Browser and current state

- The private homepage rendered in the in-app browser. Exploring the fictional sample populated both editors and opened the processing consent dialog. The dialog was canceled. Full browser analysis and mobile layout were not checked in this session.
- Base is running at http://127.0.0.1:3010 per owner confirmation and successful HTTP smoke. Qwen is stopped. The model volume is preserved. No public ingress or billing configuration was created.
- Restart base with `sudo bash deploy/laptop.sh start base` and stop it with `sudo bash deploy/laptop.sh stop base` from the repository root. Host terminal authentication is required.

## Next verification

Base is restored. Investigate Qwen inference latency and cancellation before another bounded test. Record actual provider, timings and memory for review and rewrite. No hosted acceptance has been established. Restricted ingress, external verification and recovery remain pending.
