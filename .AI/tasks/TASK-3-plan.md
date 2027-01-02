# Task 3 · Before competition submission

**Planned.** Start final production after [verification](TASK-2-plan.md) on the chosen path. Collect evidence and draft the storyboard immediately. Freeze the candidate, features and layout. Recheck the organizer requirements captured in [Task 1](TASK-1-plan.md).

- [ ] **3.1 · External competition walkthrough (P0)** · From a second network (or on an independent clean machine for the approved runnable entry) run the [90-second demonstration](#timed-rehearsal) on the restored candidate. Check reviewer access, entry links and screenshots against that revision.
  - **Verify** · Record elapsed time, successful PDF download, session reset, remaining blockers and operator decision. Require Task 1 clearance and separate approval before opening access. For a live URL, verify that the final judge access policy permits the intended audience and still denies private endpoints.

## Final video and README before release

**Partial · 2 January.** [Local video and README verification](../reports/2027-01-02-readme.md) covers the fictional example and the CPU startup path. Recheck both against the frozen revision and confirm published playback before closing 3.2 and 3.3.

Complete these two P0 checks in order after the external walkthrough, once the release candidate’s features, wording and layout are stable. Both must pass before public access or competition submission. The [earlier recording](../reports/media/task7-walkthrough.webm) is rehearsal material. If the interface changes, refresh the affected scenes, screenshots and instructions before sign-off.

- [ ] **3.2 · Animated product walkthrough (P0)** · Use the verified build and fictional documents. Check the organizer’s current video requirements. Map every feature available to judges to a scene or chapter. Open with the problem CareerLens solves and the finished résumé, then show exactly where to click and what each action accomplishes.
  - Follow one example through consent, sample selection or upload, job discovery, analysis, evidence, graphs, career and salary tools, checked edits, comparison, undo, template preview, PDF download and session clearing. Show optional AI separately where enabled. Include new features from the final build and omit unavailable controls.
  - Use real screen capture with animated cursor highlights, short callouts, focused zooms and readable captions. Keep the story understandable with sound off. Show why an exaggerated claim fails and how the accepted wording appears in the exported PDF.
  - **Verify** · Have a first-time viewer follow the clicks on the same revision. Check desktop and phone playback, caption readability, media rights and absence of personal data, credentials and staging addresses. Record the revision, duration and final video location.

- [ ] **3.3 · Competition README (P0)** · Once the video is final, refresh the [README](../../README.md) for judges. Lead with a concise benefit, a clickable video thumbnail with a text fallback and a clear path to try the sample. Replace outdated visuals and use the final build’s terminology.
  - Show the strongest before-and-after example, current screenshots, setup steps, architecture, AI and privacy boundaries, test evidence, Codex-assisted fixes and credits. Distinguish hosted capabilities from optional development tools.
  - **Verify** · Preview rendered Markdown at desktop and phone widths. Test video playback, images, links and setup instructions with reviewer-equivalent access. Record the README revision and resolve discrepancies before release. Recheck public links signed out in 3.4.

### Release reproduction

- [ ] Put the recommended judge path first. From a clean clone test the documented OS, Docker/Compose versions, one exact startup command, local URL, sample, edit, PDF and shutdown without a key, GPU, private volume or developer files. Include expected setup time and optional asset steps. Provide a versioned runnable release even when the live URL works. Never package keys or personal data.
- [ ] Separate the baseline, laptop judge profile and private research stack. Correct outdated Gemma-only instructions, the conditional Gemini preview and the order of consent, review and rewriting. Show measured limits and safe behavior if models fail. Match contact, credits and README to this build.
- [ ] Record the app SHA and the final documentation SHA. Check the default branch contains the hybrid module and tests, correct AGENTS.md, video link and exact startup files. If the app changes, repeat Task 2 checks and recapture affected scenes.

## Codex evidence pack

Use [official scoring](https://www.geeksforgeeks.org/build-with-codex-access-code). Start during Task 1. Keep a short table of date, stage, problem, Codex action, actual model and effort if known, decision, evidence link and verification outcome.

| Points | What to demonstrate |
| --- | --- |
| 30 lifecycle | One coherent example through all eight stages. Link the problem, plan, code, failing test, review, documentation, released artifact and repeatable automation. |
| 25 capability fit | Show why repository inspection, targeted edits, browser tests, Docker and review were chosen. Include a failure that changed the implementation. |
| 20 model and effort | Cite recorded Codex choices and rationale. Do not substitute Gemini or Qwen performance for Codex decisions or guess missing settings. |
| 15 working result | Reproduce a claim rejection, accepted revision and matching PDF. Attach a clean startup result and recovery evidence. |
| 10 problem and originality | Explain how clearer wording can introduce false ownership or numbers. Use observations from real testers where available. Avoid unsupported uniqueness claims. |


- [ ] Use the [rubric and form requirements](../reports/task-1-readiness.md#competition-check). Map Understand, Plan, Build, Test, Review, Document, Ship and Automate to dated decisions, representative Codex interactions, commits, test results and limitations. Show actual automation and its result.
- [ ] Inventory project sessions from both machines. Record available timestamps, model IDs, reasoning effort, token usage, capabilities and why each was used. Separate Codex models from application inference. Deduplicate cumulative counts, mark missing fields unknown and identify gaps in transcript coverage. Check whether complete transcripts are required before including any. Exclude secrets, personal data, unrelated conversations, private instructions and raw logs.
- [ ] Verify one supported file under 10 MB opens correctly. Confirm applicant name, response email, Codex registration email, attendance date and project title privately. Check the public repository and live URL or runnable release from a clean environment. Keep final submission subject to owner approval.

## Publication and final checks

- [ ] **3.4 · Public smoke and observation (P0)** · For a live entry, once separately authorized and live, use a signed-out browser and another network to check the published URL, intended access, policies, sample, download and clear. Monitor health, errors, quotas and spend. Use the incident procedure for regressions.
  - **Verify** · Record actual live status and retests before distributing the link. Track field p75 metrics separately when sufficient approved observations exist. Leave missing field data pending.

- [ ] Verify the final public repository, release revision, Codex evidence, licences, live demo or runnable download, video and README from a signed-out browser. Check the exact submission form and review dates. Obtain separate owner approval to submit, then record confirmation and keep the reviewed build available through judging.

- [ ] For a runnable entry, skip only the live-site checks. Verify the release link and instructions signed out. Label video footage as local, disclose unverified hosting and remove any restricted URL.
- [ ] Save the confirmation privately, record submission time and link checks, assign an owner through judging and retest links periodically. Avoid a host migration or feature change mid-review. Retire temporary access and rotate credentials when the review window closes.

## Timed rehearsal

[local rehearsal](../reports/2026-12-29-task9.md) ran in 29 seconds with scripted pauses. Rehearse again on the final verified build with a presenter. The five-client local run hit HTTP 429 during warmup. Repeat the capacity and visitor isolation checks before opening access.

| Seconds | Action |
| --- | --- |
| 0–10 | Load SQL reporting and safe edits. |
| 10–25 | Analyze and explain the three summaries. |
| 25–40 | Inspect SQL evidence and leadership scope. |
| 40–55 | In Results → Edits, try “Led SQL reporting for 40 internal teams.” Show both changed facts. |
| 55–70 | Accept a supported alternative preserving four teams and compare revisions. |
| 70–85 | Open Resume → Customize, choose a design and download the reviewed document. |
| 85–90 | Clear the session. |

Record optional live AI separately. Keep the timed workflow usable with no API key.

## Evidence

Use a dated [report](../reports/README.md) with one result per check, environment, revision, expected and observed outcomes, failures, owner and retest. Record disabled optional features with their reason. Keep credentials, user documents, raw logs and restricted URLs out of Git. Update the [register](tasks.md) and [handoff](active/TASK.md). Track protected deployment, public availability and competition submission separately.
