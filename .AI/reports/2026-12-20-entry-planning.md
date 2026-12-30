# Challenge entry planning review

Reviewed the Windows CPU checkout at `4e3175bc0a6424c4e74c6076f6c08c28ec5d4e14` on December 20, 2026. This was a documentation and source review. No new model, usability, deployment or accuracy tests ran.

The entrant requested preserving this release on `archive` before pushing the plan to `codex/testing`. The remote archive was created at the reviewed revision. Documentation whitespace and local links were checked before committing the plan. Application source, dependencies and existing runtime behavior are unchanged.

- [Constrained rewrites](../../ml/rewrite_workflow.py) allow six opening phrase substitutions. The rejection is real, but the detailed SQL reason in `rejected_demo_edit` is specific to the fixture. [Local rewrite checks](../../ml/local_rewriter.py) provide reusable checks with limited coverage. Passing them alone cannot establish factual equivalence.
- [The public build](../../deploy/public-demo/build.py) generates one HTML walkthrough and PDF from the engine. [Local verification](2026-12-20-public-deployment-preflight.md) covers that package. The general [PDF route](../../main.py) renders supplied text. A public approved export must come from validated source and decisions.
- [GPU acceptance](2026-12-20-release-gpu-acceptance.md) at `ccb8b28` recorded 51.64 seconds cold and 44.99 seconds warm. These observations do not predict hosted latency. Scripted browser timings exclude human reading.
- The [organizer page](https://www.geeksforgeeks.org/build-with-codex) describes participation and submission. Confirm specific reuse, credit and deadline terms from entrant materials. Proposed evaluation targets and recording length are internal goals.

The user selected a live product workflow in the [entry proposal](https://github.com/GaneshPaulbudhe/Resume_screen/blob/c67b5837a181d5e6e63f8746a46685e4999210e5/.AI/tasks/plan.md#challenge-entry-proposal). Guest access with no saved history is planned. The intended audience is competition judges and adult working professionals in India. Google [lists India](https://ai.google.dev/gemini-api/docs/available-regions). Actual access under the [Gemini terms](https://ai.google.dev/gemini-api/terms) and session cleanup remain open. The entrant excluded interview practice from the competition release. The existing static package stays read-only.
