#!/usr/bin/env bash
# Detiene backend, Redis y PostgreSQL temporales. Con --purge borra tambien los datos.
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Do not stop or delete resources until ownership is verifiable.
source "$HERE/isolation-guard.sh"
e2e_require_verified_isolation || exit 1
# shellcheck disable=SC1091
source "$HERE/env.sh"

[ -f "$E2E_STATE_DIR/backend.pid" ] && kill "$(cat "$E2E_STATE_DIR/backend.pid")" 2>/dev/null
rm -f "$E2E_STATE_DIR/backend.pid"
redis-cli -p "$E2E_REDIS_PORT" shutdown nosave >/dev/null 2>&1
"$E2E_PG_BIN/pg_ctl" -D "$E2E_STATE_DIR/pgdata" -m fast stop >/dev/null 2>&1

if [ "${1:-}" = "--purge" ]; then
  rm -rf "$E2E_STATE_DIR/pgdata" "$E2E_STATE_DIR"/*.log
  echo "Datos E2E eliminados (se conserva el venv)."
fi
echo "Backend E2E detenido."
