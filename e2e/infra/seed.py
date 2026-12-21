"""Seed sintetico para la base E2E aislada (idempotente: borra y recrea las cuentas e2e).

Ejecutar con el entorno de e2e/infra/env.sh y cwd en backend-bapp (up.sh lo hace).
No usa datos reales. Cuentas: ver e2e/support/accounts.ts (deben coincidir).
"""
import asyncio
import json
import os
import sys
from datetime import datetime, timedelta, timezone

sys.path.insert(0, ".")

from app.core.config import settings  # noqa: E402

if "127.0.0.1" not in settings.DATABASE_URL or settings.ENVIRONMENT != "development":
    sys.exit("ABORTADO: la configuracion no apunta a la base E2E local.")

import importlib  # noqa: E402
import pkgutil  # noqa: E402

import app.models as _models_pkg  # noqa: E402
from passlib.context import CryptContext  # noqa: E402
from sqlalchemy import delete, select, text  # noqa: E402

from app.core.database import AsyncSessionLocal, engine_async  # noqa: E402

for _m in pkgutil.iter_modules(_models_pkg.__path__):
    importlib.import_module(f"app.models.{_m.name}")

from app.models.document import ProviderVerification, UserDocument  # noqa: E402
from app.models.notification import Notification  # noqa: E402
from app.models.product import Product  # noqa: E402
from app.models.provider import Provider, ServiceProvider  # noqa: E402
from app.models.provider_service_slot import ProviderServiceSlot  # noqa: E402
from app.models.service import Service  # noqa: E402
from app.models.service_category import MainCategory  # noqa: E402
from app.models.subcategory import Subcategory  # noqa: E402
from app.models.transaction import Transaction  # noqa: E402
from app.models.user import User, UserProfile  # noqa: E402

PASSWORD = os.getenv("E2E_PASSWORD", "E2e-Passw0rd!")
DOMAIN = "bapp-e2e.dev"
LAT, LNG = -33.4489, -70.6693  # Santiago centro

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
PASSWORD_HASH = pwd.hash(PASSWORD)
NOW = datetime.now(timezone.utc).replace(tzinfo=None)

SERVICES = [
    ("Gasfiteria", "Reparaciones de gasfiteria"),
    ("Electricidad", "Instalaciones electricas"),
    ("Carpinteria", "Trabajos en madera"),
    ("Pintura", "Pintura de interiores"),
    ("Cerrajeria", "Cambio de cerraduras"),
    ("Jardineria", "Mantencion de jardines"),
    ("Limpieza", "Limpieza de hogares"),
    ("Mudanzas", "Traslado de muebles"),
]


def email(key: str) -> str:
    return f"e2e.{key}@{DOMAIN}"


# key, role, full_name, run, phone, kwargs
CLIENTS = {
    "client_free": dict(name="Cliente Gratis", phone="+56911110001"),
    "client_other": dict(name="Cliente Otro", phone="+56911110002"),
    "client_premium": dict(name="Cliente Premium", phone="+56911110003", premium=NOW + timedelta(days=30)),
    "client_expired": dict(name="Cliente Vencido", phone="+56911110004", premium=NOW - timedelta(days=2)),
    "client_unverified": dict(name="Cliente Sin Verificar", phone="+56911110005", verified=False),
    # cuentas dedicadas: cada una consume su propio contador diario o muta su propio estado
    "client_limit": dict(name="Cliente Limite Diario", phone="+56911110006"),
    "client_ui": dict(name="Cliente UI", phone="+56911110007"),
    "client_activate": dict(name="Cliente Activacion Dev", phone="+56911110008"),
    "client_delete": dict(name="Cliente Eliminable", phone="+56911110009"),
    "client_idem": dict(name="Cliente Idempotencia", phone="+56911110010"),
}

PROVIDERS = {
    # verified: aprobado en provider_verification; services: cantidad de servicios sembrados
    "provider_unverified": dict(name="Proveedor Sin Verificar", run="11111111-1", phone="+56922220001", verified=False, services=0),
    "provider_incomplete": dict(name="Proveedor Incompleto", run=None, phone=None, verified=True, services=0),
    "provider_free": dict(name="Proveedor Gratis", run="22222222-2", phone="+56922220002", verified=True, services=0),
    "provider_free_full": dict(name="Proveedor Gratis Lleno", run="33333333-3", phone="+56922220003", verified=True, services=2),
    "provider_plan": dict(name="Proveedor Con Plan", run="44444444-4", phone="+56922220004", verified=True, services=2, slots=2),
    "provider_plan_expired": dict(name="Proveedor Plan Vencido", run="55555555-5", phone="+56922220005", verified=True, services=3, expired_slot=True),
}

ADMIN = "admin"


async def main() -> None:
    summary: dict = {"password": PASSWORD, "accounts": {}, "services": []}
    async with AsyncSessionLocal() as db:
        # --- limpieza (solo cuentas e2e) ---
        old = (await db.execute(select(User.id).where(User.email.like(f"e2e.%@{DOMAIN}")))).scalars().all()
        if old:
            # La BD E2E es dedicada: las pruebas de UI crean reservas, chats y notificaciones que referencian a las
            # cuentas sembradas; se vacian (con CASCADE) antes de reseembrar para no violar claves foraneas.
            existing = set((await db.execute(text("SELECT tablename FROM pg_tables WHERE schemaname = 'public'"))).scalars().all())
            wanted = [t for t in ("bookings", "chat_conversations", "conversations", "notifications", "reviews",
                                  "payments", "service_view_events", "reports") if t in existing]
            if wanted:
                await db.execute(text(f"TRUNCATE TABLE {', '.join(wanted)} RESTART IDENTITY CASCADE"))
            prov_ids = (await db.execute(select(Provider.id).where(Provider.user_id.in_(old)))).scalars().all()
            if prov_ids:
                for tbl in ("provider_service_slots", "provider_verification", "service_providers"):
                    await db.execute(text(f"DELETE FROM {tbl} WHERE provider_id = ANY(:ids)"), {"ids": prov_ids})
            for tbl in ("transactions", "user_documents", "user_profiles", "providers"):
                await db.execute(text(f"DELETE FROM {tbl} WHERE user_id = ANY(:ids)"), {"ids": old})
            await db.execute(delete(User).where(User.id.in_(old)))
            await db.commit()

        # --- catalogo ---
        main_cat = (await db.execute(select(MainCategory).where(MainCategory.name == "Hogar E2E"))).scalar_one_or_none()
        if not main_cat:
            main_cat = MainCategory(name="Hogar E2E", description="Categoria de pruebas", icon="home-outline", is_active=True)
            db.add(main_cat)
            await db.flush()
        sub = (await db.execute(select(Subcategory).where(Subcategory.name == "Reparaciones E2E"))).scalar_one_or_none()
        if not sub:
            sub = Subcategory(name="Reparaciones E2E", description="Subcategoria de pruebas", icon="construct-outline", main_category_id=main_cat.id)
            db.add(sub)
            await db.flush()
        services = []
        for name, desc in SERVICES:
            svc = (await db.execute(select(Service).where(Service.name == name, Service.subcategory_id == sub.id))).scalar_one_or_none()
            if not svc:
                svc = Service(name=name, description=desc, icon="construct-outline", subcategory_id=sub.id)
                db.add(svc)
                await db.flush()
            services.append(svc)
        summary["main_category_id"] = main_cat.id
        summary["services"] = [{"id": s.id, "name": s.name} for s in services]

        def make_user(key: str, role: str, verified: bool = True, premium: datetime | None = None) -> User:
            user = User(
                email=email(key), password=PASSWORD_HASH, role=role, status="ACTIVE",
                email_verified=verified, terms_accepted=True, terms_accepted_at=NOW,
                has_premium=premium is not None, premium_activated_at=NOW if premium else None,
                premium_expires_at=premium,
            )
            db.add(user)
            return user

        # --- admin ---
        admin = make_user(ADMIN, "ADMIN")
        await db.flush()
        summary["accounts"][ADMIN] = {"email": email(ADMIN), "role": "ADMIN", "user_id": admin.id}

        # --- clientes ---
        client_product = (await db.execute(select(Product).where(Product.sku == "client_unlock_30days"))).scalar_one_or_none()
        for key, cfg in CLIENTS.items():
            user = make_user(key, "CLIENT", cfg.get("verified", True), cfg.get("premium"))
            await db.flush()
            profile = UserProfile(user_id=user.id, full_name=cfg["name"], phone=cfg["phone"], bio="Cuenta de pruebas")
            db.add(profile)
            await db.flush()
            summary["accounts"][key] = {"email": email(key), "role": "CLIENT", "user_id": user.id, "client_id": profile.id}
            if cfg.get("premium"):
                # La app calcula el plan desde /transactions/me: se siembra la compra que lo respalda, como en produccion.
                exp = cfg["premium"]
                db.add(Transaction(
                    user_id=user.id, product_id=client_product.id if client_product else None, platform="web", amount=4990, currency="CLP",
                    status="completed", transaction_id=f"e2e-tx-{key}", platform_transaction_id=f"e2e-ptx-{key}",
                    product_type="CLIENT_UNLOCK_30", paid_at=exp - timedelta(days=30), activated_at=exp - timedelta(days=30), expires_at=exp,
                ))
                await db.flush()

        # --- proveedores ---
        plan_product = (await db.execute(select(Product).where(Product.sku == "provider_plan_monthly"))).scalar_one_or_none()
        svc_cursor = 0
        for idx, (key, cfg) in enumerate(PROVIDERS.items()):
            user = make_user(key, "PROVIDER")
            await db.flush()
            prov = Provider(
                user_id=user.id, full_name=cfg["name"], run=cfg["run"], phone=cfg["phone"], bio="Proveedor de pruebas",
                validation_status="approved" if cfg["verified"] else "pending",
                free_services_used=min(cfg["services"], 2),
            )
            db.add(prov)
            await db.flush()

            if cfg["verified"]:
                selfie = UserDocument(user_id=user.id, document_type="SELFIE", cloudinary_url=f"https://invalid.example/{key}-selfie.jpg", cloudinary_public_id=f"e2e-{key}-selfie")
                iddoc = UserDocument(user_id=user.id, document_type="IDENTITY_DOCUMENT", cloudinary_url=f"https://invalid.example/{key}-id.jpg", cloudinary_public_id=f"e2e-{key}-id")
                db.add_all([selfie, iddoc])
                await db.flush()
                db.add(ProviderVerification(provider_id=prov.id, selfie_document_id=selfie.id, id_document_id=iddoc.id, face_match_score=99, face_match_status="APPROVED"))

            created_services = []
            for n in range(cfg["services"]):
                svc = services[svc_cursor % len(services)]
                svc_cursor += 1
                sp = ServiceProvider(
                    provider_id=prov.id, service_id=svc.id, business_name=f"{svc.name} {cfg['name']}",
                    description=f"Servicio de {svc.name.lower()} de pruebas", address="Av. Libertador Bernardo O'Higgins, Santiago",
                    latitude=LAT + 0.001 * (idx + n), longitude=LNG + 0.001 * (idx + n), phone=cfg["phone"] or "+56900000000",
                    hourly_rate=15000, is_available=True, validation_status="approved",
                )
                db.add(sp)
                created_services.append(sp)
            await db.flush()

            # slots: 1 y 2 gratuitos ocupados; 3+ de pago
            for n, sp in enumerate(created_services[:2], start=1):
                db.add(ProviderServiceSlot(provider_id=prov.id, slot_number=n, is_free=True, service_provider_id=sp.id, is_active=True, activated_at=NOW))
            paid_active = cfg.get("slots", 0)
            if paid_active or cfg.get("expired_slot"):
                tx = Transaction(
                    user_id=user.id, product_id=plan_product.id if plan_product else None, platform="web", amount=9990, currency="CLP",
                    status="completed", transaction_id=f"e2e-tx-{key}", platform_transaction_id=f"e2e-ptx-{key}",
                    product_type="provider_plan_monthly", paid_at=NOW - timedelta(days=1), activated_at=NOW - timedelta(days=1),
                    expires_at=NOW + timedelta(days=29),
                )
                db.add(tx)
                await db.flush()
                if cfg.get("expired_slot"):
                    # 3er servicio ya reclamado por un slot que vencio
                    db.add(ProviderServiceSlot(provider_id=prov.id, slot_number=3, is_free=False, service_provider_id=created_services[2].id,
                                               transaction_id=tx.id, is_active=False, activated_at=NOW - timedelta(days=40), expires_at=NOW - timedelta(days=10)))
                for n in range(paid_active):
                    db.add(ProviderServiceSlot(provider_id=prov.id, slot_number=3 + n, is_free=False, service_provider_id=None,
                                               transaction_id=tx.id, is_active=True, activated_at=NOW - timedelta(days=1), expires_at=NOW + timedelta(days=29)))
            await db.flush()
            summary["accounts"][key] = {
                "email": email(key), "role": "PROVIDER", "user_id": user.id, "provider_id": prov.id,
                "service_provider_ids": [sp.id for sp in created_services], "phone": cfg["phone"],
            }

        # Notificaciones sin leer para client_other (la creacion de reservas las encola en un worker que el E2E no levanta)
        other_id = summary["accounts"]["client_other"]["user_id"]
        db.add(Notification(user_id=other_id, notification_type="booking_confirmed", title="Reserva confirmada E2E", content="Tu reserva fue confirmada por el proveedor", is_read=False))
        db.add(Notification(user_id=other_id, notification_type="plan_activated", title="Plan activado E2E", content="Tu plan fue activado correctamente", is_read=False))

        await db.commit()

    out = os.getenv("E2E_SEED_JSON")
    if out:
        with open(out, "w", encoding="utf-8") as fh:
            json.dump(summary, fh, indent=2)
    print(f"Seed E2E aplicado: {len(summary['accounts'])} cuentas, {len(summary['services'])} servicios de catalogo.")
    await engine_async.dispose()


asyncio.run(main())
