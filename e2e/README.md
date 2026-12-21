# Suite E2E de Bappsearch (Playwright)

Suite de QA por rol, plan y pago, ejecutada contra un backend local aislado. Nunca toca produccion ni el `.env` real del backend.

## Que hay

| Archivo | Que cubre | Proyectos |
|---|---|---|
| `api-auth-roles.spec.ts` | Login por rol, refresh/logout, permisos entre roles, endpoints admin/test | mobile-390 |
| `api-client-limits.spec.ts` | Limites de cliente gratuito/premium/vencido, ocultamiento de contacto, cache | mobile-390 |
| `api-provider-plans.spec.ts` | Servicios gratuitos, slots pagados, verificacion, propiedad de servicios | mobile-390 |
| `api-payments.spec.ts` | RevenueCat (simulado), Transbank/Play/Apple/Mercado Pago (contrato), cron, endpoints heredados | mobile-390 |
| `api-security-prod.spec.ts` | `/premium/activate` y `/test/*` con `ENVIRONMENT=production` (instancia auxiliar) | mobile-390 |
| `ui-roles.spec.ts` | UI por rol/plan, salida a la pasarela, guards, red, geolocalizacion, axe | mobile-390 y `@ui` en mobile-360 y desktop |
| `ui-restricciones-inicio.spec.ts` | Avisos de visitante/plan gratuito al inicio del flujo (categorias, perfil de proveedor); limite diario simulado | mobile-390 y `@ui` |
| `ui-flujo-busqueda.spec.ts` | Seleccion de servicios (limite gratuito/premium), busqueda y detalle del proveedor (BUS-001..005) | mobile-390 y `@ui` |
| `ui-reservas.spec.ts` | Reservas del cliente y gestion del proveedor, chat desde una reserva (RES-001..004, 010..014) | mobile-390 y `@ui` |
| `ui-chat.spec.ts` | Chat cliente/proveedor: hilo, lista, bandeja, filtro de contenido (CHT-001..010) | mobile-390 y `@ui` |
| `ui-cuenta-y-utilidades.spec.ts` | Editar perfil, ajustes, cerrar sesion, eliminar cuenta, notificaciones, horarios (CTA, NOT, HOR) | mobile-390 y `@ui` |
| `booking`, `navigation`, `password-reset`, `provider-flow` | Guards por ruta real (`returnUrl`), navegacion y recuperacion de contrasena; reescritos con aserciones estrictas | mobile-390 |
| `access-auth-modal`, `auth`, `qa-coverage` | Specs previos de UI | mobile-390 |

Matriz de casos, estados y defectos: [QA_COVERAGE_MATRIX.md](QA_COVERAGE_MATRIX.md). Informe de la ultima ejecucion: [REPORT.md](REPORT.md).

## Requisitos

- Node/npm del proyecto y `npx playwright install` (se usa Google Chrome instalado en macOS por defecto).
- PostgreSQL 16 y Redis (Homebrew). Rutas configurables en `e2e/infra/env.sh`.
- Python 3 con el venv del backend aislado en `/tmp/bapp-e2e/venv` (lo crea/usa `up.sh`; requiere `SQLAlchemy>=2.0.40,<2.1` y `greenlet`).
- Repositorio `backend-bapp` como hermano de este (`../backend-bapp`).
- Frontend en `http://localhost:4200` (Playwright lo arranca con `ng serve` si no esta corriendo).

## Aislamiento

- `environment.ts` apunta a produccion: `e2e/support/test.ts` redirige al backend local toda peticion a `backend-bapp.onrender.com`, simula `bappsearch.com` y aborta el resto de `onrender`. No se edita `src/`.
- El backend corre con `ENVIRONMENT=development`, `USE_POSTGIS=false` y todas las claves externas vacias. `globalSetup` aborta si el backend reporta otro entorno o la URL no es local.
- Las llamadas a ambientes publicos de terceros (Transbank integracion, Apple) estan desactivadas por defecto y solo se habilitan con `E2E_ALLOW_EXTERNAL_SANDBOX=1`.
- No hay credenciales sandbox de pagos: los pagos se validan por contrato o simulacion (ver estados "Bloqueada" en la matriz).

## Uso

```bash
npm run e2e:infra:up        # Postgres + Redis + esquema + backend + seed (reinicia el estado)
npm run e2e:api             # capa API (mobile-390)
npm run e2e:ui              # casos @ui en los tres viewports
npm run e2e:full            # reseed + toda la suite
npm run e2e:infra:down      # detiene todo (down.sh --purge borra los datos)

# una sola especificacion, sin reiniciar infraestructura
E2E_SKIP_INFRA=1 npx playwright test e2e/api-payments.spec.ts --project=mobile-390 --reporter=line

# SEC-006/SEC-007 (instancia production auxiliar en :8766)
bash e2e/infra/aux_backend.sh start && E2E_SKIP_INFRA=1 npx playwright test e2e/api-security-prod.spec.ts --project=mobile-390; bash e2e/infra/aux_backend.sh stop
```

Notas:

- Los specs mutan el estado (contadores, transacciones): **reseembre (`npm run e2e:infra:up`) antes de repetir una corrida**. `client_delete` se consume en CTA-008 (la cuenta se elimina) y `client_other` tiene 2 notificaciones sembradas que NOT-002 marca como leidas.
- **No lance dos corridas de Playwright ni un reseed mientras otra corrida esta activa** (provoca `ECONNREFUSED` y fallos en cascada). Ejecute `pkill -f "playwright test"` antes de reseembrar.
- El login tiene rate limit; si se lanzan corridas seguidas `globalSetup` espera hasta 3 minutos a que se libere.
- Las cuentas sembradas (`e2e.<clave>@bapp-e2e.dev`, contrasena `E2e-Passw0rd!`) estan definidas en `infra/seed.py` y `support/accounts.ts`.
- Defectos conocidos se codifican con `test.fail(true, 'D-xx: ...')`: la prueba pasa mientras el defecto exista y **falla cuando se corrija** (entonces hay que retirar la anotacion).

## Variables

Ver [../.env.e2e.example](../.env.e2e.example).

## Limitaciones

No cubre: OAuth real, biometria AWS, push, SQLite nativo, Sign in with Apple, IAP, camara ni deep links `bapp://` en dispositivo (requieren emulador o dispositivo), ni pagos en sandbox real. No se declara porcentaje de cobertura total.
