# Publish the CareerLens reviewer demo

## What the host runs

The public package serves one fictional walk-through and a matching PDF. The build runs the existing CareerLens baseline and exact rewrite validator against the committed example. The running container serves HTML, CSS and the generated PDF. Visitors open the evidence, compare the proposed and rejected wording, and preview and download the accepted résumé. The public service has no uploads, accounts, application API or live model. The local full application still supports real-time analysis and optional Gemma.

Use a small CPU host with Docker Compose. The demo binds to loopback by default and exposes a health check at `/healthz`. If the host uses its own TLS ingress, configure that ingress to forward to port 8080. Set `DEMO_BIND_ADDRESS` to a different address only when the host's private networking requires it. Keep ports 3000, 8001 and 11434 private if you also operate the full stack.

## Start, verify and roll back

From the intended Git revision in the repository root, run:

```powershell
docker compose -f compose.public-demo.yml up -d --build --wait
.\.venv\Scripts\python.exe scripts/public_demo_smoke.py --url http://127.0.0.1:8080
```

For the smoke script, install the project's base Python dependencies first. Open the demo, expand SQL evidence and the accepted revision, and download the PDF. Configure DNS, the host's HTTPS ingress and its request or connection limits. Restrict direct access to port 8080 and allow the ingress through the firewall as appropriate. Re-run the smoke script with the deployed HTTPS URL from another network and record the URL and tested commit. The [Next.js self-hosting guide](https://nextjs.org/docs/app/guides/self-hosting) explains the role of a reverse proxy for the separate full app.

Keep the previous deployed revision or image available. If a release fails the public smoke check, restore the previous image or rebuild its recorded revision with the same deployment configuration, then rerun the check.

## Separate work for accepting real résumés publicly

Keep the full stack on loopback or behind authenticated staging until it has a host-specific threat review and a verified ingress setup. Start by implementing or confirming identity-based access, request and inference limits, document worker isolation and timeouts, and a policy for retention, logs and secrets. Verify these controls with fictional files, including normal imports and bounded failure cases. Complete the data handling and independent evaluation decisions before making hiring or quality claims. Choose the target host and available GPU before planning live cloud inference.
