# Guest preview incident and privacy runbook

The operator owns containment, provider escalation, notifications and reopening. Before enabling uploads, designate a backup, publish and test a monitored contact, and keep private escalation details for the host, AI service, legal adviser and regulator. Contact details and a hosted rehearsal are pending. Follow the [launch review](../.AI/reports/2026-12-27-launch-review.md) for unresolved applicability decisions.

## Privacy requests

1. Acknowledge receipt promptly. Record a case ID, UTC receipt time, request type, applicable deadline, assigned person and next update in a restricted register. Avoid collecting the résumé, passwords, government ID or tokens. Discourage duplicate submissions.
2. Confirm the scope and verify identity proportionately before discussing identifiable records. For a general processing question, no identity proof is needed. Avoid disclosing anyone else's records. Escalate minors, unintended disclosure and third-party complaints immediately.
3. Explain how to clear the session, stop further use and remove exported copies on the device. Investigate pending requests separately. Clearing a tab cannot recall an already transmitted request, erase provider logs or remove downloads.
4. Check the applicable release, host logs, temporary processing, provider records, support mailbox, exports and backups. Use minimal identifiers and narrow time ranges. Forward authorized correction, withdrawal, access or deletion requests to relevant processors and track replies. Respect legal holds and explain any limits or delayed backup expiry. Never reconstruct a discarded document to answer a request.
5. Respond through the verified channel with findings, actions taken, outstanding issues, appeal or grievance route and next update. Apply the earliest applicable deadline. If applicable, [SPDI Rule 5(9)](https://meity.gov.in/sites/upload_files/dit/files/GSR313E_10511%281%29.pdf) sets a one-month grievance window. Document closure and apply the approved mailbox and case retention schedule.

## Suspected leak, misuse or outage

1. Start the clock at first notice. Record UTC detection and awareness times, source, release and image identifiers, systems, potential data types, affected time range and confidence. Treat cross-session output, unexpected AI transfers, leaked secrets and sensitive log entries as urgent, even for a single user.
2. Restrict the affected route at the outermost ingress. If uncertain, disable the preview and return a static maintenance page. Block alternate origins, queued work and affected outbound routes. Revoke exposed credentials at their issuer, terminate affected access and rotate dependent secrets. Check other services before stopping shared AI infrastructure.
3. Preserve minimum necessary evidence concurrently. Restrict and encrypt relevant logs, record access and hold expiry, preserve timestamps and configuration versions, and request provider preservation. Avoid full environment dumps and raw payloads. Keep sensitive records out of Git, screenshots and public tickets. Never delete volumes or purge evidence as a containment step.
4. Confirm scope across proxy, CDN, host, application, model, support and backup systems. Determine recipients, affected people, risks and whether the incident continues. Check provider duties and international exposure immediately. Log notification decisions, basis, owner, deadlines, delivery receipts and next update. Do not wait for perfect information to start reporting.
5. Describe known facts, likely impact, mitigation, user protective steps and a tested contact in notices. Use verified channels and omit other people's data. Coordinate provider response and correct earlier estimates as facts emerge.

### Conditional notification clocks

- For covered entities and reportable incidents the [CERT-In Directions](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf) require reporting within six hours of noticing or being informed. Use the official channels in the directions, send available facts first and supplement promptly. Confirm applicability using [FAQ Q7](https://www.cert-in.org.in/PDF/FAQs_on_CyberSecurityDirections_May2022.pdf#page=8), including provider obligations, clock synchronization and rolling 180-day ICT log obligations. Avoid putting document content into routine logs.
- When operative and applicable, [DPDP Rule 7](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf#page=26) requires notice to affected individuals and initial notice to the Board without delay, followed by details to the Board within 72 hours of awareness unless an extension is allowed. Recheck [commencement](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf), amendments and other applicable duties at incident time. Escalate immediately if affected visitors cannot be reached directly.

## Recover and verify

Rehearse privately before release with fictional data. Retain a known-good revision, immutable image IDs, approved configuration and ingress rules for each release. Reject rollback targets missing required protections. Keep ingress closed until verification passes. For the base [guest stack](GUEST-APP.md) only, verify the project identity and running images first. Include all deployed overlays in their original order for other profiles.

```powershell
$guest = @('-p','careerlens-guest','-f','compose.guest.yml')
docker compose @guest config --quiet
docker compose @guest images
docker compose @guest ps
```

After preserving evidence, stop affected services if needed. From the trusted release directory, restore approved configuration and retag the retained backend and frontend images to the corresponding service image names as documented in the guest guide. Verify IDs before starting. Never use a compromised secret or an unverified tag.

```powershell
docker compose @guest stop frontend backend
# Restore and verify approved images and configuration before continuing.
docker compose @guest up -d --no-build --pull never --wait
docker compose @guest images
.\.venv\Scripts\python.exe scripts/guest_smoke.py --url http://localhost:3010
```

Stop at any failure. Test through restricted HTTPS as a signed-out visitor, including denial before consent, two isolated sessions, clearing, expired permissions, AI cancellation, provider unavailability, PDF processing, export, private endpoint denial and rate limiting. Confirm all workers invalidate old permissions. Inspect fictional-marker traces at each hop. Run `scripts/privacy_audit.py --ai` only against the intended private test stack with authorized model access. A local pass cannot establish provider retention.

Record the revision, timings, checks, exceptions and operator sign-off before reopening gradually. Monitor errors, rejected requests, latency, CPU, memory and external spend. Close only after follow-up notices, root cause, preventive tests, responsible owners, deadlines and hold reviews are recorded. Retain only aggregate drill evidence in project documentation.
