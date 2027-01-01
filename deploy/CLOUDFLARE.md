# CareerLens restricted deployment on Ubuntu

**Gemini is the primary provider for both review and rewriting after masked preview approval.** Keep [compact Qwen](../.AI/reports/2027-01-01-ubuntu-final-retest.md) for fallback or local-only requests. Evidence checks remain available without AI. No more model tuning. The first release is a private test for one invited operator using fictional documents. Keep live job feeds off. No paid services, free trials, router port forwarding or public Quick Tunnel. The Windows machine is for development. Perform Docker work on Ubuntu.

## 1. Owner in the browser

1. Open [Cloudflare signup](https://dash.cloudflare.com/sign-up), create an account, verify the email, enable two-factor authentication and store recovery codes privately. Use the same account for DNS, Access and the tunnel.
2. Open [DigitalPlat](https://domain.digitalplat.org/) and select **Register a domain**. Create an account and review its verification and use requirements. Check `careerlens.qzz.io`, then `careerlens.dpdns.org`. Choose a name you have permission to use. Check registration, renewal, expiry and the renewal window in the dashboard. Stop if fees or unacceptable verification are required. These names were DNS candidates only. Availability and ongoing free renewal are unconfirmed.
3. Use the exact name you selected, e.g. `careerlens.qzz.io`. In [Cloudflare](https://dash.cloudflare.com/) choose **Domains → Onboard a domain**. Enter the full name without https or www, choose manual DNS entry for this new name, and select **Free**. Skip empty DNS records if offered. Never point an A record at the home IP. Copy the two assigned Cloudflare nameservers. If DigitalPlat requests nameservers during registration, keep that page open while completing this step. If Cloudflare rejects the zone, stop before buying anything.
4. In DigitalPlat enter those two servers as the delegated nameservers for the name, complete registration or save the nameserver change. In Cloudflare check nameservers. Wait for **Active** and **SSL/TLS → Edge Certificates → Universal SSL** coverage for the chosen host. Set a renewal reminder. See [Cloudflare onboarding](https://developers.cloudflare.com/fundamentals/manage-domains/add-site/).
5. Open **Zero Trust** and choose a unique team name. Save the team slug without `.cloudflareaccess.com`. Select **Zero Trust Free**. [Cloudflare documents a payment-details step even for Free](https://developers.cloudflare.com/learning-paths/cybersafe/account-creation/create-zero-trust-org/). Confirm zero cost and no paid add-ons. Enter details only in Cloudflare if comfortable.
6. Under **Zero Trust → Integrations → Identity providers**, add [One-time PIN](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/) if needed. In **Access controls → Applications** add a [Self-hosted application](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/) named CareerLens review. Add the exact public hostname, with the subdomain and path blank for the zone apex. Protect every path. Choose a short session, e.g. one hour. Add and attach an **Allow** policy with **Include → Emails** and your exact email only. No Everyone, Bypass, wildcard or email-domain rule. Enable the PIN login method. Save and copy the application audience (AUD) tag. Session duration does not end the deployment. Set a separate teardown reminder.
7. In the zone set **SSL/TLS → Edge Certificates → Always Use HTTPS** and **Caching → Cache Rules** to bypass cache for this hostname. Confirm the Access policy covers the exact hostname before creating DNS routing. Keep email PINs and secrets private.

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
REVIEW_HOST=careerlens.qzz.io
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

After owner approval for the account changes, use [Cloudflare's local tunnel method](https://developers.cloudflare.com/tunnel/features/locally-managed-tunnels/create-local-tunnel/). Skip dashboard tunnel creation. The Ubuntu CLI creates the credentials. Only the pinned Compose connector runs the tunnel. Skip package installation if the CLI already works.

```bash
sudo mkdir -p --mode=0755 /usr/share/keyrings
curl -fsSL https://pkg.cloudflare.com/cloudflare-main.gpg | sudo tee /usr/share/keyrings/cloudflare-main.gpg >/dev/null
echo 'deb [signed-by=/usr/share/keyrings/cloudflare-main.gpg] https://pkg.cloudflare.com/cloudflared any main' | sudo tee /etc/apt/sources.list.d/cloudflared.list
sudo apt update
sudo apt install -y cloudflared
cloudflared tunnel login
cloudflared tunnel list
```

Authorize only the chosen zone in the browser. If the named tunnel already exists, verify its owner and credentials before reusing it. For a new one run:

```bash
cloudflared tunnel create careerlens-review
```

Note the UUID. Keep the account certificate in the owner's private directory. Never mount it into the container. Install only the tunnel JSON and edit the template, preserving its comments and whitespace. Replace the UUID, hostname, team slug and audience. Keep [Access validation](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/origin-parameters/) required and the catch-all 404.

```bash
TUNNEL_ID='replace-with-tunnel-uuid'
sudo install -o 65532 -g 65532 -m 0400 "$HOME/.cloudflared/$TUNNEL_ID.json" /etc/careerlens/credentials.json
sudo install -m 0644 deploy/tunnel.example.yml /etc/careerlens/config.yml
sudoedit /etc/careerlens/config.yml
sudo cloudflared tunnel --config /etc/careerlens/config.yml ingress validate
```

The internal service address is **http://127.0.0.1:8080 inside the gateway network namespace**. No host listener is published. Do not run a second connector, host service or route to 3010. Store all credentials outside the checkout. Cloudflare handles HTTPS and login, so traffic passes through Cloudflare. Use fictional documents only.

## 4. Owner approval and external checks

Before enabling access record the approved commit, hostname, home Ubuntu host, Gemini-first hybrid profile, operator contact, ₹0 plan, tester allowlist, test window and teardown owner. Review [Task 1](../.AI/tasks/TASK-1-plan.md#19--approve-and-start-restricted-staging) and remaining privacy, recovery and monitoring checks. Confirm the hostname matches in all three places. Replace the example below. Only after approval run:

```bash
cloudflared tunnel route dns careerlens-review careerlens.qzz.io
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
