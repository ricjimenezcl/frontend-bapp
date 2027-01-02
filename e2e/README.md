# Suite E2E de Bappsearch (Playwright)

Suite de QA por rol, plan y pago, prevista para ejecutarse contra un backend local desechable. **El aislamiento integral de red y procesos aún no está acreditado:** revise las precauciones siguientes antes de levantar la infraestructura o ejecutar pruebas.

**Pausa preventiva:** `infra/up.sh`, `infra/down.sh` y el arranque auxiliar abortan sin operar mientras no haya verificación fiable de recursos y red. La suite principal tampoco admite `E2E_SKIP_INFRA=1`. En particular, `down.sh --purge` no realiza limpieza ni detiene servicios preexistentes. No eludir estas barreras; los scripts Python y utilidades SQL ejecutados directamente no están protegidos por ellas y no deben ejecutarse hasta completar el aislamiento.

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

- En las pruebas que usan `e2e/support/test.ts`, las solicitudes HTTP del contexto se limitan a los orígenes configurados de frontend y API local; la URL conocida del backend se redirige al backend local y `bappsearch.com` se simula. Se bloquean service workers en la configuración base. **Esta regla no es una barrera de red del sistema:** no cubre `APIRequestContext`, WebSockets, procesos backend ni specs que no usan el fixture. Una ruta registrada después, especialmente `page.route()`, puede tener prioridad y omitirla. No asumir aislamiento integral ni ejecutar aún la suite principal.
- `env.sh` establece `ENVIRONMENT=development`, una URL PostgreSQL local y valores vacíos para varias integraciones conocidas; no se ha probado que esta lista cubra todas las variables ni que el backend no lea otros valores desde su `.env`. `globalSetup` valida antes de invocar `up.sh` o consultar health que la API use `http://127.0.0.1`, el puerto E2E configurado y la ruta `/api/v1`; después comprueba que health reporte desarrollo. Esto no verifica la propiedad de los servicios locales ni sustituye un bloqueo de red saliente para backend y navegador. Los scripts ejecutados directamente y los specs que omitan este setup no quedan protegidos por esa validación.
- Los cuerpos anteriores de `up.sh` y `down.sh` reutilizan servicios y ejecutan `FLUSHALL` o detienen Redis; actualmente quedan detrás de la pausa. Antes de restablecerlos, verificar de forma fiable la propiedad y exclusividad de procesos, directorios y datos. Un puerto local por sí solo no demuestra que un servicio sea desechable.
- `aux_backend.sh stop` no termina procesos: si encuentra un archivo PID aborta sin enviar señales ni borrarlo. No identifica ni detiene procesos existentes; se requiere un método de recuperación seguro.
- Si existen cuentas sintéticas de ejecuciones anteriores, `infra/seed.py` también puede ejecutar `TRUNCATE ... RESTART IDENTITY CASCADE` sobre tablas enteras de reservas, chat, notificaciones y otros datos. No limita esa operación a las cuentas sintéticas. La comprobación de desarrollo y dirección local del script no demuestra que la base sea desechable.
- El backend de prueba requiere una configuración aislada de secretos y una restricción de salida a Internet o una intercepción exhaustiva verificable. Confirmar también el aislamiento de la instancia auxiliar antes de utilizarla. No se debe ejecutar la suite integral hasta verificar estas condiciones.
- Las pruebas marcadas de integración externa están desactivadas por defecto. El opt-in `E2E_ALLOW_EXTERNAL_SANDBOX=1` también habilita pruebas que consultan servicios de Apple: **no es exclusivo de Transbank**. No activarlo hasta acreditar el aislamiento de infraestructura y autorizar explícitamente cada destino.
- Transbank publica [tarjetas y credenciales de integración](https://www.transbankdevelopers.cl/documentacion/como_empezar#tarjetas-de-prueba); su existencia no implica que esta suite las tenga configuradas ni que Webpay realice un pago completo en la prueba actual. Por ahora los pagos se han validado mediante contratos o simulación, no con el sandbox de extremo a extremo.

## Uso

La suite principal y los scripts de infraestructura permanecen pausados; no se deben ejecutar ni intentar eludir la pausa. Las pruebas aisladas de las barreras usan únicamente procesos y servidores locales sintéticos. No inician el backend, Redis o PostgreSQL, ni prueban las pasarelas.

Notas:

- Los specs mutan el estado (contadores, transacciones y cuentas); no se ha verificado todavía que la resiembra o limpieza sea segura. No ejecutar pruebas destructivas sobre infraestructura compartida.
- No lance corridas concurrentes ni termine procesos por nombre o puerto: podrían pertenecer a otra sesión o aplicación. Hace falta un mecanismo de propiedad y limpieza verificado.
- El login tiene rate limit; si se lanzan corridas seguidas `globalSetup` espera hasta 3 minutos a que se libere.
- Las cuentas sembradas (`e2e.<clave>@bapp-e2e.dev`, contrasena `E2e-Passw0rd!`) estan definidas en `infra/seed.py` y `support/accounts.ts`.
- Defectos conocidos se codifican con `test.fail(true, 'D-xx: ...')`: la prueba pasa mientras el defecto exista y **falla cuando se corrija** (entonces hay que retirar la anotacion).

## Variables

Ver [../.env.e2e.example](../.env.e2e.example).

## Limitaciones

No cubre: OAuth real, biometria AWS, push, SQLite nativo, Sign in with Apple, IAP, camara ni deep links `bapp://` en dispositivo (requieren emulador o dispositivo), ni pagos en sandbox real. No se declara porcentaje de cobertura total.
