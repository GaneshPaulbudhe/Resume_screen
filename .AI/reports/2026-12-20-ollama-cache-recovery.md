# Ollama cache recovery

Date: 20 December 2026. Branch: `codex/testing`; base `da81746b28f42275db9601cf3e6b5bed60350615` with local career/UI changes. No commit, push or public deployment performed.

## Cause and repair

The testing project had been recreated with its default, empty `careerlens-testing_ollama_data` volume after an earlier shared-volume override was dropped. The actual Gemma cache remained intact in `resume-screen_ollama_data`. Healthy Ollama alone did not mean the model was installed in its selected volume.

The root Compose file now supports optional `OLLAMA_VOLUME_NAME` and `OLLAMA_VOLUME_EXTERNAL` settings, documented in `.env.example` and the README. The ignored local `.env` selects `resume-screen_ollama_data` with external mode enabled. Only the main Ollama service was recreated. No model downloads, data copying, volume deletion or additional containers were required. The old empty testing volume remains available.

External mode requires the named volume to exist. Fresh installations using the example environment still resolve the standard project-local cache; configuration verification with project `careerlens-cache-check` returned `careerlens-cache-check_ollama_data` and external mode false. This laptop resolves `resume-screen_ollama_data` and external mode true. A repeated normal startup kept the same Ollama container and selected cache.

## Verification

| Check | Result |
| --- | --- |
| Model listing and actual volume mount | `gemma4:e4b`, digest prefix `c6eb396dbd59`, 9.6 GB, original cache |
| Application `/health` | Healthy; local AI available, local-only model ready |
| Real fictional review through frontend `/api/workspace/review` | Passed: available with all three reviewer perspectives; 148.26 seconds including model loading |
| Accepted edit and server-reviewed PDF during that review | Passed in 0.05 seconds while review remained pending; extracted PDF contained the approved five-user wording |
| GPU/runtime | RTX 4050 Laptop GPU visible; Ollama reported 67%/33% CPU/GPU processing with context 8192 after inference |
| Browser | Model-ready text, enabled detailed-review option and Results review button; baseline analysis still works; private access control stays hidden on the unprotected page; session cleared afterward |
| Repeat startup | Same Ollama container retained; all three main services healthy |
| Preservation | Both original model-cache and empty testing volumes still exist; no additional verification stack started |

This is one real review with a short fictional document, not a controlled cold/warm benchmark or an independent quality study. Partial GPU offload is expected for this model/configuration on 6 GB VRAM. Earlier career results, including 108 passing Python tests and 39 development invariants, remain recorded in the [career report](2026-12-20-career-recommendations.md); this configuration repair does not alter those source hashes or constitute a new career evaluation.

## Startup and handoff

On this laptop the cache choice is already saved in local `.env`:

```powershell
docker compose -p careerlens-testing -f docker-compose.yml -f compose.career.yml --profile ai up -d --wait
```

Open `http://localhost:3000`. Other machines should leave the new options at their defaults for a fresh cache or explicitly select their own existing volume; the local cache name is not a portable model artifact. The optional career override requires the public ESCO catalog to exist. Retain volumes when stopping the stack; do not use `down -v` to preserve downloaded models.

Career/UI/configuration changes and reports are local and unpushed. Independent evaluation, public hosting acceptance, provider eligibility and submission tasks remain separate. Expanded India salary coverage remains excluded; current salary features are preserved.
