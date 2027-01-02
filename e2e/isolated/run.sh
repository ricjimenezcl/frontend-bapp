#!/usr/bin/env bash
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STATE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/bapp-e2e-run.XXXXXXXX")"
SUFFIX="$(basename "$STATE_DIR" | tr '[:upper:]' '[:lower:]' | tr -cd '[:alnum:]')"
PROJECT="bapp-e2e-$SUFFIX"
COMPOSE=(docker compose --env-file /dev/null -p "$PROJECT" -f "$HERE/compose.yaml")

cleanup() {
  local result=$?
  trap - EXIT
  if ! "${COMPOSE[@]}" --profile test down --volumes --remove-orphans; then
    echo "ADVERTENCIA: revisar limpieza del proyecto exclusivo $PROJECT." >&2
    result=1
  fi
  rmdir "$STATE_DIR" || result=1
  exit "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

echo "Proyecto desechable: $PROJECT"
"${COMPOSE[@]}" --profile test build backend runner
"${COMPOSE[@]}" up -d --wait --wait-timeout 180 database redis backend
"${COMPOSE[@]}" --profile test run --rm --no-deps runner