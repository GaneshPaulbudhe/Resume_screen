# Final Ubuntu Qwen retest · 1 January 2027

## Result

**Passed for the private laptop profile.** The owner ran `bash deploy/retest.sh` on Ubuntu at `4d350431a261b09ab8e5182a4e5765eb01fe3f53`. The script left `careerlens-laptop-qwen` running on http://127.0.0.1:3010. The existing model cache was reused. No additional tuning or downloads were performed.

| Check | Observed |
| --- | --- |
| Services | Backend, frontend and Ollama healthy in owner-reported Compose status. Frontend bound to 127.0.0.1:3010 |
| Fictional guest smoke | Passed in 2.59 s in the retest. Consent and withdrawal, policy pages, analysis, blocked quantity and responsibility changes, supported edit, PDF contents and extraction, private route checks |
| Review | Qwen, 33.1 s, three reviewer recommendations |
| Rewrite | Qwen, 33.3 s, checked expected fictional edit |
| Available RAM | 4,095 MiB before smoke, 2,048 MiB after review, 2,060 MiB after rewrite |
| Host snapshot | 6.7 GiB visible RAM, 4.3 GiB available after completion, about 1.0 GiB swap used, AC connected |

The review and rewrite each passed the script's 50-second acceptance check with the 45-second local model budget. A separate fictional guest smoke passed in 4.26 s. HTTP checks of the homepage, health and capabilities returned 200. Capabilities reported AI review and the fictional demo enabled, tips disabled.

## Limits

The owner supplied the host-terminal retest output. The Codex sandbox cannot access sudo or the Docker socket, so container status and the two AI timings come from that output. The separate HTTP smoke and capability checks were executed from Codex. Memory readings are snapshots, and do not establish peak usage. No sustained load, thermal, reboot, browser or public-access acceptance was measured in this retest. Earlier Windows timings and the first Ubuntu attempt are separate evidence.

The laptop uses one local AI operation at a time with immediate unloading. Gemini and live job feeds remain disabled in the laptop profiles. Keep Qwen on loopback for deployment preparation, with base as the fallback. No tunnel, DNS, payment, public deployment or submission was configured.

## Operations

From the repository root, stop Qwen with `sudo bash deploy/laptop.sh stop qwen`. To restore base, follow with `sudo bash deploy/laptop.sh start base`. To restart the passing profile after stopping base, use `sudo bash deploy/laptop.sh start qwen`. Only one profile can bind port 3010.

Next, prepare the restricted ingress, recovery and runnable backup under [Task 1](../tasks/TASK-1-plan.md). Obtain the required deployment approval before enabling access. The final model optimization attempt is complete.
