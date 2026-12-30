# Privacy confirmations and hosted storage acceptance

Implemented locally on `codex/testing`, published parent `81665ae`; unpushed working tree. Both Docker previews are refreshed: main port 3000 and hosted port 3010. This report establishes local application behavior, not legal compliance or public deployment acceptance.

## Changes

Both workspaces show privacy information before document inputs. The first analysis in a tab waits for acknowledgement. Selecting a PDF in `/guest` opens a confirmation before any upload; Cancel resets the file picker without sending it. Main-workspace PDF selection remains browser-only until Analyze and the initial acknowledgement. Clear resets the acknowledgement.

Every detailed AI review and rewrite request has a separate provider-specific dialog. Real documents go to the existing self-hosted service. Fictional demo dialogs name Google Gemini and describe the fixed sample. Cancel, Escape and backdrop dismissal send no request. Keyboard focus starts on Cancel, remains inside the dialog, and returns to the initiating control. Pending permission is cancelled on session invalidation/unmount and checked against the request revision.

The policy describes temporary uploads, server/browser memory, AI caches, downloads, diagnostic metadata and limits of clearing a tab. Contact details come from `PRIVACY_CONTACT_NAME` and `PRIVACY_CONTACT_EMAIL` at runtime. Valid/invalid configuration was checked in an isolated internal frontend process using a fictional address; no personal email was published. **Blocked before launch:** the owner has not supplied a monitored contact address. The page explicitly reports this pending configuration.

## Verification

| Check | Result |
| --- | --- |
| Source | ESLint, TypeScript and Docker production builds passed. Full Python suite: 124 tests. New cleanup tests cover both PDF handlers on success, failure and simulated parser timeout, plus disconnect before a complete request body. |
| Full interface | Hosted 1440/320 px and private 390 px passed acknowledgement, Cancel/Escape, focus containment/restoration, centered layout, AI failure recovery, exaggerated-edit rejection, supported edit acceptance and actual PDF download. No browser local/session storage or cookies appeared in these runs. Reproduce with the Playwright Page function in `scripts/verify_privacy_browser.js`. |
| Guest uploads and AI | At 390 px, selecting a fictional PDF sent nothing before confirmation; Cancel sent nothing; confirmation uploaded once and extracted real text. Analysis completed. Review/rewrite confirmation dispatched once each; cancelled requests dispatched zero times. AI responses were intercepted failures for these interaction checks. |
| Fictional Gemini demo | At 320 px, both operations required the Google notice. Cancel sent nothing. Confirmed payloads were exactly `{operation: "review"}` and `{operation: "rewrite"}` in transport mocks. Live Gemini remains unverified without eligible credentials. |
| Core with empty Gemini credentials | `scripts/guest_smoke.py --url http://localhost:3010` passed in 2.82 s: analysis, quantity/responsibility blocks, supported edit, unchanged coverage, PDF text, blocked export, extraction and private-route denial. |
| Live document AI and storage | `scripts/privacy_audit.py --ai` passed in 50.46 s. Actual review and rewriting completed with fictional inputs. Success and malformed-PDF extraction used uploads above the 1-MB spooling threshold. Validation failure was exercised. No unique document marker appeared in frontend/API/AI diagnostic logs or AI model/GPU/temporary caches. API responses were `no-store`. See [aggregate evidence](2026-12-21-privacy-storage.json). |

The audit encountered a client disconnect while the frontend was being refreshed. Server inference continued, consistent with the documented cancellation boundary. The stable-stack rerun completed successfully. Storage evidence records the image IDs used by that probe; subsequent frontend-only focus handling was covered by the final browser suite. The final hosted frontend image is `sha256:ce93aac2e19ed475b043f0938721837fe4584ada35e0cac84086cd8c20bb33ef`. No model files or existing data were deleted.

## What the local hosted build retains

| Location | Observed behavior and boundary |
| --- | --- |
| Browser | Inputs, drafts, results, permission state and signed proposal tokens live in tab memory. Clear/reload resets application state. Downloaded PDFs/text remain on the visitor’s device. This does not guarantee immediate browser-memory erasure. |
| Hosted API | No résumé-history database or writable document volume. Read-only root filesystem; `/tmp` is a 32-MB memory-backed mount. Multipart uploads over 1 MB can spool there. Both handlers close uploads in `finally`; after probes, zero temporary directory entries and zero open deleted temporary files remained. |
| Hosted frontend | Read-only root, no document volume. `/tmp` (16 MB) and Next cache (32 MB) are memory-backed. Dynamic/API responses use `no-store`; immutable static assets still cache normally. |
| AI service | Existing persistent model weights/configuration remain. GPU driver/kernel caches were also observed in the writable container layer. Marker scans found no test document in the inspected model/GPU/temporary paths. Runtime prompts/KV caches can remain in memory; `keep_alive=5m` is not secure erasure. |
| Logs | FastAPI access logging is disabled; app errors log error class or fixed messages. Ollama diagnostics include request paths, internal peer addresses, timings and statuses. Hosted frontend/API and shared AI logs now rotate at 10 MB × 3 files per container. This is a disk-size bound, not a time-based retention policy. |
| Other process state | Rate-limit counters retain peer addresses/timestamps in memory and prune on subsequent requests; the window is 60 seconds. Public job-feed/model metadata caches are separate from résumé history. No upload-to-training pipeline is connected. |

UI acknowledgements are not a durable consent register or authentication control. Stateless API clients can submit their own documents directly. The server still enforces provider separation and fictional-fixture ownership independently of the UI.

## Before public launch

Supply and verify a monitored privacy contact. Inspect the selected host’s HTTPS ingress, access/error logs, analytics/APM, log access and time retention, backups, swap, crash dumps and incident handling. This local Docker audit did not inspect those systems. The unique-marker probe and cleanup tests are scoped evidence, not proof of zero possible retention. Determine applicable operator/legal requirements for the actual public service separately. Screenshots: [desktop confirmation](media/privacy-modal-desktop.png) and [mobile upload](media/privacy-upload-mobile.png).
