# Hosted AI review and rewriting

Implemented locally on `codex/testing` with parent `81665ae`. The hosted preview is available on port 3010 and the private stack on port 3000. Changes are unpushed.

The optional hosted overlay connects the existing Ollama instance to FastAPI through a dedicated internal Docker network. The model port has no host binding. Document AI uses that service only. Public review and rewriting endpoints are gated behind the overlay, and the hosted rewrite path requires exact approved transformations before a generated suggestion can be applied. Other protected-fact checks still run. The fictional demo has a separate page and API. The API accepts one operation, loads the repository fixture, and sends that data to Gemini. It does not read visitor session state. Gemini tips still send fixed topics. The training review page remains available. The workspace uses neutral AI labels with notices before sending and a separate `/privacy` page.

| Check | Result |
| --- | --- |
| Both providers off | Full guest API smoke passed. Hosted browser passed sample analysis, graphs, exaggerated edit rejection, supported typed edit, reviewed PDF download, undo, clear, and the training review link. No external browser requests in that run. |
| Self-hosted with no Gemini key | Hosted browser returned ATS, technical and recruiter perspectives through `/api/workspace/review`. Live guided rewrite generated one validated suggestion in 7.1 s on the tested fixture. Approved AI rewrite exported the exact four-team wording and rejected a mismatched source revision. |
| Hosted OCR and careers | Scanned PDF used bundled OCR. With read-only ESCO profiles mounted, the CPU recommendation path returned five roles with the semantic index disabled. |
| Gemini demo boundary | Transport mock verified review and rewrite sent the repository fixture, and rejected a visitor document before transport. Browser mock showed review and rewrite outputs in a separate page, payloads contained only the operation, and the workspace draft was unchanged. Live Gemini calls remain pending because no eligible key or model is configured. |
| Private semantic and wording | Real MiniLM passage retrieval, Siamese GAT, BERT and Snorkel passed using fictional inputs. Baseline score and source were preserved. |
| Private career models | Hybrid recommendations returned five roles with MiniLM similarity. Historical GraphSAGE initially returned 503 because of an unused pandas import. Removed it and an unused NumPy import. Rebuilt inference returned five historical roles. These fixtures check execution and do not validate ranking quality. |
| Source checks | Python suite 122 tests, ESLint, TypeScript, and both Docker builds passed. |

The hosted preview uses `compose.guest.yml`, `compose.hosted-ai.yml` and `compose.career.yml`, plus an ignored local override that empties Gemini credentials for verification. The internal network contains only the hosted backend and the existing Ollama instance. Sample text inspected in current backend logs was absent. Public ingress logging, physical devices, independent model accuracy and the selected public host remain separate acceptance work. The existing no-provider report records the prior release checkpoint.
