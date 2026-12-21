#!/usr/bin/env bash
# Uso: e2e/infra/probe.sh <cuenta> <METODO> <ruta> [json]   -> imprime status y cuerpo (solo base local E2E)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
key="$1"; method="$2"; path="$3"; data="${4:-}"
tok=""
if [ "$key" != "anon" ]; then
  tok=$(python3 -c "import json;print(json.load(open('$ROOT/e2e/.auth/sessions.json'))['$key']['accessToken'])")
fi
args=(-s -o /tmp/bapp-probe.out -w '%{http_code}' -X "$method" "http://127.0.0.1:8765/api/v1$path")
[ -n "$tok" ] && args+=(-H "Authorization: Bearer $tok")
[ -n "$data" ] && args+=(-H 'Content-Type: application/json' -d "$data")
code=$(curl "${args[@]}")
echo "HTTP $code"; head -c "${PROBE_MAX:-600}" /tmp/bapp-probe.out; echo
