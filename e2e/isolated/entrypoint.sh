#!/bin/sh
set -eu

if [ -e /work/.env ]; then
  echo 'ABORTADO: el backend de pruebas no debe contener un archivo .env.' >&2
  exit 1
fi
mkdir -p /tmp/bapp-e2e
python /e2e/bootstrap_schema.py
python /e2e/seed.py
exec python -m uvicorn main:app --host 127.0.0.1 --port 8765