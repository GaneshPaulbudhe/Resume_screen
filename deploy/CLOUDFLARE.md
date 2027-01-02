# CareerLens restricted deployment on Ubuntu

**Gemini is the primary provider for both review and rewriting after masked preview approval.** Keep [compact Qwen](../.AI/reports/2027-01-01-ubuntu-final-retest.md) for fallback or local-only requests. Evidence checks remain available without AI. No more model tuning. The first release is a private test for one invited operator using fictional documents. Keep live job feeds off. No paid services, free trials, router port forwarding or public Quick Tunnel. The Windows machine is for development. Perform Docker work on Ubuntu.

## 1. Returning host preflight

The owner completed dashboard setup on 1 January 2027. Resume from [Ubuntu preflight](UBUNTU-CODEX.md). Do not repeat registration, subscription checkout or application creation.

- DigitalPlat free hostname and Cloudflare Free zone **careerlens.dpdns.org**. Cloudflare delegation and Universal SSL were confirmed. Owner enabled Always Use HTTPS and deployed cache bypass for all requests. No home IP DNS record or www alias.
- Zero Trust Free team slug **summer-bird-c690**. Self-hosted application **careerlens.dpdns.org**, blank subdomain and path, 24-hour application session, **CareerLens - Owner Access** Allow policy attached. Verify the sole Include rule matches only the owner's exact email, Cloudflare sign-in is selected, and no Everyone, Bypass or broader rules exist. The owner copied the application AUD from Additional settings. Enter it privately in section 3. External denial and successful login are still untested.
- Owner reports Teams Free Base remained active after card removal. Check subscriptions, invoices and billable usage before publishing and again at the 1 February renewal. Card-free renewal is unverified. Stop on any payment prompt or fee. Never add a card or upgrade. Review [shutdown and billing](../.AI/tasks/plan.md#competition-shutdown-and-billing-review) on 25 February. DigitalPlat displayed expiry 1 January 2028 with a free renewal window in the preceding 120 days.

If cloudflared is missing, use the [official stable Ubuntu package](https://pkg.cloudflare.com/). Inspect existing apt sources first and reuse a valid installation. Run each step separately and stop on errors.

```bash
set -o pipefail
sudo mkdir -p --mode=0755 /usr/share/keyrings
curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | sudo tee /usr/share/keyrings/cloudflare-main.gpg >/dev/null
echo 'deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main' | sudo tee /etc/apt/sources.list.d/cloudflared.list
sudo apt update
sudo apt install -y cloudflared
cloudflared --version
```

**End the first run here.** After the owner agrees to authentication, run the following as the Ubuntu owner. Reuse valid existing credentials. Authorize only careerlens.dpdns.org in the browser. Keep the account certificate private. Check the tunnel list locally for an existing careerlens-review before creating anything. Do not install a host connector service.

```bash
cloudflared tunnel login
cloudflared tunnel list
```
## 2. Ubuntu Codex and owner · private rehearsal

Use the reviewed clean `codex/testing` checkout. Record the commit. The owner must run privileged commands in the host terminal if the Codex sandbox blocks sudo. Do not reinstall Docker, repeat the previous Qwen benchmark or download model weights. Check AC, disk, memory and existing services. Prepare an operator contact that may be displayed on the privacy page.

```bash
git status -sb
git rev-parse HEAD
sudo install -d -m 0700 /etc/careerlens
sudoedit /etc/careerlens/review.env
```

Enter only these three lines with real values. No quotes, inline comments or credentials.

```dotenv
REVIEW_HOST=careerlens.dpdns.org
PRIVACY_CONTACT_NAME=Your operator name
PRIVACY_CONTACT_EMAIL=your-monitored-address@example.org
```

### Configure Gemini before staging

Use the existing eligible unbilled Gemini project and model. Confirm the [provider terms](https://ai.google.dev/gemini-api/terms) and free quota for this adult-only fictional test. Never paste the key into chat or Git. On Ubuntu, create a private file outside the checkout. Only the dedicated adapter receives this file. The backend masks both documents and restores approved details. Masking can miss identifiers. Use only fictional inputs.

```bash
sudoedit /etc/careerlens/gemini.env
sudo chown 10001:10001 /etc/careerlens/gemini.env
sudo chmod 400 /etc/careerlens/gemini.env
```

Set these four lines privately, replacing the key placeholder and confirming the model matches your project. Set the flags only after verifying eligibility and the free tier.

```dotenv
GEMINI_API_KEY=replace-locally
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_ELIGIBILITY_CONFIRMED=true
GEMINI_FREE_TIER_CONFIRMED=true
```

With the owner's agreement to switch local profiles, run each command in order and stop on errors. Stage uses a separate project with no published ports. Probe uses the gateway network namespace and simulated connector headers. It does not prove Access authentication.

```bash
sudo chmod 600 /etc/careerlens/review.env
sudo bash deploy/restricted.sh check
sudo bash deploy/laptop.sh stop qwen
sudo bash deploy/restricted.sh stage
sudo bash deploy/restricted.sh probe
sudo bash deploy/restricted.sh verify-ai
sudo bash deploy/restricted.sh status
```

The connector launcher checks for a successful test on the same running containers. After a restart run verify-ai again before connecting. The verify-ai command uses two real Gemini requests with a synthetic résumé and job description. Require both `review gemini` and `rewrite gemini` before connecting. A Qwen result shows fallback, not primary acceptance. If a check fails, leave the connector off and diagnose configuration, connectivity or quota. The adapter limits requests to two per minute and twenty per rolling day per process. Allow a minute after verification before testing in the browser.

Check service health, no host port mappings, resource headroom and the displayed contact. Preserve the previous profile and cache. If stage or probe fails, restore the private profile below. Record evidence before connection.

## 3. Create one locally managed named tunnel

After owner approval for the account changes, use [Cloudflare's local tunnel method](https://developers.cloudflare.com/tunnel/features/locally-managed-tunnels/create-local-tunnel/). Skip dashboard tunnel creation. The Ubuntu CLI creates the credentials. Only the pinned Compose connector runs the tunnel. Use the authenticated Ubuntu owner session from section 1. If the named tunnel already exists, verify its owner and credentials before reusing it. For a new one run:

```bash
cloudflared tunnel create careerlens-review
```

Note the UUID. Keep the account certificate in the owner's private directory. Never mount it into the container. Install only the tunnel JSON and edit the template, preserving its comments and whitespace. Set tunnel to the UUID, hostname to `careerlens.dpdns.org`, teamName to `summer-bird-c690` and the audTag list entry to the private application AUD. Preserve any existing config and credentials on reruns. Keep [Access validation](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/origin-parameters/) required and the catch-all 404.

```bash
TUNNEL_ID='replace-with-tunnel-uuid'
sudo install -o 65532 -g 65532 -m 0400 "$HOME/.cloudflared/$TUNNEL_ID.json" /etc/careerlens/credentials.json
sudo install -m 0644 deploy/tunnel.example.yml /etc/careerlens/config.yml
sudoedit /etc/careerlens/config.yml
sudo cloudflared tunnel --config /etc/careerlens/config.yml ingress validate
```

The internal service address is **http://127.0.0.1:8080 inside the gateway network namespace**. No host listener is published. Do not run a second connector, host service or route to 3010. Store all credentials outside the checkout. Cloudflare handles HTTPS and login, so traffic passes through Cloudflare. Use fictional documents only.

## 4. Owner approval and external checks

Before enabling access record the approved commit, hostname, home Ubuntu host, Gemini-first hybrid profile, operator contact, ₹0 plan, tester allowlist, test window and teardown owner. Review [Task 1](../.AI/tasks/TASK-1-plan.md#19--approve-and-start-restricted-staging) and remaining privacy, recovery and monitoring checks. Confirm the hostname matches in all three places. Check for an existing route before adding one. Only after approval run:

```bash
cloudflared tunnel route dns careerlens-review careerlens.dpdns.org
sudo bash deploy/restricted.sh connect
sudo bash deploy/restricted.sh status
```

On mobile data in a signed-out private browser, verify HTTPS and an Access login for both / and /api/workspace/capabilities. Unapproved accounts must receive no application data. Verify a forged or missing token cannot reach the app through the connector. If any denial fails, disconnect immediately. Then authenticate as the approved tester and verify the privacy contact, sample, consent, analysis, review, rewrite, checked edit, PDF and clear. Check external latency, failure recovery, reconnect, reboot and private alerts. Record only sanitized results. This remains restricted until separately approved for wider access.

## 5. Close access and roll back

```bash
sudo bash deploy/restricted.sh disconnect
sudo bash deploy/restricted.sh stop
sudo bash deploy/laptop.sh start qwen
.venv/bin/python scripts/guest_smoke.py --url http://127.0.0.1:3010
```

If Qwen is unhealthy, stop qwen and start base using the same launcher. In Cloudflare remove only the dedicated tunnel DNS record, revoke Access sessions and retire the dedicated tunnel if finished. Verify external denial before deleting its Access policy. Preserve model data. Stop the connector before changing the gateway or configuration and recreate the connector if its gateway namespace changes.
