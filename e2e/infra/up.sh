#!/usr/bin/env bash
# Levanta PostgreSQL + Redis temporales (puertos dedicados) y el backend aislado.
# Idempotente. Uso: e2e/infra/up.sh [--no-seed]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Fail before touching processes, directories, databases or network.
source "$HERE/isolation-guard.sh"
e2e_require_verified_isolation || exit 1
# shellcheck disable=SC1091
source "$HERE/env.sh"

[ -d "$E2E_BACKEND_DIR/app" ] || { echo "No se encontro backend-bapp en $E2E_BACKEND_DIR (defina E2E_BACKEND_DIR)"; exit 1; }
[ -x "$E2E_PYTHON" ] || { echo "Falta el venv: $E2E_PYTHON (ver e2e/README.md)"; exit 1; }
mkdir -p "$E2E_STATE_DIR"

# --- PostgreSQL ---
PGDATA="$E2E_STATE_DIR/pgdata"
if [ ! -d "$PGDATA" ]; then
  "$E2E_PG_BIN/initdb" -D "$PGDATA" -U bapp_e2e --auth=trust -E UTF8 >/dev/null
fi
if ! "$E2E_PG_BIN/pg_isready" -q -h 127.0.0.1 -p "$E2E_PG_PORT"; then
  "$E2E_PG_BIN/pg_ctl" -D "$PGDATA" -o "-p $E2E_PG_PORT -c listen_addresses=127.0.0.1 -c unix_socket_directories=$E2E_STATE_DIR" \
    -l "$E2E_STATE_DIR/postgres.log" -w start >/dev/null
fi
if ! "$E2E_PG_BIN/psql" -h 127.0.0.1 -p "$E2E_PG_PORT" -U bapp_e2e -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$E2E_DB_NAME'" | grep -q 1; then
  "$E2E_PG_BIN/createdb" -h 127.0.0.1 -p "$E2E_PG_PORT" -U bapp_e2e "$E2E_DB_NAME"
fi

# --- Redis ---
if ! redis-cli -p "$E2E_REDIS_PORT" ping >/dev/null 2>&1; then
  redis-server --port "$E2E_REDIS_PORT" --bind 127.0.0.1 --save "" --appendonly no \
    --dir "$E2E_STATE_DIR" --daemonize yes --logfile "$E2E_STATE_DIR/redis.log" >/dev/null
fi
# Cada ejecucion parte de cache vacia: los ids reseembrados se reutilizan y la cache (chat, reservas) quedaria obsoleta.
redis-cli -p "$E2E_REDIS_PORT" flushall >/dev/null

# --- Esquema (antes del backend, para que sus migraciones de arranque encuentren las tablas) ---
(
  e2e_export_backend_env
  cd "$E2E_BACKEND_DIR"
  "$E2E_PYTHON" "$HERE/bootstrap_schema.py"
)

# --- Backend ---
if ! curl -fsS "http://127.0.0.1:$E2E_API_PORT/api/v1/categories" >/dev/null 2>&1; then
  e2e_export_backend_env
  cd "$E2E_BACKEND_DIR"
  nohup "$E2E_PYTHON" -m uvicorn main:app --host 127.0.0.1 --port "$E2E_API_PORT" \
    >"$E2E_STATE_DIR/backend.log" 2>&1 &
  echo $! >"$E2E_STATE_DIR/backend.pid"
  READY=0
  for _ in $(seq 1 60); do
    curl -fsS "http://127.0.0.1:$E2E_API_PORT/health" >/dev/null 2>&1 && { READY=1; break; }
    curl -fsS "http://127.0.0.1:$E2E_API_PORT/api/v1/categories" >/dev/null 2>&1 && { READY=1; break; }
    sleep 1
  done
  [ "$READY" = 1 ] || { echo "El backend no arranco; revise $E2E_STATE_DIR/backend.log" >&2; tail -20 "$E2E_STATE_DIR/backend.log" >&2; exit 1; }
fi

if [ "${1:-}" != "--no-seed" ]; then
  e2e_export_backend_env
  cd "$E2E_BACKEND_DIR"
  "$E2E_PYTHON" "$HERE/seed.py"
fi
echo "Backend E2E listo en http://127.0.0.1:$E2E_API_PORT (logs en $E2E_STATE_DIR)"
