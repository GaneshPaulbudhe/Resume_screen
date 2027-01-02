#!/usr/bin/env bash
# Invoke with bash. Never publish a tunnel through this development listener.
set -euo pipefail
cd "$(dirname -- "${BASH_SOURCE[0]}")/.."
unset DOCKER_CONTEXT DOCKER_HOST

usage() {
  echo "Usage: bash deploy/laptop.sh preflight | {config|start|status|stop} {base|qwen}" >&2
  exit 2
}

if [[ ${1:-} == preflight && $# == 1 ]]; then
  grep '^PRETTY_NAME=' /etc/os-release
  uname -m
  LC_ALL=C lscpu | grep -E '^(Model name|CPU\(s\)|Thread|Core)'
  free -h
  swapon --noheadings --show=SIZE,USED
  df -h --output=target,size,avail / /var
  uptime
  systemctl is-enabled docker || echo 'Check local Docker boot configuration.'
  if ! command -v docker >/dev/null; then
    echo 'Docker is missing. Gather the remaining checks after installation.' >&2
    exit 1
  fi
  docker compose version
  docker --host unix:///var/run/docker.sock info --format 'Engine {{.ServerVersion}} {{.Architecture}}, cgroup {{.CgroupVersion}}, memory {{.MemTotal}} bytes'
  exit
fi

[[ $# == 2 ]] || usage
case "$1" in config|start|status|stop) ;; *) usage ;; esac
case "$2" in base|qwen) ;; *) usage ;; esac

# Ignore workstation .env and avoid accidentally operating on a remote daemon.
engine=(docker --host unix:///var/run/docker.sock)
stack=("${engine[@]}" compose --env-file /dev/null -p "careerlens-laptop-$2"
       -f compose.guest.yml -f deploy/compose.laptop.yml)
if [[ $2 == qwen ]]; then
  export STAGING_MODEL=qwen3:1.7b
  export STAGING_MODEL_VOLUME=careerlens_laptop_qwen
  stack+=(-f deploy/compose.demo.yml -f deploy/compose.staging-ai.yml
          -f deploy/compose.laptop-qwen.yml)
fi
if [[ ${LAPTOP_ESCO:-0} == 1 ]]; then
  stack+=(-f compose.career.yml)
fi
"${stack[@]}" config --quiet
case "$1" in
  config) "${stack[@]}" config --services ;;
  start)
    if [[ $2 == qwen ]]; then
      "${engine[@]}" volume inspect "$STAGING_MODEL_VOLUME" >/dev/null
    fi
    "${stack[@]}" up -d --build --wait --wait-timeout 180
    curl --noproxy '*' --fail --silent --show-error --max-time 15 --output /dev/null http://127.0.0.1:3010/
    echo 'Ready on http://127.0.0.1:3010. Run the fictional smoke test next.'
    ;;
  status) "${stack[@]}" ps --all ;;
  stop) "${stack[@]}" stop ;;
esac
