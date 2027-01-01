# Task 3 · Before competition submission

**Planned.** Start after [host verification](TASK-2-plan.md). Freeze the candidate, features and layout. Recheck the organizer requirements captured in [Task 1](TASK-1-plan.md).

- [ ] **3.1 · External competition walkthrough (P0)** · From a second network run the [90-second demonstration](#timed-rehearsal) on the restored candidate. Check reviewer access, entry links and screenshots against that revision.
  - **Verify** · Record elapsed time, successful PDF download, session reset, remaining blockers and operator decision. Require Task 1 clearance and separate approval before opening access.

## Final video and README before release

Complete these two P0 checks in order after the external walkthrough, once the release candidate’s features, wording and layout are stable. Both must pass before public access or competition submission. The [earlier recording](../reports/media/task7-walkthrough.webm) is rehearsal material. If the interface changes, refresh the affected scenes, screenshots and instructions before sign-off.

- [ ] **3.2 · Animated product walkthrough (P0)** · Use the verified build and fictional documents. Check the organizer’s current video requirements. Map every feature available to judges to a scene or chapter. Open with the problem CareerLens solves and the finished résumé, then show exactly where to click and what each action accomplishes.
  - Follow one example through consent, sample selection or upload, job discovery, analysis, evidence, graphs, career and salary tools, checked edits, comparison, undo, template preview, PDF download and session clearing. Show optional AI separately where enabled. Include new features from the final build and omit unavailable controls.
  - Use real screen capture with animated cursor highlights, short callouts, focused zooms and readable captions. Keep the story understandable with sound off. Show why an exaggerated claim fails and how the accepted wording appears in the exported PDF.
  - **Verify** · Have a first-time viewer follow the clicks on the same revision. Check desktop and phone playback, caption readability, media rights and absence of personal data, credentials and staging addresses. Record the revision, duration and final video location.

- [ ] **3.3 · Competition README (P0)** · Once the video is final, refresh the [README](../../README.md) for judges. Lead with a concise benefit, a clickable video thumbnail with a text fallback and a clear path to try the sample. Replace outdated visuals and use the final build’s terminology.
  - Show the strongest before-and-after example, current screenshots, setup steps, architecture, AI and privacy boundaries, test evidence, Codex-assisted fixes and credits. Distinguish hosted capabilities from optional development tools.
  - **Verify** · Preview rendered Markdown at desktop and phone widths. Test video playback, images, links and setup instructions with reviewer-equivalent access. Record the README revision and resolve discrepancies before release. Recheck public links signed out in 3.4.

## Codex evidence pack

- [ ] Use the [rubric and form requirements](../reports/task-1-readiness.md#competition-check). Map Understand, Plan, Build, Test, Review, Document, Ship and Automate to dated decisions, representative Codex interactions, commits, test results and limitations. Show actual automation and its result.
- [ ] Inventory project sessions from both machines. Record available timestamps, model IDs, reasoning effort, token usage, capabilities and why each was used. Separate Codex models from application inference. Deduplicate cumulative counts, mark missing fields unknown and identify gaps in transcript coverage. Check whether complete transcripts are required before including any. Exclude secrets, personal data, unrelated conversations, private instructions and raw logs.
- [ ] Verify one supported file under 10 MB opens correctly. Confirm applicant name, response email, Codex registration email, attendance date and project title privately. Check the public repository and live URL or runnable release from a clean environment. Keep final submission subject to owner approval.

## After approved public access

- [ ] **3.4 · Public smoke and observation (P0)** · Once separately authorized and live, use a signed-out browser and another network to check the published URL, intended access, policies, sample, download and clear. Monitor health, errors, quotas and spend. Use the incident procedure for regressions.
  - **Verify** · Record actual live status and retests before distributing the link. Track field p75 metrics separately when sufficient approved observations exist. Leave missing field data pending.

- [ ] Verify the final repository, release revision, Codex evidence, licences, live demo, video and README from a signed-out browser. Check the exact submission form and review dates. Obtain separate owner approval to submit, then record confirmation and keep the reviewed build available through judging.

## Timed rehearsal

[local rehearsal](../reports/2026-12-29-task9.md) ran in 29 seconds with scripted pauses. Rehearse again on the final protected build with a presenter. The five-client local run hit HTTP 429 during warmup. Repeat the capacity and visitor isolation checks before opening access.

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
