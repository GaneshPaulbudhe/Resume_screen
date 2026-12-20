# Public deployment preflight

Local verification on December 20, 2026 used the Windows GPU laptop and its Docker Desktop Linux engine. The source checkout was based on `aeebffa` with the public demo changes in this batch.

## Verified here

- Built the dedicated image. The build ran CareerLens analysis, the exact edit validator and PDF export on the committed fictional SQL example.
- Compose started only the static Caddy service and reported healthy on loopback port 8080. Docker inspect reported user `10001:10001`, a read-only root filesystem and zero GPU requests. The served directory contained the HTML, stylesheet and generated PDF.
- The HTTP smoke check passed. It verified the page and security headers, health, missing analysis route, denied upload and rewrite requests, PDF download headers and extracted PDF text. The approved edit retained four teams and the rejected wording was absent from the download.
- Browser checks passed at 1280 px and 390 px. The SQL evidence opened by keyboard, the revision expanded, the PDF downloaded, and the page fit both widths.

## Remaining work

| Owner | Action | Acceptance |
| --- | --- | --- |
| Entrant or deployment owner | Choose a CPU host and hostname for the reviewer demo, and authorize publication. | Record the target and intended visibility. |
| Coding machine | Prepare the chosen host's build and HTTPS ingress configuration once the target is known. Add CI for the demo build and smoke check if the host does not already run it before deployment. | Build from the exact release SHA and pass the runbook smoke check. Document ingress restrictions, request limits, and rollback steps. |
| Deployment verification | Check the public review URL after deployment from another network. | HTTPS is trusted, health is reachable, the fictional flow and download work, and write requests and application APIs stay unavailable. Record URL and deployed SHA. |
| Coding machine, if full public uploads are in scope | Implement or verify authenticated access, per-user request and inference limits, isolated PDF and OCR workers, and the agreed retention and logging policy. Add acceptance checks on fictional inputs. | Verify against authenticated staging before any public visitor upload is accepted. Repeat live model and PDF checks on the intended host if it includes GPU inference. |

The [deployment runbook](../../deploy/PUBLIC-DEMO.md) describes the commands, ingress boundaries and rollback procedure. The public URL and TLS have not been verified. Independent review, entrant requirements and submission approval remain separate.
