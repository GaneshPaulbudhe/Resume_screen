# Advanced analysis models in Docker

21 December 2026. Local implementation on published parent `9a61ac18a183d66fdeb46e6e1026ce02eb3a2ca4`. Changes remain uncommitted/unpushed. These are functional integration checks on fictional documents, not independent accuracy or hiring validation.

## Implementation

- Added optional `compose.models.yml`, retaining the existing frontend/API/Ollama services and the smaller default CPU baseline. `requirements/inference.txt` pins the existing inference-library versions; the Dockerfile installs PyTorch 2.14.1 from its CPU-only index before the inference requirements. `pip check` passes in the final image.
- Read-only mounts reuse `Datasets/models/minilm` and `ml/models`, alongside the existing ESCO mount. Missing source directories are not silently created. Existing weights, tokenizers, training checkpoints, manifests and Ollama cache were preserved. Dependencies and the pinned spaCy English NER package were fetched during build; the existing large MiniLM/BERT/GAT checkpoints were reused without retraining. No weights were added to Git.
- Hugging Face model loading is offline at runtime. Existing Ollama, job-search and other API connections retain their normal behavior. The three added models use CPU; they do not take GPU memory from Ollama.
- Fixed the Linux semantic loader to resolve Windows-style encoder paths without rewriting checkpoint provenance or changing the checkpoint itself.
- Real testing initially produced model reports but exposed unhealthy Docker status polls: every `/health` request synchronously reread/hashes large mounted BERT/T5 artifacts. The final implementation streams a digest once per file signature and invalidates it on file changes, rereads manifests, and runs research status work outside the async event loop. Regression tests verify cache reuse, changed-weight rejection, changed-manifest rejection, cross-platform paths and missing encoders. The final container becomes healthy with the original health-check timing.
- Added `scripts/docker_models_smoke.py` for two actual all-model API requests plus baseline/source checks. Its first request is cold only after a backend restart; repeat runs against an already-warm service must not be called cold measurements.

## Final verification

| Check | Result |
| --- | --- |
| Python regression suite | **112 passed**, using `.venv/Scripts/python.exe -m unittest discover -s tests` |
| Docker build and dependencies | Passed; CPU Torch 2.14.1, PyG 2.8.1, Transformers 5.19.0, Sentence Transformers 5.7.0, spaCy 3.8.16, NER package 3.8.0 |
| All three runtime flags | MiniLM retrieval, BERT wording and semantic matching report available through the running API |
| Cold/warm real inference | **12.70 s cold / 0.32 s warm** for the final freshly restarted backend and the bounded supported Software Engineer fixture |
| Health responsiveness | **0.053 s** for a recorded warm check; final Compose `--wait` and repeat startup pass |
| MiniLM output | Five job passages returned in the browser fixture; returned source quotes are exact substrings of the documents |
| BERT output | Three finite label activations, sentence-removal evidence and the existing weak-supervision comparison returned |
| GAT output | Real similarity, graph attention, entity/source relationships and node-removal data returned for the supported role |
| Baseline independence | Optional reports do not change recognized-skill coverage or source résumé text; UI request keeps `useAI=false` |
| Browser controls | All three switches enabled and selectable; real submission has `useEvidence/useResearch/useSemantic=true`; result sections render |
| Responsive results | 320/390/1440 CSS-pixel checks passed without horizontal overflow |
| Preserved workflow | Existing smoke passes baseline, accepted-edit reanalysis, zero-gain comparison, PDF font and real PDF upload/extraction through the frontend proxy |
| Graphs and reviewed PDF | Both original document graphs render; downloaded PDF text exactly matches the supported fictional source |
| Career and salary | Five career matches returned; 28 salary references loaded |
| Repeat startup and storage | Only the existing three services remain running/healthy; ESCO, MiniLM and artifact mounts are read-only |

A point-in-time Docker reading after inference showed backend memory around **548 MiB**. This is not peak memory, a load test or a guarantee for cloud hardware. Linux x86-64 Docker on this laptop was tested; ARM/free-host deployment has not been verified.

## Preserved limits

- GAT is a synthetic-trained experiment with an explicit supported-job-title guard. A custom fictional **Software Engineer** document pair passed. Existing example titles such as Reporting Analyst or Senior Full Stack Developer can fall outside its recorded families even when the runtime is installed. The unsupported-role check returned the original scope explanation and preserved baseline results; the guard was not broadened to make a test pass.
- BERT remains trained on AI-reviewed fictional examples, with its original provenance/deployment limits and 510-token input bound. Its outputs are experimental activations, not proof of bias or a fairness probability. Passage retrieval is a suggestion mechanism, not qualification proof.
- OCR remains unavailable in this image, as before. Mounting the existing artifact directory also exposes the installed T5/other research artifacts to their original gates; this task does not claim a new T5, historical GraphSAGE or live Gemma benchmark. Ollama remains healthy and available; the removed Analyze-screen Gemma opt-in was not restored.
- No public deployment, GPU/cloud acceptance, independent model evaluation, source-data expansion or remote push occurred.

## Reproduce this laptop's startup

```powershell
docker compose -p careerlens-testing -f docker-compose.yml -f compose.career.yml -f compose.models.yml --profile ai up -d --build --wait
.\.venv\Scripts\python.exe scripts/docker_models_smoke.py
```

Keep the model override in later startup/rebuild commands. Another machine needs its own local artifact files; pulling Git alone does not supply ignored weights. Omit the AI profile on a CPU-only host; models in this override still run on CPU. Fresh artifact acquisition/reproduction is documented in the developer reference. No model initialization, deletion or training runs automatically.

Screenshots: [enabled desktop controls](media/docker-models-enabled-desktop.png), [enabled mobile controls](media/docker-models-enabled-mobile.png), [real result sections](media/docker-models-results.png). Main app: `http://localhost:3000`.
