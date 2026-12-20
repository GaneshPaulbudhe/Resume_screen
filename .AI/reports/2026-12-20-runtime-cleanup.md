# Verification runtime cleanup

On 20 December 2026, stopped and removed exactly these temporary containers at the user's request:

- `careerlens-restoration-ollama`
- `careerlens-guest-check-frontend-1`
- `careerlens-guest-check-backend-1`
- `careerlens-public-verification-demo-1`

Stopped the matching native verification servers on ports 3012 and 8012. Their installed files and assets remain on disk. Only `careerlens-testing-frontend-1`, `careerlens-testing-backend-1` and `careerlens-testing-ollama-1` remain running; all three are healthy. Other projects' stopped containers were retained.

Preservation checks compared Docker state before and after removal: all 64 existing volumes remain and every image used by the removed containers remains available. No volume/image pruning or filesystem deletion was performed. The main Ollama service still lists `gemma4:e4b`, model identifier `c6eb396dbd59`, size 9.6 GB. The shared model cache volume remains mounted by the main stack.

Automatic approval review rejected an optional temporary-configuration backup because it would unnecessarily extract private key material into the workspace. No configuration backup or key extraction was performed. The cleanup proceeded by preserving the existing volumes directly.

Before deletion, the main Docker smoke check passed frontend/health access, analysis, PDF upload/extraction, accepted edits, unchanged coverage and font loading. A separate request successfully exported a reviewed PDF and confirmed its fictional source text. Health reported the local Gemma model available. After deletion, a real browser again completed fictional SQL analysis, downloaded its PDF and cleared the session at http://localhost:3000. This cleanup did not rerun live model inference or change application code.

Restart the retained project with `docker compose -p careerlens-testing up -d`. The source Compose files for optional verification setups remain available for future use; their old runtime URLs are now stopped. No remote commit or push occurred.
