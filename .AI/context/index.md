# Context index

**Deployment decision** · Gemini is primary for approved masked review and rewrite. Qwen is fallback and local-only. Require a live Gemini result for each operation before opening access.

**Active · [Task 1 · Ubuntu deployment](../tasks/TASK-1-plan.md)** · Partial. [Final Ubuntu retest](../reports/2027-01-01-ubuntu-final-retest.md) passed for private Qwen review and rewrite. Follow the [restricted deployment guide](../../deploy/CLOUDFLARE.md). The gateway passed an isolated rehearsal. Zone active and Access application configured. [Ubuntu preflight](../reports/task-1-readiness.md#ubuntu-preflight) passed. CLI login and offline tunnel configuration complete. [Private staging](../reports/2027-01-01-ubuntu-rehearsal.md) passed on retry. [Owner-only route](../reports/2027-01-01-ubuntu-rehearsal.md#restricted-test-window) started. Signed-out checks passed and owner confirmed mobile login. External workflow pending. Verify shutdown on 2 January at 22:51 IST. [Ubuntu local setup](../reports/2027-01-01-ubuntu-local.md) records the earlier base smoke and interrupted Qwen review. [Release audit](../reports/2027-01-01-release-audit.md) found a missed name in an eligible preview. [Preflight fixes](../reports/2027-01-01-preflight.md) cover that regression. Oracle Mumbai deferred. No hosted acceptance. [Masked Gemini](../reports/2027-01-01-hybrid-ai.md) is opt-in. Local checks only. [Deployment readiness record](../reports/task-1-readiness.md).

Follow the [task register](../tasks/tasks.md) and [active handoff](../tasks/active/TASK.md). [Task 2 · After deployment](../tasks/TASK-2-plan.md) is planned. [Task 3 · Before competition submission](../tasks/TASK-3-plan.md) is partial with [local video and README checks](../reports/2027-01-02-readme.md).

## Context pages

| File | Use |
| --- | --- |
| [Product and MVP](product-and-mvp.md) | Audience, purpose, and product scope |
| [CareerLens project and contribution profile](reference/CAREERLENS_PROJECT_PROFILE.md) | Standalone portfolio/resume source with ownership, architecture, verified metrics, role mapping and achievement bullets |
| [Pipeline and architecture](pipeline-and-architecture.md) | Request flow, analysis layers, and data boundaries |
| [Codebase and runtime](codebase-and-runtime.md) | Where code lives, how to start it, and what was observed |
| [Current capabilities](WHAT-THE-PRODUCT-IS-CURRENTLY-CAPABLE-OF.md) | User-visible features and optional components |
| [Gaps and next steps](gaps-and-next-steps.md) | What evidence and product work remain |
| [Deployment plan](../tasks/plan.md) | Release phases and acceptance criteria |
| [Gotchas](gotchas.md) | Constraints that are easy to miss |
| [Work history](work-history.md) | Dated changes with evidence links |
| [Project structure](reference/PROJECT_STRUCTURE.md) | Detailed module map |
| [Developer reference](reference/DEVELOPER_REFERENCE.md) | Configuration, API, examples, and research reproduction |
| [UI components and styling](reference/UI_COMPONENTS.md) | Reusable UI paths, aurora/glass integration and theme conventions |
| [Portable theme](reference/theme_Career_lense.md) | Self-contained visual specification, complete CSS and runnable HTML/JavaScript for reuse elsewhere |
| [Data sources](reference/DATA_SOURCES.md) and [salary references](reference/SALARY_REFERENCES.md) | Provenance, experiments, and benchmark rules |
| [Mobile scope](reference/MOBILE_SCOPE.md) | Proposed native mobile release |
| [Challenge brief](reference/FUTURE_IMPLEMENTATION_PROMPT.md) | Challenge requirements and dated implementation evidence |

Resolve conflicting facts in this order: current code and reproducible evidence, the active plan, these context files, then older references. Follow the current user request for scope. The brief's description of Groq is Outdated-spec.

| Status | Meaning |
| --- | --- |
| Implemented | Present in the current code or configuration. See the evidence for runtime verification. |
| Partial | Available with a material coverage, validation, or deployment limit. |
| Blocked | The next action depends on a missing input or decision. |
| Planned | Future work without current implementation or scheduled execution. |
| Outdated-spec | Retained historical documentation superseded by current code or evidence. |
