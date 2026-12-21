#!/usr/bin/env bash
# Variables compartidas por up.sh / down.sh / run-backend.sh.
# Todo vive en un directorio temporal: no toca datos del desarrollador ni produccion.

export E2E_STATE_DIR="${E2E_STATE_DIR:-/tmp/bapp-e2e}"
export E2E_BACKEND_DIR="${E2E_BACKEND_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../backend-bapp" 2>/dev/null && pwd)}"
export E2E_PG_BIN="${E2E_PG_BIN:-/opt/homebrew/opt/postgresql@16/bin}"
export E2E_PG_PORT="${E2E_PG_PORT:-55432}"
export E2E_REDIS_PORT="${E2E_REDIS_PORT:-56379}"
export E2E_API_PORT="${E2E_API_PORT:-8765}"
export E2E_DB_NAME="bapp_e2e"
export E2E_SEED_JSON="${E2E_SEED_JSON:-$E2E_STATE_DIR/seed.json}"
export E2E_PYTHON="${E2E_PYTHON:-$E2E_STATE_DIR/venv/bin/python}"

# Secretos locales y sinteticos (solo para el backend aislado).
export E2E_REVENUECAT_SECRET="e2e-revenuecat-local-secret"
export E2E_MP_WEBHOOK_SECRET="e2e-mp-local-secret"
export E2E_CRON_SECRET="e2e-cron-local-secret"

# Sobrescribe TODO lo que trae backend/.env (el .env real es de produccion y NO debe usarse).
# Las variables de entorno tienen prioridad sobre el archivo .env en pydantic-settings.
e2e_backend_env() {
  cat <<EOF
ENVIRONMENT=development
DATABASE_URL=postgresql+asyncpg://bapp_e2e@127.0.0.1:${E2E_PG_PORT}/${E2E_DB_NAME}
DB_HOST=127.0.0.1
DB_PORT=${E2E_PG_PORT}
DB_NAME=${E2E_DB_NAME}
DB_USER=bapp_e2e
DB_PASS=
SECRET_KEY=e2e-only-secret-key-not-for-production-0123456789
ACCESS_TOKEN_EXPIRE_MINUTES=60
USE_POSTGIS=false
REDIS_ENABLED=true
REDIS_HOST=127.0.0.1
REDIS_PORT=${E2E_REDIS_PORT}
REDIS_DB=0
REDIS_PASSWORD=
REDIS_URL=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
FRONTEND_URL=http://localhost:4200
BACKEND_PUBLIC_URL=http://127.0.0.1:${E2E_API_PORT}
COOKIE_SECURE=false
COOKIE_SAMESITE=lax
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_SESSION_TOKEN=
AWS_REKOGNITION_REGION=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
FCM_SERVER_KEY=
GEMINI_API_KEY=
GEOAPIFY_API_KEY=
MERCADO_PAGO_ACCESS_TOKEN=
MERCADO_PAGO_WEBHOOK_SECRET=${E2E_MP_WEBHOOK_SECRET}
OAUTH_FB_CLIENT_ID=
OAUTH_FB_CLIENT_SECRET=
OAUTH_GOOGLE_CLIENT_ID=
OAUTH_GOOGLE_CLIENT_SECRET=
RESEND_API_KEY=
SES_FROM_EMAIL=
TRANSBANK_COMMERCE_CODE=
TRANSBANK_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
TWILIO_WHATSAPP_NUMBER=
APPLE_IAP_SHARED_SECRET=
GOOGLE_PLAY_SERVICE_ACCOUNT_FILE=
REVENUECAT_WEBHOOK_AUTH_HEADER=${E2E_REVENUECAT_SECRET}
CRON_SECRET=${E2E_CRON_SECRET}
ALLOWED_ORIGINS=["http://localhost:4200","http://127.0.0.1:4200","http://localhost:4201"]
EOF
}

e2e_export_backend_env() {
  local line
  while IFS= read -r line; do
    [ -n "$line" ] && export "$line"
  done < <(e2e_backend_env)
  # Guardas: nunca arrancar contra una base que no sea la local aislada.
  if [ "${ENVIRONMENT:-}" != "development" ] || [[ "${DATABASE_URL:-}" != *"127.0.0.1:${E2E_PG_PORT}/"* ]]; then
    echo "ABORTADO: el entorno E2E no quedo aislado (ENVIRONMENT/DATABASE_URL)." >&2
    exit 1
  fi
}
