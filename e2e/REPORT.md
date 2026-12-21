# Informe de ejecucion QA - Bappsearch

Fecha: 2026-12-21. Alcance: roles, planes, limites, contacto enmascarado y pagos, sobre un backend local aislado. Casos y estados: [QA_COVERAGE_MATRIX.md](QA_COVERAGE_MATRIX.md). Uso de la suite: [README.md](README.md).

## 1. Resultado de la corrida final

Corrida completa con reseed previo (`bash e2e/infra/up.sh`), 17 cuentas sinteticas, 4,3 minutos.

| Resultado | Pruebas | Detalle |
|---|---|---|
| Verde (comportamiento correcto verificado) | 158 | mobile-390: 136; mobile-360: 11; desktop-control: 11 |
| Defecto confirmado (`test.fail`, pasa mientras el defecto exista) | 26 | 18 en mobile-390, 4 en mobile-360, 4 en desktop-control (ver seccion 2) |
| Omitidas | 13 | 2 requieren `E2E_ALLOW_EXTERNAL_SANDBOX=1` (llaman a Transbank/Apple); 11 son del spec antiguo `qa-coverage.spec.ts` (sin credenciales `E2E_CLIENT_*`/`E2E_PROVIDER_*`, o bloqueos declarados) |
| Fallos inesperados | 0 | |
| Intermitentes | 0 | |

Nota sobre el desglose: se ejecutaron 184 pruebas con resultado esperado (154 en mobile-390, 15 en mobile-360 y 15 en desktop-control), de las que 158 verifican comportamiento correcto y 26 confirman un defecto. Las pruebas `@ui` de los viewports adicionales son una muestra (home, perfil, detalle, axe, plan reflejado), no el conjunto completo de la UI.

Primera corrida completa: 11 fallos, todos defectos de las pruebas y no de la app. Se corrigieron y se repitio la corrida completa con reseed:

- 7 pruebas antiguas (`auth`, `navigation`, `password-reset`) usaban el selector `ion-app, app-root`, que resuelve a dos elementos (modo estricto de Playwright), y una esperaba una URL sin `/welcome`, ruta valida de un invitado.
- 4 fallos en `ui-roles` (uno por viewport y la comprobacion C-005/M-007) por interferencia entre specs: la prueba de idempotencia de PAY-010 convertia en premium a `client_expired`. Ahora usa la cuenta dedicada `client_idem`.

## 2. Defectos confirmados

Todos reproducidos con una prueba automatizada que los documenta (`test.fail`): cuando se corrijan, la prueba fallara y habra que retirar la anotacion. Severidad estimada por impacto potencial; no se verifico si afectan al despliegue de Render, salvo donde se indica.

| ID | Sev. | Defecto | Evidencia |
|---|---|---|---|
| D-10 | Critica | `PUT /providers/{provider_id}/services/{service_id}` no exige autenticacion ni propiedad: un anonimo o un tercero modifica servicios ajenos | `api-provider-plans.spec.ts` (P-010) |
| D-01 | Alta | `GET /clients/{user_id}` devuelve email y telefono de cualquier cliente a cualquier usuario autenticado | `api-auth-roles.spec.ts` (SEC-004) |
| D-13 | Alta | El JWT viaja como query string en la URL de pago `https://bappsearch.com/app-payment` (queda en historial, logs y cabeceras Referer) | `ui-roles.spec.ts` (D-13) |
| D-15 | Alta (accesibilidad) | Botones solo icono sin nombre accesible (axe `button-name`, critico) en home cliente, perfil, detalle de proveedor y home proveedor; igual en los 3 viewports | `ui-roles.spec.ts` (A11Y-002) |
| D-09 | Media | `POST /providers/services` sin `fono` responde 500 con texto SQL en `detail` | `api-provider-plans.spec.ts` (P-001) |
| D-16 | Media | La app muestra en un toast el `detail` del backend sin filtrar; con D-09 expone SQL al usuario final | `ui-roles.spec.ts` (NET-001/D-16) |
| D-07 | Media (negocio) | El limite diario de 3 busquedas no se aplica en `/providers/nearby` ni en la busqueda por texto: es eludible. Prueba de caracterizacion (pasa), a confirmar con negocio | `api-client-limits.spec.ts` (D-07) |
| D-08 | Media | `GET /providers/text-search` responde 422: la ruta `/{provider_id}` declarada antes la captura. El frontend la usa (`core.service.ts`) | `api-client-limits.spec.ts` (D-08) |
| D-12 | Media | `GET /products/catalog` responde 500 (`ResponseValidationError`: falta `product_id` y `created_at`) | `api-payments.spec.ts` (PAY-001) |
| D-05 | Media | `GET /bookings/client/stats` responde 500 a un proveedor (`UnboundLocalError`: la variable `status` oculta el modulo) en lugar de 403 | `api-auth-roles.spec.ts` (SEC-002) |
| D-17 | Media | `/docs` y `/openapi.json` publicos con `ENVIRONMENT=production` (medido en una instancia local auxiliar, no en Render) | `api-security-prod.spec.ts` (D-17) |
| D-14 | Media | Tras volver de la pasarela, `paymentSuccess` no lo lee ninguna pagina: el usuario no recibe confirmacion ni error | `ui-roles.spec.ts` (PAY-003) |
| D-06 | Baja | `settings.DEBUG` no existe: `/test/*` responde 500 (`AttributeError`) a cualquier usuario autenticado. Falla cerrada por accidente, pero no es una regla de acceso. Ocurre tambien con `ENVIRONMENT=production` | `api-auth-roles.spec.ts`, `api-security-prod.spec.ts` (SEC-006) |
| D-02 | Baja | `POST /payments/confirm` responde 200 para cualquier `payment_intent_id` y no valida pertenencia | `api-payments.spec.ts` (D-02) |
| D-03 | Baja | `POST /payments/webhook` acepta cualquier payload sin autenticacion ni firma (hoy es un stub sin efecto) | `api-payments.spec.ts` (D-03) |

Sin prueba de ejecucion (hallazgos por lectura de codigo):

- D-11: el modelo de `webhook_events` no define UNIQUE(provider, event_id). Mi esquema E2E lo agrega, por lo que la idempotencia (PAY-010/PAY-007) solo esta demostrada con ese indice. Hay que comprobar si la base de produccion lo tiene.
- El backend decide el premium por `users.has_premium`/`premium_expires_at`; el frontend lo deriva de `/transactions/me`. Tambien el cupo de servicios del proveedor se calcula distinto (frontend: servicios `is_available` y transacciones; backend: `free_services_used` y slots). Pueden divergir.
- La tarjeta "Cuenta Gratuita" lista beneficios premium (copy ambiguo).
- El router `/admin` general no esta montado (esta bien para la superficie, pero no hay UI de ADMIN).

## 3. Lo que se verifico correcto

- Login y rol: credenciales invalidas, rol equivocado, email sin verificar, token manipulado, logout con lista negra (AUTH-001, AUTH-003).
- Separacion de roles: cliente no opera como proveedor y viceversa; un cliente no lee reservas ni transacciones de otro; rutas de administracion solo para ADMIN (SEC-001 a SEC-005).
- Limite diario de cliente gratuito (3 busquedas), premium sin limite, premium vencido vuelve al plan gratuito, invitado y proveedor fuera del limite (C-002, C-003, C-005, C-006, G-009, G-010).
- Contacto enmascarado: invitado y cliente gratuito/vencido no ven telefono, correo, direccion ni RUN; premium, propio proveedor y ADMIN si; la cache de proximidad no filtra datos reales (M-001 a M-007).
- Proveedor: sin RUN/telefono o sin identidad aprobada no crea servicios; 2 servicios gratis, el 3.o exige plan (402); eliminar no devuelve cupo; slots de pago y vencidos (P-001 a P-007, P-010 en lo no cubierto por D-10).
- Pagos por contrato/simulacion: webhook RevenueCat (secreto, compra cliente, plan proveedor, idempotencia, eventos ignorados), cron con secreto, montos validados contra catalogo, Mercado Pago sin configurar, `/premium/activate` solo en desarrollo y 403 en `production` (SEC-007), UI de pasarela con producto/rol/usuario correctos (PAY-001 a PAY-016, con las excepciones de la seccion 2).
- UI: sesion persistente, plan reflejado en home y compras, estados vacios, error 500 con retroalimentacion visible, modo sin conexion (C-001, PAY-015, NET-001 a NET-003, NAT-002).

## 4. Estado de la matriz

84 casos. El estado es de implementacion, no de resultado: 57 implementados (50 nuevos y 7 de specs previos), 3 parciales, 5 bloqueados y 19 pendientes. No se reporta porcentaje de cobertura: los 19 pendientes (C-004, C-007 a C-013, P-008, P-009, P-011 a P-013, G-003 a G-005, AUTH-004, PAY-006, NAT-001) no se ejecutaron.

Bloqueados por entorno: AUTH-005 (OAuth real), P-014 (biometria AWS y camara), PAY-017 (Transbank real), PAY-018 (RevenueCat/tiendas), NAT-004 (push, SQLite nativo, Apple, IAP). Parciales: NAT-003 (deep link `bapp://` solo en dispositivo), PAY-003 y PAY-005 (sin sandbox).

## 5. Limites del entorno y divulgacion

- Backend local con PostgreSQL 16 y Redis aislados, `ENVIRONMENT=development`, `USE_POSTGIS=false` y claves externas vacias. No se probo Render ni la base de produccion; los resultados describen el codigo, no el despliegue.
- No hay credenciales sandbox de pagos: los pagos se validaron por contrato o simulacion. Un pago real de extremo a extremo (Transbank, Play, App Store) sigue sin cubrirse.
- Una sonda previa llego una vez al host de integracion publico de Transbank. Las pruebas que lo hacen quedan omitidas por defecto y solo se activan con `E2E_ALLOW_EXTERNAL_SANDBOX=1`.
- La app carga el SDK de Google (GSI, `accounts.google.com`) en el navegador; no se bloquea.
- Navegador: Chrome de escritorio con emulacion de viewport (390, 360, 1280). No sustituye dispositivos ni WebView de Capacitor.
- Los specs mutan estado: hay que reseedear antes de cada corrida completa.
- Datos y cuentas son sinteticos (`e2e.<clave>@bapp-e2e.dev`); no se uso ningun dato real.

## 6. Acciones pendientes que requieren decision

1. D-10 y D-01: corregir en `backend-bapp` con prioridad; verificar primero si el despliegue de Render los tiene.
2. El cambio de enmascarado de contacto en `backend-bapp/app/api/v1/endpoints/providers.py` sigue sin commit.
3. D-15 y D-13 requieren cambios en `src/` (`aria-label` en botones solo icono; no enviar el JWT en la URL). No se toca `src/` sin confirmacion.
4. Confirmar con negocio D-07 (limite en `/nearby` y texto).
5. Verificar D-11 en la base real.

## 7. Reproducir

```bash
npm run e2e:infra:up
bash e2e/infra/aux_backend.sh start
E2E_SKIP_INFRA=1 npx playwright test
bash e2e/infra/aux_backend.sh stop
```
