# CareerLens release audit · 1 January 2027

**Partial.** Local development passes the core regression. Hold external access. The first host is the owner's Ubuntu laptop. Oracle Mumbai is the intended later migration. Use the [readiness record](task-1-readiness.md) for decisions and [Task 1](../tasks/TASK-1-plan.md) for the actions. This audit covers delivery paths, current source and configuration, representative runtime checks and evidence gaps. It does not certify security, legal compliance or the entire product.

## Evidence collected today

| Check | Observed | Limit |
| --- | --- | --- |
| Git | `codex/testing` at `a3ce478216dcb297f33f3d224210bfe4909e68d7`. Local `challenge/main` at `258a10d` has the same tracked tree and three additional merge commits. | Working changes include untracked `ml/hybrid_ai.py` and `tests/test_hybrid_ai.py`. Neither tip reproduces the tested hybrid code. No live remote refresh or publication in this audit. |
| Regression | Windows project venv unittest discovery 214 passed. Node 22.18.0 test runner 12 passed. ESLint, TypeScript no-emit and Next production build passed. | Working directory, existing dependencies. Repeat from a clean revision on Linux. |
| Running app | Docker Desktop `desktop-linux`, `careerlens-hybrid`. Merged configuration validated with `config --quiet`. Four healthy services. Only frontend published on 127.0.0.1:3010. Home HTTP 200. Ollama lists `qwen3:1.7b` ID `8f68893c685c`, 1.4 GB on disk. | Existing containers, no proof of image equivalence to a clean checkout. Disk size does not predict peak RAM. |
| Fictional API journey | `scripts/guest_smoke.py --url http://127.0.0.1:3010` passed. Missing and withdrawn permission denied, analysis, blocked ownership and quantity changes, safe edit, PDF content, blocked export, PDF extraction, route and page checks. | Single local run, no external network, scan load, browser playback or real phone. Rendered `/privacy` explicitly says contact unconfigured. |
| AI | [Earlier live run](2027-01-01-hybrid-ai.md) showed three reviewers and one edit each. Gemini took 5.1 + 2.0 seconds. Stopping the adapter triggered Qwen in 108.7 + 16.7 seconds. | Two different synthetic inputs, sequential requests. No live provider calls repeated for this audit. No laptop benchmark, comparative speed or uptime claim. |

## Reproduced masking miss

Using [document_privacy.py](../../ml/document_privacy.py), called `privacy_summary` then `approved_pair` with the generated token in one local process. Set `CAREERLENS_MASKED_GEMINI`, `CAREERLENS_GEMINI_SERVICE` and `CAREERLENS_HOSTED_AI` to `true` and `OLLAMA_MODEL=qwen3:1.7b`. No provider request. Reproduce with these fictional strings.

```text
Maya Rao
Data Analyst
Email: candidate@example.org
Experience
- Built SQL dashboards with Nora Example for four teams.
Skills
SQL, Excel
```

```text
Reporting Analyst at Example Systems
- Use SQL to build reports.
You will report to Jamie Example.
```

The candidate and email disappeared. **Nora Example remained in the approved résumé preview**, `uncertain` was false and a token was issued. The user still has to choose to send. The active token path uses rules without the optional NLP recognizer. A token binds text and approval, it cannot establish anonymity. Add this as a regression before changing the masker. Require safe replacement or refusal, then test references, OCR errors, names in both texts and unfamiliar formats. Keep unrestricted document Gemini off. Confirm the product and audience are eligible even for the fixture.

## Deployment findings and required evidence

| Finding | Consequence and next check |
| --- | --- |
| [Guest](../../compose.guest.yml) + [adapter](../../deploy/compose.gemini.yml) + [inference](../../deploy/compose.staging-ai.yml) permit 1 + 0.5 + 0.5 + 6 GiB respectively for API, frontend, adapter and Ollama. The separate staging gateway adds 128 MiB. | Limits are ceilings. The owner reports 8 GB installed and about 6 GB available. Measure under simultaneous OCR, generation and export, tune limits and retain OS headroom. The 3072 MB document setting is separate from the 1 GiB API container cap. Check worker behavior under cgroups. |
| [UI](../../components/automatic-feedback.tsx) awaits review then rewrite. [Local inference](../../integrations/local_llm.py) permits 300 s queue wait and up to 300 s inference timeout, with five-minute keepalive. [Cloudflare](https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/) currently documents a default 125 s proxy read timeout. | Check each request including queue and failed Gemini time. Adding the two response times would overstate the edge timeout risk. Test cancellation and a second visitor. If needed, implement bounded, session-scoped jobs and polling before relying on hosted fallback. Longer client timeouts alone cannot fix this. |
| [Hybrid service](../../ml/hybrid_ai.py) catches transport and validation failures under one fallback label. Adapter health can succeed without working credentials. [Browser smoke](../../scripts/browser-auto-ai.cjs) expects the old confirmation on edited inputs and checks their HTTP statuses only. | Add a checked-in hybrid browser test for both workspaces, approved preview, actual providers, restored edit and controlled failure. Test no eligible bullet separately. Record safe failure categories without document text. Check the effective configuration including missing key and fully disabled states. |
| [Staging](../../deploy/staging.nginx.conf) requires a client certificate and limits by its fingerprint. The live development port omits this gateway. [Backend guard](../../integrations/request_guard.py) sees a proxy peer. | A public tunnel to 3010 would skip staging controls. A normal connector to 3443 cannot supply individual visitor certificates. Build and verify the restricted path in Task 1, including independent identities, rate limits, revocation and cache bypass. |
| The example model volume, ESCO files and private settings are external. No laptop profile, verified public endpoint, recovery drill, finished demo, monitoring or persistent usage dashboard evidenced. | Prepare and hash assets on Ubuntu. Separate main and simplified UI, private model extras, fixed demo, masked documents and evidence-only release. A working developer machine cannot validate a judge's fresh checkout. |

## External decisions

Checked 1 January 2027. The [official instructions](https://www.geeksforgeeks.org/build-with-codex-access-code) allow a live URL **or** runnable release. The signed-in form was inaccessible. [Requirements and provenance](task-1-readiness.md#competition-check) remain the control record.

[Gemini terms](https://ai.google.dev/gemini-api/terms) effective 23 March 2026 restrict age and likely audience, purpose, geography and unpaid data. Check professional or business suitability, likely under-18 access, available regions and paid-only EEA, Switzerland and UK access. Unpaid input may be used for improvement and human review. Exclude personal, sensitive and confidential content. The laptop operator, audience, countries served, policies and third-party processing including Cloudflare still need review. Revisit the [prior assessment](2026-12-27-launch-review.md) against current official texts before public use. No legal conclusions here.

[DigitalPlat](https://domain.digitalplat.org/) offers free slots and external nameservers. [Renewal rules](https://github.com/DigitalPlatDev/FreeDomain/blob/main/documents/tutorial/platform/1.4-status-and-renewal.md) can change. [Cloudflare onboarding](https://developers.cloudflare.com/fundamentals/manage-domains/add-site/) must actually accept the zone. No registration, active delegation, free renewal, access configuration or permanent address has been verified. Treat the hostname as replaceable.
