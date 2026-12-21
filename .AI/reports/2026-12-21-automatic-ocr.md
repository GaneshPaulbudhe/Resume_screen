# Automatic scanned-PDF recognition

21 December 2026. Local/unpushed on published parent `c210cb0`.

Both upload APIs automatically recognize scanned pages, without a checkbox. Native text stays on the fast path. Empty pages skip inference, and image-dominated pages with fewer than 20 native words use OCR. Mixed documents retain order. Passwords, page/text limits, five-scanned-page limit, recognition warnings and 45-second isolated-parser timeout remain.

Default Docker and restricted guest builds now install the existing pinned RapidOCR package and bundled CPU models. Guest extraction previously bypassed OCR. OpenCV's host-sized thread pool exhausted the parser's address-space limit in the first test. Limiting OpenCV and BLAS threads fixed it. The guest parser now has a 3 GiB virtual-address bound inside its unchanged 1 GiB RAM container. Virtual address space is not an immediate allocation of physical memory.

| Check | Result |
| --- | --- |
| Python checks | Final complete suite passed 119 tests, including all five automatic OCR regressions |
| Lint / TypeScript / Docker builds / pip check | Passed |
| Real native PDF | Guest HTTP 200, pdf_text, 0.68 s |
| Real scan | Guest HTTP 200, local_ocr, 2.49 s |
| Mixed text/scan | HTTP 200, pdf_text then local_ocr, 2.53 s |
| Encrypted scan | HTTP 200 with supplied password, local_ocr, 2.58 s |
| Old client sends useOCR=false | Main API HTTP 200, automatic OCR, 2.52 s |
| Main browser | Zero OCR checkboxes; scanned upload reached Results with recovered Python and recognition warning |
| Offline resource probe | Temporary read-only container, no network, 1 CPU, 1 GiB RAM, 32 MiB temporary filesystem. Isolated OCR recovered Python in 12.69 s, child peak resident memory about 357 MiB. Probe removed automatically |
| Retained models | Real MiniLM/BERT/GAT smoke passed after installing OCR dependencies, source preserved, first request 14.18 s and repeat 0.39 s |

Fixtures are fictional and stored under ignored temporary paths. Existing frontend/backend/Ollama remain. No model or data deletion. The offline probe had no published ports or model/data mounts.

OCR runs on the deployment CPU without a paid recognition API, runtime model download or GPU. [RapidOCR](https://github.com/RapidAI/RapidOCR) supplies the engine and the [pinned package](https://pypi.org/project/rapidocr-onnxruntime/1.2.3/) bundles its models. A free hosting plan still needs sufficient memory, CPU time and container support. No host was selected or deployed, so zero hosting cost is not guaranteed.

Detection is heuristic. A scan with a substantial incomplete text layer may avoid recognition. Poor contrast, small text and unsupported scripts may produce incomplete results. Extracted text remains reviewable/correctable. Long scans can hit existing limits. Recognition accuracy, all languages and public deployment have not been independently validated.
