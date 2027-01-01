#!/usr/bin/env bash
# Ubuntu. Run as root from a reviewed checkout. No secret material in the checkout.
set -euo pipefail
cd "$(dirname -- "${BASH_SOURCE[0]}")/.."
unset DOCKER_HOST DOCKER_CONTEXT COMPOSE_PROFILES PRIVACY_CONTACT_NAME PRIVACY_CONTACT_EMAIL REVIEW_HOST CAREERLENS_METRICS_TOKEN
export REVIEW_DIR=/etc/careerlens
export STAGING_MODEL=qwen3:1.7b STAGING_MODEL_VOLUME=careerlens_laptop_qwen
engine=(docker --host unix:///var/run/docker.sock)
stack=("${engine[@]}" compose -p careerlens-review --env-file "$REVIEW_DIR/review.env"
       -f compose.guest.yml -f deploy/compose.laptop.yml -f deploy/compose.demo.yml
       -f deploy/compose.staging-ai.yml -f deploy/compose.laptop-qwen.yml -f deploy/compose.restricted.yml)
full=("${stack[@]}" -f deploy/compose.connector.yml)
case "${1:-}" in
  check) "${stack[@]}" config --quiet; "${engine[@]}" volume inspect "$STAGING_MODEL_VOLUME" >/dev/null ;;
  stage)
    "${stack[@]}" up --build -d --wait --wait-timeout 180
    ;;
  probe)
    gateway=$("${stack[@]}" ps -q gateway)
    backend=$("${stack[@]}" ps -q backend)
    test -n "$gateway" && test -n "$backend" || exit 1
    for id in $("${stack[@]}" ps -q); do
      if [[ -n $("${engine[@]}" port "$id") ]]; then echo 'Unexpected published port' >&2; exit 1; fi
    done
    "${engine[@]}" run --rm --network "container:$gateway" --read-only --cap-drop ALL \
      -v "$PWD/scripts:/app/scripts:ro" "$("${engine[@]}" inspect -f '{{.Image}}' "$backend")" \
      python scripts/restricted_smoke.py
    ;;
  connect)
    # Refuse modified rules, placeholders, missing credentials and mismatched tunnel IDs.
    python3 - <<'PY'
from pathlib import Path
import json, re, uuid
root = Path('/etc/careerlens')
settings = dict(line.split('=', 1) for line in (root/'review.env').read_text().splitlines() if line)
host = settings['REVIEW_HOST']
if not re.fullmatch(r'[a-z0-9-]+(?:[.][a-z0-9-]+)+', host) or host.endswith('.example.org'):
    raise SystemExit('Check REVIEW_HOST')
if not re.fullmatch(r'[^@\s]+@[^@\s]+[.][^@\s]+', settings['PRIVACY_CONTACT_EMAIL']):
    raise SystemExit('Check contact email')
credentials = json.loads((root/'credentials.json').read_text())
tunnel = str(uuid.UUID(credentials['TunnelID']))
if not credentials.get('TunnelSecret') or not credentials.get('AccountTag') or not uuid.UUID(tunnel).int:
    raise SystemExit('Check tunnel credentials')
config = (root/'config.yml').read_text()
expected = Path('deploy/tunnel.example.yml').read_text().replace('review.example.org', host)
expected = expected.replace('00000000-0000-0000-0000-000000000000', tunnel)
pattern = re.escape(expected.strip()).replace(re.escape('example-team'), '[a-z0-9-]+')
pattern = pattern.replace(re.escape('example-application-audience'), '[0-9a-f]{64}')
if 'example-team' in config or not re.fullmatch(pattern, config.strip()):
    raise SystemExit('Use the exact tunnel template with all four substitutions')
PY
    "${full[@]}" config --quiet
    "${full[@]}" up -d --no-build --no-deps connector
    ;;
  status) "${full[@]}" ps --all ;;
  disconnect) "${full[@]}" stop connector ;;
  stop) "${full[@]}" stop ;;
  *) echo 'Usage: sudo bash deploy/restricted.sh check|stage|probe|connect|status|disconnect|stop' >&2; exit 2 ;;
esac
