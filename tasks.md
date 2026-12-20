# CareerLens task register

See the [delivery and verification plan](plan.md). The CPU machine owns implementation and CPU checks. The GPU machine owns cross-machine acceptance and live model testing. For any change that touches a model path, the handoff must name the pending live checks before the task can be verified here.

| ID | Work package | Depends on | Coding machine deliverable | Verification on the GPU machine |
| --- | --- | --- | --- | --- |
| CL-00 | Confirm competition requirements | — | Entrant records eligibility, reuse, collaboration, deadline, submission format and accurate credits from official materials. No code changes required. | Check the submission checklist against those materials when provided. Product work can continue separately. |
| CL-01 | Establish the handoff | — | Share the challenge remote, base commit, branch convention, tool versions and expected startup commands. | Prepare a clean, separate checkout of the challenge remote. Record the baseline SHA and available CPU, GPU and model environment. |
| CL-02 | CPU startup and capability states | CL-01 | Provide a baseline launch that starts independently of Ollama. Keep local Gemma optional. Read capability flags before offering semantic and model dependent controls. Document both paths. | Start from a clean checkout without a model or GPU dependency. Run the baseline workflow and check unavailable states. Exercise optional Gemma with an installed model. |
| CL-03 | Deterministic demo example | CL-01 | Add a fictional pair with a supported SQL bullet, preserved metric, unsupported leadership requirement and explicit rejected exaggeration. Use the real checks for both alternatives. | Load the sample with Gemma off. Confirm the supported edit is offered, the exaggeration fails and the exported PDF contains the accepted edit. |
| CL-04 | Explain edit decisions | CL-03 | Show original and proposed wording, protected facts and the reason for rejection. Keep rejected edits out of export. Show how reanalysis affects coverage and whether a previous AI review is stale. | Walk through the example, compare the visible evidence and PDF, and confirm that a wording improvement can preserve the score. Confirm rejected edits remain unapplied on reanalysis. |
| CL-05 | Input suitability | CL-01 | Flag likely unrelated documents before headline scoring and provide correction and override paths. Cover text and extracted PDF inputs. | Try a DSA assignment, a job posting pasted as a résumé, a conventional résumé and a plausible nontraditional résumé. Verify warning, correction and override behavior. |
| CL-06 | Requirement evidence | CL-05 | Distinguish skills listed from skills demonstrated. Group acceptable alternatives, prioritize required qualifications and withhold weak semantic suggestions. | Check aliases, alternatives, negation, learning versus applied experience, unrelated passages and unsupported requirements with explicit expected outcomes. |
| CL-07 | Demo and interface polish | CL-02, CL-04, CL-06 | Organize the main flow around a clickable requirement with source evidence, clear progress and error states, edit comparison and export. | Complete the walkthrough by keyboard and at a narrow viewport. Time the demo from the open app and record where reviewers get stuck. |
| CL-08 | Independent evaluation | CL-02, CL-04, CL-06 | Prepare reproducible fixtures and evaluation instructions for permitted, held-out cases. Compare evidence matching against the baseline and track unsafe edits accepted, useful edits rejected, and latency. | Run the evaluation on the supplied SHA, record counts and failure cases, and gather feedback from five first-time users if available. The proposed target is four independent completions. |
| CL-09 | Submission package | CL-00, CL-07, CL-08 | Prepare a README preview, short recording, runnable release or approved demo link, and a sanitized record of actual Codex-assisted changes and verification. | Run the final walkthrough from a clean checkout of the release revision, verify links and attribution, and record the exact submission revision. |
| CL-10 | Explore follow-on features | CL-09 | Scope a role-specific ESCO learning roadmap and interview practice grounded in résumé claims. | Review the evidence and value of each proposal before implementation. |

## Current batch

- **CL-00, Blocked.** The [official event page](https://www.geeksforgeeks.org/build-with-codex) describes invite-only participation for working software professionals with at least a year of full-time experience and submission after building with Codex. The entrant still needs to confirm eligibility, reuse and collaboration rules, deadline, attribution, and submission format from the invitation and form.
- **CL-01 through CL-07, Verified.** Release revision `95d2d5f` passed the recorded Docker startup, live Gemma, and edit and PDF checks. See the [GPU acceptance report](.AI/reports/2026-12-20-release-gpu-acceptance.md) for the scope, timings and limits.
- **CL-08, Partial.** Fictional regression fixtures and an independent evaluation protocol are ready. Dataset permissions, reviewer assignments, and first-time user feedback are pending.
- **CL-09, Partial.** The README walkthrough, change record and CPU-only public demo are ready. GPU verification is recorded at `95d2d5f`. The host, HTTPS smoke check, recording, attribution and submission are pending. See the [deployment preflight](.AI/reports/2026-12-20-public-deployment-preflight.md) for coding and verification owners.
- **CL-10, Queued.** The core workflow and submission gate take priority.

## Copy this for each handoff

```text
Task and status:
Remote and branch:
Base SHA:
Commit SHA:
What changed:
Checks run on coding machine and results:
Live model checks pending on the verification machine:
Startup commands and prerequisites:
Demo fixture and acceptance steps:
Verification machine environment and tested SHA:
Verification result, evidence and remaining gaps:
```
