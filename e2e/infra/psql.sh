#!/usr/bin/env bash
# Atajo para consultar la base E2E aislada: e2e/infra/psql.sh -c "select 1"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "$HERE/env.sh"
exec "$E2E_PG_BIN/psql" -h 127.0.0.1 -p "$E2E_PG_PORT" -U bapp_e2e "$E2E_DB_NAME" "$@"
