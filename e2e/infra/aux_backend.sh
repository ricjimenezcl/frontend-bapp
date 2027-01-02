#!/usr/bin/env bash
# Segunda instancia del backend E2E con ENVIRONMENT=production (misma BD aislada, puerto distinto).
# Sirve para SEC-007: /premium/activate y /test/* deben rechazar fuera de desarrollo.
# Uso: bash e2e/infra/aux_backend.sh start|stop
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$HERE/isolation-guard.sh"
source "$HERE/env.sh"

AUX_PORT="${E2E_AUX_PORT:-8766}"
PID_FILE="$E2E_STATE_DIR/aux-backend.pid"

case "${1:-}" in
  start)
    e2e_require_verified_isolation || exit 1
    e2e_export_backend_env   # comprueba aislamiento (BD local) antes de sobrescribir el entorno
    export ENVIRONMENT=production
    export SECRET_KEY="$(openssl rand -hex 32)"
    export COOKIE_SECURE=true
    if [[ "${DATABASE_URL:-}" != *"127.0.0.1:${E2E_PG_PORT}/"* ]]; then
      echo "ABORTADO: DATABASE_URL no es la base local aislada." >&2; exit 1
    fi
    cd "$E2E_BACKEND_DIR"
    nohup "$E2E_PYTHON" -m uvicorn main:app --host 127.0.0.1 --port "$AUX_PORT" >"$E2E_STATE_DIR/aux-backend.log" 2>&1 &
    echo $! >"$PID_FILE"
    for _ in $(seq 1 60); do
      curl -fsS "http://127.0.0.1:$AUX_PORT/health" >/dev/null 2>&1 && { echo "Backend auxiliar (production) listo en :$AUX_PORT"; exit 0; }
      sleep 1
    done
    echo "El backend auxiliar no arranco; revise $E2E_STATE_DIR/aux-backend.log" >&2
    tail -20 "$E2E_STATE_DIR/aux-backend.log" >&2
    exit 1
    ;;
  stop)
    if [ -e "$PID_FILE" ] || [ -L "$PID_FILE" ]; then
      echo "ABORTADO: no se puede verificar la propiedad del PID auxiliar; no se envió ninguna señal." >&2
      exit 1
    fi
    echo "No hay PID auxiliar registrado; no se envió ninguna señal."
    ;;
  *)
    echo "Uso: $0 start|stop" >&2; exit 2 ;;
esac
