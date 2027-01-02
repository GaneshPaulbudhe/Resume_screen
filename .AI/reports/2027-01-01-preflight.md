# Preflight fixes · 1 January 2027

**Partial.** Working directory on Windows at a3ce478 plus uncommitted changes. Local Docker Desktop, Chrome, fictional inputs only. This follows the [release audit](2027-01-01-release-audit.md). No cloud, DNS, Ubuntu or public access changes.

## Before and after

- Reproduced the colleague leak in the serialized Gemini input with intercepted transport. The new name, malformed reference and failure-category tests initially failed. An early change also masked a project title as a person. Fixed and retested the cases with the existing synthetic privacy experiment.
- [Masking](../../ml/document_privacy.py) now recognizes additional names in prose, repeated mentions across inputs and inline street addresses. Ambiguous reference lists and selected broken, non-Latin and single-name contexts prevent approval. Rules can still miss names or block legitimate input. Inspect both previews. No anonymity guarantee.
- Updated consent to 2027-01-01 across API, UI and smoke clients. The old version is rejected. Keep the dedicated preview approval in addition to base permission. The server sees originals.
- [Hybrid routing](../../ml/hybrid_ai.py) distinguishes rate limiting, connection failure, timeout and invalid output without returning upstream details. The rewrite request supplies candidates derived exclusively from the masked document. Exact source restoration, protected facts, signed edits, original-only Qwen fallback and consent checks remain enforced. No bullet produces a baseline result without either model.
- [Ubuntu launcher](../../deploy/LAPTOP.md) adds preflight, configuration, start, status and stop. Both profiles keep Gemini off and publish only the frontend to loopback. Qwen has a provisional 3 GiB cap, one inference slot and an explicit per-call unload setting. Private development keeps its existing five-minute retention.

## Checks

- 219 Python tests passed, 12 Node tests passed, ESLint and TypeScript passed. Docker production build and Compose validation passed. Bash syntax and base, Qwen and Qwen plus catalogue configuration checked. The Python run includes a dependency deprecation warning.
- [Chrome checks](../../scripts/browser-hybrid.cjs) on the rebuilt hybrid profile verified the masked colleague, both previews, no early provider calls and opt-out at 1360 and 390 CSS pixels. The fictional consent, edit, PDF, extraction and private route smoke passed.
- Initial live desktop attempts included unexpected Qwen fallback. One review reported Gemini unavailable. No definitive upstream cause was established. Added per-operation diagnostics and constrained the rewrite choices. On the final run both review and rewrite returned HTTP 200 from Gemini. The test verified three reviewers, original employer and team count, and applied the signed edit through the preview API.
- With the adapter deliberately stopped, the mobile guest case returned Qwen for both operations and accepted the signed edit. Ollama recorded approximately 92 s and 18 s. The adapter returned to healthy. This run preceded the final extra ambiguity checks and provider error classification. The outage test used the development resource profile.
- The separate laptop rehearsal used loopback port 3018, existing development images, no ESCO mount and no Gemini service. The baseline fictional API and PDF smoke passed without a key. Hardware measurements, fresh Ubuntu build, physical phone, hosted privacy, ingress timeouts, contact configuration and recovery are still outstanding.

- The same isolated rehearsal passed both browser fixture requests with real Qwen under the 3 GiB Ollama limit. Both returned HTTP 200 with Gemini unconfigured. All three services stayed healthy and `ollama ps` showed no resident model afterward. The temporary stack was removed. This check reused a populated model volume on the development machine.

## Next check

Transfer only [laptop.sh](../../deploy/laptop.sh) for inspection if the repository is absent. From its containing folder run `bash laptop.sh preflight`. Verify the actual laptop before tuning memory, implementing slow-request handling or preparing the restricted tunnel. The model cache and catalogue need separate preparation. Keep the launch hold in the [readiness sheet](task-1-readiness.md).
