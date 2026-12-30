# Cloud feasibility at zero hosting spend

28 and 29 December 2026 · Base `617bbe3` with uncommitted Task 6 changes. Local tests only, using fictional inputs. No cloud account, public URL, spending or live third-party model requests. The laptop was the test bench. The proposed service would run independently on cloud hardware.

## Test boundaries

Docker Desktop provided an x86-64 Linux engine with about 11.54 GiB memory. Two distinct experiments answer different questions. Arm64 emulation checks image portability. CPU-only execution checks actual model functionality on two logical x86 CPUs. Neither measures native Ampere performance. Image builds, other Docker workloads and emulation shared this test machine, so use timings to identify risks, not predict throughput. No full-stack concurrency or production uptime claim.

| Experiment | Observed evidence |
| --- | --- |
| Arm64 release builds | Both Dockerfiles built for linux/arm64. Frontend manifest prefix bcf83c968533, OCR backend 774167019bdd. The pinned Ollama release also advertises linux/arm64. The optional CPU inference image 17a1709277c4 also built for Arm with pip check passing. With network disabled it imported Torch 2.14.1+cpu, PyG 2.8.1, spaCy with its English pipeline and sentence-transformers 5.7.0. Arm checkpoint inference is unverified. No native Arm machine was used. |
| Arm64 guest smoke | Both services healthy after startup, including recovery from an initial frontend health probe timeout. The 20.3 s smoke passed consent, withdrawal, evidence analysis, safe edit, unsafe change rejection, PDF export content and text import, private route isolation and policy pages. |
| Arm64 scan | The protected API returned HTTP 408 in 46.21 s at the 45 s worker limit. A separate in-process diagnostic on the same fictional scan recognized SQL via local_ocr in 305.22 s under emulation. This establishes library functionality only. Native Arm OCR must pass through the real worker without relaxing its safety limits. The diagnostic emitted an ONNX Runtime telemetry device-ID warning. Check actual outbound connections and settings before deployment. The warning alone does not show transmission. |
| CPU-only guest while Gemma ran | Same-origin proxy smoke passed in 1.14 s. Uploaded one scanned page, got HTTP 200 and the expected Python and SQL text via automatic OCR in 12.07 s. Consent withdrawal returned 204. |
| Gemma 4 E4B review | Existing model c6eb396dbd59. Ollama reported 100% CPU and 8192 context tokens. Cold review returned HTTP 503 after 300.09 s. A separate cold rewrite returned 503 after 300.07 s. Both reached the current timeout. Memory reached the 9 GiB cgroup limit and a sample showed 2.15 GiB swap. The guest API and frontend had separate 1 GiB and 512 MiB caps. No evidence that this combination can fit with the full research stack. |
| Private CPU models | Offline x86-64 image ce8a8ce8d7ff with a 3 GiB cap and shared CPUs 0 and 1. An in-process API call with all three analysis flags returned 200 and reported MiniLM, BERT and GAT available in 22.97 s. The subsequent career request returned 200 in 1.35 s. Peak process RSS about 1.15 GiB. A repeat in a separate container during Qwen inference reported all three advanced models available in 18.47 s and five career roles in 1.61 s. This does not prove public-mode access, native Arm performance or recommendation accuracy. |
| Hosted restrictions | 22 guest and consent tests passed. Capabilities during the model test reported public and AI review enabled, Gemini tips and demo disabled. Tests include refusal of visitor data in the fictional route, consent enforcement and mocked Gemini behavior. No real Gemini call was made. |

## Smaller model experiment

With owner approval, [Qwen3 1.7B](https://ollama.com/library/qwen3:1.7b) (8f68893c685c, 1.4 GB) was provisioned in a separate test volume. No change to the app default or the original model cache. The x86 guest used the same API, model transport, input, validation and 8192-token context. No GPU or outside model endpoint. Both tests limited the containers to two logical processors.

- With automatic thread selection, Ollama chose eight threads and the short review timed out after 300.08 s. The guest smoke passed during inference in 1.08 s.
- For the second probe an isolated backend copy explicitly requested two inference threads. A cold review returned 200 in 88.51 s with three distinct reviewer perspectives. The subsequent rewrite returned 200 in 14.96 s with one generated edit, no constrained fallback and no advisory edits. The Ollama cgroup peak for these two calls was 2,732,326,912 bytes (2.54 GiB). The probes used different logical CPU pairs and shared the host. Treat the thread count as a promising configuration, not a proven causal effect.
- The bundled [fictional résumé](../../data/edit_demo.json) was submitted as visitor input to the private inference service. Its first two-thread rewrite generated one edit in 12.21 s and preserved SQL and the four-team count. The subsequent review returned 503 after 132 s and an automatic-thread rewrite in the other stack returned 503 after 227.99 s. Both runners stopped in the same second as the failures. Treat these runs as interrupted, not measured timeouts.
- On 29 December, after restarting the two-thread service, the bundled review returned 200 in 145.37 s with three reviewers, three findings and six alignment entries. The guest smoke passed in 1.33 s during inference. A warm rewrite returned 200 in 16.04 s with one generated edit and zero constrained or advisory edits. The Ollama memory high-water mark for this run was 4,140,314,624 bytes (3.86 GiB). Both temporary CPU stacks were removed. The model volumes remain intact.
- **Quality gap.** The [prompt](../../ml/local_review.py) asks for up to four qualifications but the schema allows eight. Six passed the quote filters. Align the enforced limit with the prompt and check evidence quality before adopting a different model. These runs establish functionality on two examples only. Show baseline results first because the longer review exceeded the 90-second demo. A switch needs owner approval, model-specific labels, English and Indian résumé regression fixtures, a check of unsupported claims and failure fallback tests.

## Release implications

A successful build does not establish hosted feature parity. The guest deployment forces the three research flags off and hides the career explorer. It rejects hosted PDF passwords and restricts T5 and unapproved feeds. Preserve these safeguards until reviewed alternatives exist. The code for fixed Gemini prompts is present but hosted mode explicitly blocks execution. Publicly disclosing third-party processing cannot override the provider conditions.

Repeat the [Task 6 baseline](2026-12-28-task6.md) and the entire feature inventory on native Arm, including the fictional demo, salary, advanced matching, career recommendations, AI, OCR, editing and export. Test longer inputs, unsupported claims, failed model responses, concurrent visitors and restart. Reject any deployment that loses an action, breaks consent isolation, silently substitutes a constrained suggestion for generated work or requires paid resources. The 90-second walkthrough must remain usable independently of model response time.

## Reproduction

From the repository root with Docker Compose supporting !override, a Python development environment and Arm emulation installed. Use the same fictional sample in [the probe](../../scripts/cpu_host_probe.py). Probe stacks use dedicated ports and no published model port. Model volumes must be provisioned in advance, mounted read-only and contain the specified tag. The experiment reused the Task 6 guest images on x86 and built the Arm images separately. The commands below build the corresponding images from the checkout.

For the two-thread variant, use a disposable source copy. Add `"num_thread": 2` to the existing `options` dictionary for /api/chat in `integrations/local_llm.py` in that copy only. Build the probe there. Confirm `NumThreads:2` on runner load. The measured variant used an equivalent read-only bind of that single file, loopback port 3020 instead of 3018, and CPU pair 2,3 instead of 0,1. Leaving the source unchanged reproduces automatic thread selection. The real app has no thread override.

```powershell
docker compose -p careerlens-t10arm -f compose.guest.yml -f deploy/compose.arm-probe.yml up -d --build --wait
.venv/Scripts/python scripts/guest_smoke.py --url http://127.0.0.1:3019
docker compose -p careerlens-t10arm -f compose.guest.yml -f deploy/compose.arm-probe.yml down

# Substitute the name of your own existing volume if different.
$env:PROBE_MODEL_VOLUME = 'careerlens_t10_qwen_single'
$env:PROBE_MODEL = 'qwen3:1.7b'
docker compose -p careerlens-t10probe -f compose.guest.yml -f deploy/compose.cpu-probe.yml up -d --build --wait
.venv/Scripts/python scripts/cpu_host_probe.py --operation review
.venv/Scripts/python scripts/cpu_host_probe.py --operation rewrite
.venv/Scripts/python scripts/cpu_host_probe.py --demo --operation rewrite
.venv/Scripts/python scripts/cpu_host_probe.py --demo --operation review
.venv/Scripts/python scripts/guest_smoke.py --url http://127.0.0.1:3018
docker compose -p careerlens-t10probe -f compose.guest.yml -f deploy/compose.cpu-probe.yml down
```

Do not run the private development stack on a public IP. Use [Task 10](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/TASK-10-plan.md#zero-cost-hosting-decision) for the full cloud checklist. No optional model or sponsor account is a substitute for provider, data use, artifact license and reviewer access approval.
