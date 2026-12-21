# Original interface restoration and integrated verification

Runtime update: the later [requested cleanup](2026-12-20-runtime-cleanup.md) removed the extra verification containers and stopped the native verifiers. Only the main Docker app at port 3000 remains running. The functional checks below describe the environments used during restoration.

Verified working-tree implementation on `codex/testing`, based on `57339cdc0d192b5db4b6f9ec1bbbc473c313231b`, on 20 December 2026 before preparing the handoff commit. This supersedes the initial guest batch's main-page redesign and public page restrictions. Verification did not publish or externally deploy the application. Existing user files, including the then-untracked `skills/`, were preserved. See the [active handoff](../tasks/active/TASK.md) for the receiving revision and next action.

## Restored interface and retained features

The main page renders the original **Analyze, Results, Graphs and Resume** interface from `app/local-workspace.tsx`. The familiar layout, samples, detailed evidence, reviewer panels, entity graphs, score explanation, career/ESCO and historical exploration, India salary tools, job import, OCR, local Gemma/T5 suggestions, research controls, section templates, text/PDF download and Print remain present. The example review workspace remains at `/review`. `/local` aliases the complete UI; the earlier simplified UI is retained at `/guest`.

The new improvements now live inside that interface:

- `ClaimEditor` in Resume checks a typed edit against an exact original line. Changed facts are explained individually; unknown paraphrases need review. Supported changes can be accepted and reanalyzed. Individual typed edits or all accepted changes can be undone.
- `prepare_revision` combines original constrained proposals, signed local model proposals and checked typed edits through one reconstruction path. Both `/api/optimize-preview` and `/api/export-reviewed` revalidate selections. Conflicting lines, stale quotes, modified signatures and unapproved typed changes fail. The client retains the last server-reviewed selection so unchecked or reordered pending controls cannot silently change an exported PDF.
- Clear session, cancellation, revision checks and component remounts remove prior documents and child-tool state. PDF passwords clear after submission. Source/job changes invalidate results and pending feedback. Status metadata uses a separate request scope, avoiding disabled controls when an early sample load cancels document requests.
- Baseline analysis completes before optional Gemma review. All three reviewer perspectives, contextual qualification findings, entities, job wording and career insights are still rendered when the review completes. Editing and exports remain available during inference.
- Generic Gemini tips remain a separate, disabled-by-default fixed-topic request. They never receive visitor documents. Private Gemma/T5 workflows retain their existing local validation and signed proposal path.
- All PDF upload APIs share the bounded parser slot. Public mode now allows the complete CPU feature APIs and keeps controls visible with actual availability; it still denies local model operations and arbitrary PDF export.

Two implementation issues found during browser verification were repaired: duplicate sibling component keys, and cancellation of the initial feature-status request when loading a sample. Early test scripts also lost development-page state during live source reloads; final core and privacy checks were repeated on production builds.

## Observed verification

All résumé inputs were fictional. Live job requests retrieved public listings; no résumé content was supplied to the job boards. No training examples were approved or relabeled during these checks.

| Area | Result and scope |
| --- | --- |
| Automated tests | 97 Python tests passed, including original tests, guest privacy/claim cases and three new unified-preview/export regressions |
| Frontend checks | ESLint, TypeScript and production build passed with locked Next.js 16.5.3. Native and both Docker frontends built successfully |
| Original examples | Software Engineer, Data Scientist and DevOps Engineer returned HTTP 200 through production Docker, with observed recognized-skill coverage 53/75/100 and graph node counts 35/20/22. These are fixture results, not accuracy estimates |
| Main tabs and graphs | Analyze, Results, Graphs and Resume navigated successfully; entity graphs and node keys rendered |
| Typed changes | Combined leadership/quantity exaggeration blocked with separate findings; source-preserving alternative accepted; reanalysis, undo and PDF download completed |
| Existing proposals/templates | Original checkbox proposal applied and reanalyzed; preview/export reconstruction tested with engineering and original section orders. An additional real native check confirmed MiniLM/BERT/GAT reports remain available after accepted-edit reanalysis |
| Export consistency | Actual browser PDF contained the supported four-team wording and excluded forty teams. Unchecking a proposal without applying it left the PDF bound to the last reviewed selection, matching the preview |
| Signed model proposals | API regression exercised generated signed proposals through reviewed PDF export; signature tampering failed. UI retained both Gemma and T5 generation controls |
| Gemma suggestions | Real UI request returned HTTP 200 in 7.079 s, one proposal and one rejected candidate for the fictional SQL input |
| T5 experiment | Real UI request returned HTTP 200 in 1.515 s, one retained proposal and one rejected candidate. This tests the local inference/validation path, not rewrite quality |
| Detailed local review | Live Gemma completed with three reviewer perspectives; Results displayed ATS/technical/recruiter findings plus contextual qualification, wording and career panels. PDF download completed while review was pending. Ollama logged about 2m19s for its chat request including 93.87s runner startup; a clean browser end-to-end duration was not retained, so no timing comparison is asserted |
| MiniLM | Native API returned available semantic requirement passages; the UI displayed Semantic Requirement Evidence |
| BERT and weak supervision | Native API returned the experimental wording report; the UI displayed its BERT panel. Existing weak-supervision regression coverage passed |
| GAT | A supported Data Analyst description returned available inference with example similarity 0.9175; an unsupported reporting-analyst title was correctly declined. Experimental Semantic Similarity rendered in the UI |
| Personalized ESCO career matching | Returned five roles; browser expanded a role and displayed its cited source/evidence |
| Historical career explorer | Catalog search and explicit occupation selection completed; GraphSAGE returned five transition roles |
| India salary | 28 references available. Browser normalized a fictional INR 8 LPA CTC offer against the selected compatible reference and reported `overlaps_reference` |
| Live job feeds/import | Arbeitnow and Remote OK each returned HTTP 200 with three requested records via native API. Production Docker browser search displayed ten Arbeitnow listings and imported the selected description correctly |
| Scanned PDF OCR | Native production browser uploaded a fictional raster PDF with OCR enabled, received HTTP 200 with `local_ocr`, preserved Python/SQL in preview, and cleared the password field |
| Text download/Print | Browser downloaded text. Print button invoked its handler; print media showed the résumé article and hid application chrome. A physical printer was not tested |
| Review workspace | `/review` opened, both rewrite and job-description tasks switched, and controls remained present. No review decisions were changed |
| Session privacy | Delayed baseline response could not restore cleared inputs/results. A delayed mocked AI response was discarded after changing the job. Reload started empty; localStorage/sessionStorage remained empty |
| Responsive layout and keyboard | Inspected desktop 1440 px and mobile 390 px. Analyze, Resume and Graphs had no horizontal overflow; all four mobile navigation buttons were present. Enter-key activation completed sample loading, analysis, Resume navigation, typed edit validation/acceptance and PDF download on the final private Docker app |
| Docker smoke | Updated guest smoke passed in 2.9 s on port 3010. Existing private Docker smoke passed frontend/health, text/PDF input, accepted edits, zero-delta comparison and font checks |

The default private Docker app is available at http://localhost:3000 and the public-mode CPU preview at http://localhost:3010. Both use the restored interface. Both frontend/API pairs were rebuilt and reported healthy. The native production verifier at http://localhost:3012 uses the API on port 8012 and this laptop's optional installed model/OCR/ESCO assets. The isolated native Ollama service uses the existing model cache read-only on loopback port 11434; its completed runner was unloaded to release GPU memory, and the daemon remains ready for subsequent requests. Previously downloaded models and original Docker services were preserved.

The stock Docker image still omits optional research dependencies/assets and OCR by default. Its unavailable controls display that fact. Installed native MiniLM, GAT, BERT, T5, GraphSAGE, ESCO and OCR were used for the corresponding real checks above. This distinguishes retained functionality from the capabilities of an individual container image.

## Screenshots

![Restored Analyze interface and original navigation](media/restored-interface-desktop.png)

![New claim checks inside the restored Resume tab](media/restored-resume-desktop.png)

[Mobile Resume screenshot](media/restored-resume-mobile.png) records the same controls at 390 px.

## Remaining limits

These are local functional checks and fictional regressions. Independent matching/rewrite evaluation, first-time usability evidence and hiring validity remain unestablished. Research models retain their synthetic/historical-data limitations. Provider eligibility, an unbilled account/free model and live Gemini verification remain open; Gemini stays disabled. Public hosting, external HTTPS, host-level privacy/cleanup, capacity and rollback acceptance still require verification on the chosen deployment. No live service can guarantee external job-feed availability.
