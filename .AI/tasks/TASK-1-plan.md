# Task 1 · Before deployment

**Active · Partial.** Prepare a reproducible candidate for restricted staging. No host, spend, publication or submission is approved. Start with the operator decisions below. Work through the remaining local checks in parallel with obtaining those decisions.

## Operator, brand and permissions

- [ ] Record an approved public operator name and monitored mailbox for privacy, complaints and security. Test delivery and the access, correction, withdrawal, deletion and incident procedures.
- [ ] Check CareerLens and similar marks through [IP India](https://tmrsearch.ipindia.gov.in/tmrpublicsearch/). Investigate [careerlens.in](https://careerlens.in/) and [careerlens.co.in](https://careerlens.co.in/), neither owned by this project. Document whether to retain or change the name. Check the chosen name, logo, domain, exports and public materials together.
- [ ] Audit software and transitive dependencies, fonts, icons, OCR, Qwen, Gemma, MiniLM, BERT, other checkpoints, ESCO, salary datasets and job feeds. Record version, source, licence, attribution, hosting, caching and redistribution permissions. Publish required credits in THIRD_PARTY_NOTICES.md, choose the repository licence separately and resolve missing rights before enabling a source.
- [ ] Review the [data inventory](../reports/2026-12-27-launch-review.md) and applicable Indian privacy, incident reporting, international access, age and consent requirements with appropriate counsel. Review host and Gemini terms, regions, subprocessors, logging, backups and deletion. Complete dated privacy, terms, security, AI and contact notices consistent with actual behavior.
- [ ] Verify receipts, expiry, revocation, upload and AI confirmation on the server. Keep real uploads, pasted documents, edits and masked previews off free Gemini. Only the unchanged fictional SQL example can use it for document review after confirmation. Keep self-hosted Qwen and evidence-only fallback available. No real uploads during rehearsal.

## Competition and user checks

- [ ] Check the [challenge](https://www.geeksforgeeks.org/build-with-codex), invitation and form for eligibility, dates, originality, contribution evidence, access, submission requirements and review window. Record Codex contributions. Check for confidential material and credentials.
- [ ] Run the [first-time study](../reports/task9-study.md) with 5–10 users on the current layout. Target at least 80% unaided completion and explanation of the blocked claim. Record failures separately from scripted timings.

### Device and accessibility acceptance

- [ ] **Devices.** Repeat the [local workflow](../reports/2026-12-29-task7.md) on the final interface at 320, 390, 768, 1024 and 1440 px and up to 200% zoom. Check inputs, dropdowns, graphs, navigation, career cards, comparison, template preview, exports and page overflow. Test physical touch on phones and repeat on the hosted build.
- [ ] Complete the sample through download using keyboard alone and listen with a screen reader. Check consent, progress, validation, undo announcements, focus restoration, contrast and reduced motion. Record device, OS, browser, assistive technology, pass/fail and retests separately from emulation.

## Independent validation

- [ ] Verify Qwen on longer fictional inputs, unsupported claims, exact quotes, qualifications, review perspectives and rewrites. Record quality gaps and timeouts. Verify evidence, editing and export during slow or unavailable inference.
- [ ] Choose the claims supported by current evidence. The following research is conditional on making generalized accuracy claims. Otherwise document the limitation and omit those claims.

- **Conditional research.** Blocked on permitted data, independent reviewers and adjudication. Before any general accuracy claims, follow the [evaluation protocol](../reports/2026-12-20-cpu-challenge.md#independent-evaluation-protocol). Document permission, de-identification, provenance and person/job splits. Freeze revisions, rubric and thresholds. Exclude demo variants. Have two reviewers label independently, record agreement and adjudicate. The [fictional AI review](../reports/2026-12-28-ai-review.md) stays complete under its agreed scope. Without independent evidence, limit claims to observed tests.
- **Evaluation evidence.** Proposed targets are 50 or more permitted pairs, 100 unsafe and 100 useful edits and 5–10 new users. Compare keyword, baseline and candidate matching, grounded quotes, missed requirements and false positives by occupation. Report useful blocks, unsafe approvals, uncertain edits and writing quality, including negation, ownership, dates and numbers. Target zero critical unsafe approvals. Compare career retrieval with skill overlap and report unsupported roles, abstentions and evidence separately. Record denominators, shortfalls, failures and retests. Use the first-time study for usability evidence and record time, assistance, device and drop-off separately from scripted rehearsal.

## Pinned regression and hosting decision

- [ ] Pin the release commit. Run the [reliability suite](../reports/2026-12-27-workspace-reliability.md), Python and Node tests, lint, type checks, production builds, desktop and mobile flows for both workspaces. Check OCR, invalid inputs, slow networks, cancellation, no key or GPU, denied claims, edits, undo, print and all four Word and PDF designs. Include [the latest navigation checks](../reports/2026-12-30-results-resume.md).
- [ ] Compare the guest build with all private capabilities. Resolve differences for semantic evidence, BERT, GAT, T5, career features, feeds and password handling. Do not bypass private route restrictions. Record any missing capability as a blocker to full parity.
- [ ] Obtain a cloud account and verify free capacity, region, storage, traffic, IP costs, limits and availability for the entire judging window. An India-based Oracle Arm instance is a candidate only. Require ₹0 and no laptop dependency. Stop if these conditions cannot be met. See [feasibility](../reports/2026-12-28-cloud-feasibility.md).
- [ ] Prepare [restricted staging](../../deploy/STAGING.md) from the [guest configuration](../../deploy/GUEST-APP.md). Pin image digests, catalogue, checkpoints and rollback revision. Separate secrets, model storage and networks. Configure HTTPS, restricted access, rate limits, timeouts, monitoring, cost controls and incident response. Keep private services off the internet.

## Exit

- [ ] Record the [local evidence](../reports/2026-12-30-task10.md), decisions and unresolved issues. With explicit owner approval, provision only the restricted candidate and record its revision and initial health. Activate [Task 2](TASK-2-plan.md) once deployed. Do not publish the URL.
