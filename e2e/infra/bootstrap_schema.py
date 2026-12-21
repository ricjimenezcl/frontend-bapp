"""Crea el esquema en la base E2E aislada.

El create_all del backend falla de forma atomica en PostgreSQL porque los modelos de
`conversation.py` declaran FKs String(36) hacia users.id (Integer). Aqui se crean todas las
tablas salvo ese grupo legado (chat v2, fuera del alcance de la suite). No modifica el backend.
Debe ejecutarse con el entorno de e2e/infra/env.sh y con cwd en backend-bapp.
"""
import asyncio
import sys

sys.path.insert(0, ".")

from app.core.config import settings  # noqa: E402

if "127.0.0.1" not in settings.DATABASE_URL or settings.ENVIRONMENT != "development":
    sys.exit("ABORTADO: la configuracion no apunta a la base E2E local.")

from app.core.database import Base, engine_async  # noqa: E402
import app.models  # noqa: E402,F401  (registra los modelos)

# Registrar tambien modelos que no se importan desde app.models.__init__
import pkgutil  # noqa: E402
import importlib  # noqa: E402
import app.models as _models_pkg  # noqa: E402

for mod in pkgutil.iter_modules(_models_pkg.__path__):
    importlib.import_module(f"app.models.{mod.name}")

LEGACY_CHAT_V2 = {
    "conversations",
    "conversation_participants",
    "messages",
    "message_status",
    "conversation_invitations",
    "conversation_blocks",
}


async def main() -> None:
    tables = [t for name, t in Base.metadata.tables.items() if name not in LEGACY_CHAT_V2]
    async with engine_async.begin() as conn:
        await conn.run_sync(lambda c: Base.metadata.create_all(c, tables=tables))
        # El modelo WebhookEvent no declara la UNIQUE que si define la migracion 011
        # (uq_webhook_event); se replica para que la idempotencia se pruebe como en el esquema SQL real.
        await conn.exec_driver_sql(
            "DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_webhook_event') THEN "
            "ALTER TABLE webhook_events ADD CONSTRAINT uq_webhook_event UNIQUE (provider, event_id); END IF; END $$;"
        )
    print(f"Esquema E2E listo ({len(tables)} tablas).")
    await engine_async.dispose()


asyncio.run(main())
