#!/usr/bin/env bash
# Run as the checkout owner. Only Docker management needs sudo.
set -euo pipefail
cd "$(dirname -- "${BASH_SOURCE[0]}")/.."
if (( EUID == 0 )); then echo "Run bash deploy/retest.sh without sudo." >&2; exit 2; fi
test -x .venv/bin/python
.venv/bin/python -c 'import requests, PyPDF2, reportlab, uharfbuzz'
sudo -v
laptop() { sudo bash deploy/laptop.sh "$@"; }
laptop config qwen
sudo docker --host unix:///var/run/docker.sock volume inspect careerlens_laptop_qwen >/dev/null

restore_base() {
  trap - EXIT
  echo "Restoring the private base profile."
  laptop stop qwen
  laptop start base
  timeout 90s .venv/bin/python scripts/guest_smoke.py --url http://127.0.0.1:3010
}
trap restore_base EXIT
laptop stop base
laptop start qwen
timeout 150s .venv/bin/python -u scripts/laptop_retest.py
laptop status qwen
free -h
trap - EXIT
echo "Qwen passed. Leaving it on loopback for deployment preparation."
