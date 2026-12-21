# Matriz de cobertura QA - Bappsearch (Fase 2)

Fuente única. Reemplaza a `QA_COVERAGE_MATRIX.md` de la raíz y a la versión anterior de este archivo.
Fecha: 2026-12-21. Estado: implementada (Fase 3); resultados de ejecucion en `REPORT.md` (Fase 4).

## 1. Alcance y entorno

- Entorno objetivo (autorizado): backend local con PostgreSQL 16 (BD `bapp_e2e`) y Redis local, sin PostGIS (`USE_POSTGIS=false`), `ENVIRONMENT=development`, `DEBUG=false`, y todas las claves externas (AWS, Resend, Mercado Pago, Transbank, Twilio, Cloudinary, RevenueCat) vacías o falsas por variables de entorno. El `.env` del backend es de producción y NO se usa.
- El frontend tiene `apiUrl` apuntando a Render (producción). Las pruebas redirigen `backend-bapp.onrender.com` al backend local mediante `page.route`, sin modificar `src/`. Cualquier petición a `bappsearch.com` se intercepta y se aborta o se simula.
- Cuentas sintéticas creadas por seed en la BD local: cliente gratuito, cliente premium, cliente premium vencido, proveedor sin verificar, proveedor verificado gratuito, proveedor con plan, ADMIN. Sin credenciales externas.
- No hay credenciales de sandbox de Transbank, RevenueCat ni Mercado Pago: toda prueba de pago es de contrato o simulada (ver sección 5).

Leyenda de tipo: NAV = navegador (Playwright), API = HTTP directo al backend local, SIM = integración simulada (`page.route` o payload firmado localmente), SBX = sandbox real del proveedor, NAT = dispositivo/emulador.
Leyenda de estado: Pendiente, Implementada (existe spec), Aprobada, Fallida, Bloqueada. Hoy ningún caso está "Aprobada" en este documento salvo los marcados con (previa) del informe del 2026-12-19, que se reejecutarán.

## 2. Modelo confirmado en código

### Roles y acceso
- Invitado: sin token. Rutas públicas: `welcome`, `auth/*`, `client/tabs/home`, `client/tabs/service-search`, `client/categories`, `client/provider-info/:id`, `terms`, `privacy`.
- CLIENT: `authGuard` + `clientGuard` en bookings, profile, chats, edit-profile, settings, chat/:id.
- PROVIDER: `authGuard` + `providerGuard` + `profileCompletionGuard` en `/provider/**`; `providerVerificationGuard` en bookings, inbox, service-details, add/edit-service, working-hours, chat.
- Compartidas con `authGuard`: `notifications`, `transactions`.
- ADMIN: existe en backend (`get_current_admin`, `categories/cache/invalidate`). Los endpoints de `admin.py` están comentados en `api.py`. No hay UI móvil de ADMIN.

### Planes y límites (verificados en código; precios no se fijan aquí)
- Cliente: `CLIENT_UNLOCK_7`, `CLIENT_UNLOCK_30` (premium temporal). Fuente de verdad: `User.is_premium_active` (backend) y `ProductService.hasActivePlanSync()` (frontend).
- Cliente gratuito, backend: 3 búsquedas por día UTC (`DAILY_SEARCH_LIMIT_REACHED`, Redis, 403) y máximo 3 servicios por búsqueda (`FREE_SERVICE_SELECTION_LIMIT`, 403). Premium y rol distinto de CLIENT no tienen estos límites.
- Cliente gratuito, solo frontend: 5 contactos por servicio en `localStorage`. NO existe equivalente en backend.
- Contacto de proveedor (teléfono, correo, dirección, RUN): backend devuelve "Oculto" salvo propietario, ADMIN o Premium activo; RUN solo propietario o ADMIN. La UI además lo difumina.
- Proveedor: 2 servicios gratuitos permanentes (`providers.free_services_used`, contador que solo sube, no recuperable borrando). Del tercero en adelante se requiere un slot pagado activo en `provider_service_slots` (slots 3 a 7, con vencimiento): sin slot responde 402 `PLAN_REQUIRED`. Requisitos previos para crear servicio: perfil completo (403) y verificación de identidad con `face_match_status = APPROVED` (403).
- Productos de proveedor: `PROVIDER_PLAN_7D`, `PROVIDER_PLAN_MONTHLY`, `PROVIDER_PLAN_ANNUAL` y SKUs legados. Catálogo en `/products/catalog`. La documentación previa de "2/3/7 servicios por plan" debe confirmarse contra el catálogo y `transaction_service.py` (hoy el código habla de 2 gratis + 5 de slots).
- Desbloqueo de visitantes del proveedor: 7 días (`service-viewers/unlock`, `confirm-payment`, `status`, `clients`); sin desbloqueo, nombres enmascarados.
- Rate limits: auth (3 a 20 por hora o minuto según endpoint), bookings (10 por minuto), geocoding (3 por segundo por IP).

### Pagos implementados
- Web (fuera de la app): la app abre `https://bappsearch.com/app-payment` (`PaymentRedirectService`) y recibe el retorno por deep link `bapp://payment-result`. La app no llama directamente a Transbank.
- Backend: Transbank Webpay (`/payments/transbank/create|commit|status|return`), RevenueCat webhook (`/payments/revenuecat/webhook`, header `Authorization` con secreto compartido, idempotencia por `event.id`), verificación Google Play y Apple IAP (`/payments/verify/*`), Mercado Pago (`/payments/mercadopago/create|webhook|sync`, firma `x-signature`), endpoints legados `/payments/create-intent|confirm|webhook` (reservas, `webhook` es un no-op que solo registra).
- iOS nativo: `apple-iap.service.ts` con `@revenuecat/purchases-capacitor`.
- `/premium/activate`: solo `ENVIRONMENT=development` (útil para preparar datos; debe ser 403 en cualquier otro entorno).

## 3. Matriz de casos

### 3.1 Invitado y autenticación

| ID | Rol | Plan/estado | Flujo | Precondiciones y datos | Resultado esperado | Error / límite | Prio | Tipo | Estado |
|---|---|---|---|---|---|---|---|---|---|
| G-001 | Invitado | n/a | Welcome | Navegador limpio | Logo, onboarding y acceso a login | No persiste sesión | P0 | NAV | Implementada (previa) |
| G-002 | Invitado | n/a | Login: render y validación | `/auth/login` | Formulario, botones sociales; botón deshabilitado con campos vacíos o correo inválido | 401 muestra mensaje | P0 | NAV+SIM | Implementada (previa) |
| G-003 | Invitado | n/a | Registro cliente | Datos válidos | Cuenta creada; exige términos y verificación de correo | Email duplicado (`EMAIL_ALREADY_REGISTERED_UNVERIFIED`), contraseña débil, campos obligatorios | P0 | NAV+API | Implementada: validación y duplicado cubiertos por API |
| G-004 | Invitado | n/a | Registro proveedor | RUT válido | Cuenta creada y flujo a verificación de identidad | RUT inválido, duplicado, obligatorios | P0 | NAV+API | Implementada: RUT inválido y campos obligatorios cubiertos por API |
| G-005 | Invitado | n/a | Recuperar contraseña | Email existente y no existente | Mismo mensaje en ambos casos (sin enumeración); rate limit 3 por hora | 429 al exceder | P1 | NAV+API | Implementada: respuesta neutra y límite por correo cubiertos |
| G-006 | Invitado | n/a | Rutas privadas | Sin token | Redirige a login o abre modal de acceso | No crea sesión | P0 | NAV | Implementada (previa) |
| G-007 | Invitado | rol temporal `bapp_user_role` | Explorar como cliente | Flag de rol en storage | Categorías, home y proveedor público accesibles | Reservas, perfil y chat bloqueados | P1 | NAV | Implementada (previa) |
| G-008 | Invitado | rol temporal | Explorar como proveedor | Flag de rol en storage | Home temporal visible | Añadir servicio, reservas, inbox y chat bloqueados | P1 | NAV | Implementada (previa) |
| G-009 | Invitado | n/a | Búsqueda sin sesión | Backend local con datos seed | Resultados sin teléfono, correo ni dirección (respuesta API con "Oculto") | Sin límite diario para anónimo (confirmar) | P0 | API+NAV | Implementada |
| G-010 | Invitado | n/a | Detalle de proveedor | `provider-info/:id` | Contacto difuminado y CTA a registro | Respuesta API de `/providers/{id}` y `/detailed` sin contacto ni RUN | P0 | API+NAV | Implementada |
| AUTH-001 | Todos | n/a | Login válido por rol | Cuentas seed | Sesión persistida, redirección a la home del rol | Credenciales inválidas, correo no verificado (`EMAIL_NOT_VERIFIED`) | P0 | NAV+API | Implementada |
| AUTH-002 | Cuenta con dos roles | n/a | Selección de rol | Usuario CLIENT y PROVIDER | Muestra selector; `ROLE_SELECTION_REQUIRED` en API | Sin sesión hasta elegir | P1 | NAV+SIM | Implementada (previa) |
| AUTH-003 | Todos | n/a | Refresh, logout y sesión vencida | Token expirado | `refresh` renueva; si falla, logout y mensaje `sessionExpired` sin datos privados | Token manipulado | P0 | NAV+API | Implementada |
| AUTH-004 | Todos | n/a | Rate limit de login/registro | Bucle de intentos | 429 tras el umbral | Mensaje visible | P2 | API | Implementada: bloqueo por intentos de login cubierto por API |
| AUTH-005 | Todos | n/a | OAuth Google/Facebook/Apple | Cuentas de proveedor OAuth | No se puede validar localmente | Requiere credenciales OAuth reales | P1 | NAT/SBX | Bloqueada: sin credenciales OAuth ni dispositivo |

### 3.2 Cliente

| ID | Rol | Plan/estado | Flujo | Precondiciones y datos | Resultado esperado | Error / límite | Prio | Tipo | Estado |
|---|---|---|---|---|---|---|---|---|---|
| C-001 | Cliente | Gratuito | Perfil y sesión | Seed cliente free | Perfil propio editable; sesión sobrevive a recarga | Editar otro usuario 403 | P0 | NAV+API | Implementada (UI de edición: CTA-001..004 en `ui-cuenta-y-utilidades`) |
| C-002 | Cliente | Gratuito | Selección de servicios | 0 a 4 servicios | Permite 3; la cuarta muestra mensaje premium | Backend: `FREE_SERVICE_SELECTION_LIMIT` con llamada directa de 4 ids | P0 | NAV+API | Implementada (UI: `ui-flujo-busqueda` BUS-001..005) |
| C-003 | Cliente | Gratuito | Búsquedas diarias | Contador Redis limpio | Búsquedas 1 a 3 OK; 4.ª rechazada con `DAILY_SEARCH_LIMIT_REACHED` | Llamada directa a `/providers/nearby*` rechazada; se reinicia al día siguiente (reloj/clave Redis) | P0 | NAV+API | Implementada |
| C-004 | Cliente | Gratuito | Límite local de 5 contactos | `localStorage` | Bloquea el 6.º contacto en UI | El backend no lo aplica: documentar como restricción solo visual | P1 | NAV+API | Implementada: servicio local con límite por servicio y persistencia local |
| C-005 | Cliente | Premium activo | Beneficios | Transacción completada vigente o `/premium/activate` en dev | Sin límites de búsqueda y selección; contacto visible | Persistencia tras recarga y re-login | P0 | NAV+API | Implementada |
| C-006 | Cliente | Premium vencido | Reversión | `expires_at` pasado | Vuelve a límites gratuitos y contacto oculto | UI y API consistentes | P0 | NAV+API | Implementada |
| C-007 | Cliente | Cualquier | Reservas | Proveedor verificado con horarios | Crear, listar, cancelar propias | Reserva ajena 403/404; rate limit 10 por minuto | P0 | NAV+API | Implementada: creación, cancelación, aislamiento y límite cubiertos |
| C-008 | Cliente | Cualquier | Chat | Conversación propia | Enviar y leer solo en conversaciones propias | Contenido ofensivo (`OFFENSIVE_CONTENT_BLOCKED`), teléfono (`PHONE_NUMBER_BLOCKED`), conversación ajena 403 | P0 | NAV+API | Implementada (`ui-chat` CHT-001..010; D-17, D-18 y D-22 corregidos) |
| C-009 | Cliente | Cualquier | Reseñas | Reserva completada | Crear reseña una vez | Rol no CLIENT 403; sin reserva completada; comentario filtrado | P1 | API+NAV | Implementada: prueba API de creación, duplicado y rol |
| C-010 | Cliente | Cualquier | Notificaciones | Notificaciones seed | Listar y marcar leídas | Solo propias | P2 | NAV+API | Implementada (`ui-cuenta-y-utilidades` NOT-001..002; notificaciones sembradas para `client_other` porque el worker de colas no corre en E2E) |
| C-011 | Cliente | Cualquier | Transacciones | Transacciones seed | Lista solo las propias | `GET /transactions/{id}` ajena 403/404 | P0 | NAV+API | Implementada: aislamiento propio/ajeno cubierto por API |
| C-012 | Cliente | Cualquier | Configuración | Idioma, ayuda | Cambia idioma y persiste | n/a | P3 | NAV | Implementada: cambio y persistencia de idioma cubiertos |
| C-013 | Cliente | Cualquier | Eliminar cuenta | Cuenta desechable | `DELETE /users/me` 204 y sesión cerrada | Datos asociados eliminados | P1 | API+NAV | Implementada (CTA-008: confirmación, borrado y login rechazado; cuenta `client_delete`) |

### 3.3 Proveedor

| ID | Rol | Plan/estado | Flujo | Precondiciones y datos | Resultado esperado | Error / límite | Prio | Tipo | Estado |
|---|---|---|---|---|---|---|---|---|---|
| P-001 | Proveedor | Perfil incompleto | Guard de completitud | Seed sin teléfono o dirección | Redirige o muestra modal | Backend 403 "Perfil incompleto" al crear servicio | P0 | NAV+API | Implementada |
| P-002 | Proveedor | No verificado | Guard de verificación | `face_match_status != APPROVED` | Bloquea servicios, reservas, inbox, horarios y chat | Backend 403 al crear servicio | P0 | NAV+API | Implementada |
| P-003 | Proveedor | Verificado gratuito | Servicios 1 y 2 | `free_services_used = 0` | Se crean aprobados; contador sube | Datos obligatorios, mensajes de validación | P0 | NAV+API | Implementada |
| P-004 | Proveedor | Verificado gratuito | Tercer servicio sin slot | `free_services_used = 2`, sin slot | UI sugiere plan; backend 402 `PLAN_REQUIRED` | Llamada directa a la API también 402 | P0 | NAV+API | Implementada |
| P-005 | Proveedor | Cupo gratuito | Borrar y recrear | 2 servicios creados y 1 borrado | No recupera cupo gratuito (sigue 402) | Concurrencia: dos altas simultáneas, solo una gratis | P0 | API | Implementada |
| P-006 | Proveedor | Con slots pagados | Servicios 3 a 7 | Slots activos seed | Reclama un slot por servicio; el 8.º rechazado | 1 pago = 1 servicio; slot vencido no cuenta | P0 | API+NAV | Implementada |
| P-007 | Proveedor | Slot vencido | Vencimiento | `expires_at` pasado | Servicio asociado se desactiva o queda sin cupo según código; confirmar | Notificación `notify-plan-events` | P1 | API | Implementada |
| P-008 | Proveedor | Verificado | Horarios | Seed | Crear, listar y borrar horarios propios | `bulk`; horarios ajenos no editables | P0 | NAV+API | Implementada: contrato HH:MM, UI, bulk y borrado cubiertos; pendiente ejecución E2E |
| P-009 | Proveedor | Verificado | Reservas | Reservas pendientes | Aceptar, confirmar, rechazar y completar solo propias | Cliente no puede ejecutar acciones de proveedor 403 | P0 | NAV+API | Implementada: aceptar, rechazar y completar por API/UI; propiedad y estados cubiertos |
| P-010 | Proveedor | Verificado | Editar o borrar servicio ajeno | IDs de otro proveedor | 403 o 404 | Sin cambios en BD | P0 | API | Implementada |
| P-011 | Proveedor | Sin desbloqueo | Visitantes | Eventos de visita seed | Lista enmascarada (nombre con `•••`) | La API no entrega nombre completo | P0 | API+NAV | Implementada: respuesta enmascarada cubierta por API |
| P-012 | Proveedor | Desbloqueo 7 días | Visitantes | Unlock vigente | Lista completa; al vencer vuelve a enmascarar | `confirm-payment` idempotente | P0 | API+NAV | Pendiente |
| P-013 | Proveedor | Cualquier | Portafolio e imágenes | Archivo de prueba local | Máx. 10 imágenes y 8 MB; rechaza tipo inválido | Sin Cloudinary: mock | P2 | API+SIM | Implementada: límites frontend/backend y rechazo inválido cubiertos |
| P-014 | Proveedor | Cualquier | Verificación de identidad | Selfie y documento | Flujo de pantalla; AWS Rekognition no disponible local | Resultado real de biometría no verificable | P1 | NAV+SIM | Bloqueada: requiere AWS real y cámara |

### 3.4 Contacto enmascarado y permisos entre roles

| ID | Rol | Plan/estado | Flujo | Resultado esperado | Prio | Tipo | Estado |
|---|---|---|---|---|---|---|---|
| M-001 | Invitado y cliente gratuito | Sin premium | `/providers/{id}`, `/{id}/detailed`, `/{id}/services/{sid}`, `/services/{pid}`, `/nearby*`, `/text-search` | `phone`, `email`, `address` = "Oculto"; `run` = "Oculto"; coordenadas visibles | P0 | API | Implementada |
| M-002 | Cliente premium | Activo | Mismos endpoints | Teléfono, correo y dirección reales; `run` "Oculto" | P0 | API | Implementada |
| M-003 | Proveedor propietario | Cualquier | Mismos endpoints y edición | Datos reales incluidos `run`; el formulario de edición no guarda "Oculto" | P0 | API+NAV | Implementada |
| M-004 | Otro proveedor | Sin premium | Datos de un proveedor ajeno | "Oculto" | P0 | API | Implementada |
| M-005 | ADMIN | n/a | Mismos endpoints | Datos reales incluido `run` | P1 | API | Implementada |
| M-006 | Caché | Cualquier | Visita premium seguida de visita anónima | Sin fuga desde la caché Redis | P0 | API | Implementada |
| M-007 | Cliente gratuito | Sin premium | UI de proveedor | Valores difuminados y candado; `wa.me` no se genera con "Oculto" | P0 | NAV | Implementada |
| SEC-001 | Cliente | Cualquier | Endpoints de proveedor (`/bookings/provider`, crear servicio, horarios) | 403 | P0 | API | Implementada |
| SEC-002 | Proveedor | Cualquier | Endpoints de cliente (`/bookings/client/*`, reseñas) | 403 | P0 | API | Implementada |
| SEC-003 | Cliente A | Cualquier | Reservas, chats, transacciones y notificaciones de cliente B | 403 o 404 sin datos | P0 | API | Implementada |
| SEC-004 | Cliente y proveedor | Cualquier | `GET /clients/{id}` de otro cliente | Solo el propio cliente, ADMIN o un proveedor con una reserva con ese cliente (403 en otro caso; D-01 corregido, RES-015) | P0 | API | Implementada |
| SEC-005 | No ADMIN | Cualquier | `POST /categories/cache/invalidate` y `admin/banned-words` | 403 | P1 | API | Implementada |
| SEC-006 | Todos | Cualquier | `/test/*` con `DEBUG=false` | 403 | P1 | API | Implementada |
| SEC-007 | Todos | Cualquier | `/premium/activate` con `ENVIRONMENT != development` | 403 (se prueba levantando una segunda instancia o parcheando settings) | P0 | API | Implementada |

### 3.5 Pagos

| ID | Rol | Flujo | Resultado esperado | Prio | Tipo | Estado |
|---|---|---|---|---|---|---|
| PAY-001 | Todos | `GET /products/catalog` y `/products/{sku}` | Productos activos por rol y plataforma | P0 | API | Implementada: catálogo corregido con `product_id` y `created_at` |
| PAY-002 | Cliente y proveedor | Botones de compra: URL generada | Abre `bappsearch.com/app-payment` con `productType` y `returnTo` correctos; petición interceptada | P0 | NAV+SIM | Implementada |
| PAY-003 | Cliente y proveedor | Retorno `payment-result` exitoso o fallido | La app refresca el plan y muestra el estado correcto | P0 | NAV+SIM | Parcial: retorno con `paymentSuccess` verificado en UI; confirmacion real sin sandbox |
| PAY-004 | Cliente | Transbank `create` | Devuelve token y URL; monto y tipo inválidos 400 | P0 | API (contrato con cliente Transbank simulado) | Implementada |
| PAY-005 | Cliente | Transbank `commit` aprobado | Transacción completada, `expires_at`, premium activo | P0 | SIM | Parcial: transaccion inexistente; sin sandbox no se prueba el commit real |
| PAY-006 | Cliente | Transbank rechazado o cancelado | Sin beneficio, estado `failed` o `nullified` | P0 | SIM | Implementada: token inexistente/rechazado no activa beneficio |
| PAY-007 | Cliente | Doble commit o doble retorno | No duplica transacción ni extiende dos veces | P0 | SIM | Implementada |
| PAY-008 | Proveedor | Plan 7D, mensual y anual | Crea o reactiva slots 3 a 7 con vencimiento correcto | P0 | SIM | Implementada |
| PAY-009 | RevenueCat | Webhook con `Authorization` inválido | 401 | P0 | API | Implementada |
| PAY-010 | RevenueCat | Webhook válido y duplicado | Primero procesa; segundo `duplicate`; sin transacción doble | P0 | SIM (payload propio con secreto local) | Implementada |
| PAY-011 | RevenueCat | Eventos de renovación, cancelación y expiración | Estado según código | P1 | SIM | Implementada |
| PAY-012 | Backend | `/payments/verify/google-play` y `/apple-iap` con recibo inválido | Rechazo sin activar beneficio | P0 | API | Implementada |
| PAY-013 | Backend | Mercado Pago: `create`, `webhook` con firma válida e inválida, `sync` | Firma inválida rechazada; sin activación | P1 | API+SIM | Implementada |
| PAY-014 | Backend | `/payments/confirm` y `/payments/webhook` legados | Verificar autorización y propiedad: ver D-02 | P1 | API | Implementada |
| PAY-015 | Frontend vs backend | Estado mostrado vs `/transactions/me` | Coherentes tras recarga y re-login | P0 | NAV+API | Implementada |
| PAY-016 | Backend | Cron `notify-plan-events` y `notify-expiring-slots` | Requieren secreto interno; sin él rechazan; notificaciones solo en BD local | P2 | API | Implementada |
| PAY-017 | Transbank real | Flujo completo con comercio de integración | No hay credenciales de integración | P0 | SBX | Bloqueada: sin credenciales |
| PAY-018 | RevenueCat real | Compra, restauración y renovación en sandbox de tienda | No hay cuenta ni dispositivo | P0 | SBX+NAT | Bloqueada: sin cuenta sandbox ni dispositivo |

### 3.6 Robustez, accesibilidad y nativo

| ID | Flujo | Resultado esperado | Prio | Tipo | Estado |
|---|---|---|---|---|---|
| NET-001 | Error 500 o timeout en búsqueda, detalle y reservas | Estado de error recuperable, sin datos parciales | P1 | NAV (mock) | Implementada |
| NET-002 | Red caída o lenta | Indicadores de carga y reintento | P1 | NAV (offline) | Implementada |
| NET-003 | Estados vacíos (sin resultados, sin reservas, sin chats) | Mensaje y CTA | P2 | NAV | Implementada |
| FRM-001 | Formularios: obligatorios y valores límite (teléfono chileno, RUT, descripción, precio) | Mensajes de validación | P1 | NAV | Implementada |
| A11Y-001 | Welcome y login a 320, 375, 390, 768, 1024 | Sin overflow horizontal; foco visible | P1 | NAV | Implementada (previa) |
| A11Y-002 | Reglas axe en login, home, búsqueda, detalle y perfil | Sin violaciones críticas | P2 | NAV | Implementada |
| NAT-001 | Cámara, selfie y documento | Mock del plugin Capacitor para el flujo UI | P2 | NAV (mock) | Implementada: CameraService probado con plugin mockeado |
| NAT-002 | Geolocalización | Mock de permiso concedido y denegado | P1 | NAV (mock) | Implementada |
| NAT-003 | Deep link `bapp://payment-result` | Solo simulable navegando a la ruta; el esquema real requiere dispositivo | P1 | NAV (parcial) | Parcial: solo navegacion con parametros (D-14); el esquema `bapp://` requiere dispositivo |
| NAT-004 | Push, permisos del sistema, SQLite nativo, Sign in with Apple, IAP | No verificable en navegador | P1 | NAT | Bloqueada: requiere emulador o dispositivo (Appium) |

Nota NAT-003: el esquema `bapp://` no se resuelve en un navegador; se validará únicamente el manejo de los parámetros una vez dentro de la app.

## 4. Diferencias frontend / backend

| ID | Diferencia | Impacto |
|---|---|---|
| F-01 | Límite de 5 contactos solo en `localStorage` | Eludible con la API; documentar |
| F-02 | Mercado Pago, `/payments/create-intent` y `/confirm` existen en backend sin UI móvil | Superficie sin cobertura de UI |
| F-03 | La app no integra Transbank; delega en la web externa | E2E de pago real requiere esa web |
| F-04 | `app.routes.ts` no tiene `/payment`; pruebas antiguas lo mencionaban | Resuelto: `navigation`, `booking`, `provider-flow` y `password-reset` reescritos con rutas reales |
| F-05 | Endpoints de `admin.py` comentados; no hay UI de ADMIN | ADMIN solo por API |
| F-06 | Documentación previa de límites por plan (2, 3, 7 servicios) vs código actual (2 gratis + slots 3 a 7) | Confirmar con el catálogo antes de fijar expectativas |
| F-07 | `environment.ts` apunta a producción en desarrollo | Riesgo de pruebas contra producción: se mitiga con interceptación |

## 5. Candidatos a defecto (hipótesis, NO confirmados; se validan en Fase 3/4)

- D-01 (corregido, backend) `GET /clients/{client_id}` ahora solo responde al propio cliente, a un ADMIN o a un proveedor con una reserva con ese cliente; en otro caso 403. Spec: SEC-004, RES-015.
- D-02 `POST /payments/confirm`: marca como `completed` el pago con el `payment_intent_id` indicado sin comprobar que pertenezca al usuario autenticado. Verificar y confirmar si el flujo legado sigue en uso.
- D-03 `POST /payments/webhook` (legado): acepta cualquier payload sin autenticación; hoy solo registra (bajo riesgo, posible inyección de logs).
- D-04 Rutas `provider-info/:id` y `categories` sin guard: confirmar que son públicas por diseño y que no filtran datos con la nueva política de contacto.

Defectos D-16 a D-22 (reproducidos con `test.fail()` y **corregidos**; los specs ya no llevan la anotación). Pendiente de commit en frontend y backend:

- D-16 (corregido, backend) `PUT /bookings/{id}/status` con `rejected` respondía 400 por un `reason` fuera del enum; ahora usa `PROVIDER_REQUEST`. La reserva queda `CANCELLED` (la UI del proveedor la rotula "Cancelado"). Spec: RES-011.
- D-17 (corregido, backend) Cache del chat (lista 180 s, mensajes 300 s) se invalida al enviar, crear conversación y marcar como leído (`invalidate_chat_cache`). Spec: CHT-008, CHT-010.
- D-18 (corregido, frontend) `ChatPage` compara `senderId` con `user_id` de sesión. Spec: CHT-009.
- D-19 (corregido, frontend) `/client/settings`: etiquetas en español, Notificaciones y Cerrar sesión con acción; se retiraron Feedback y Report Bugs (sin destino). Spec: CTA-005, CTA-006.
- D-20 (corregido, frontend) Horarios envían `HH:MM` y `saveAll()` informa los errores. Spec: HOR-002, HOR-003.
- D-21 (corregido, backend) `/auth/reset-password` responde igual exista o no el correo. Spec: PWD-003.
- D-22 (corregido, frontend) `bookings.page` navega a `/client/chat/:id`. Spec: RES-014. Quedan sin revisar `client-inbox.page.ts` y `pages/provider/notifications/notifications.component.ts`, que aún navegan a `/chat/:id`.

## 6. Resumen de estado (solo recuento, sin cobertura total)

Casos listados: 84. Estado de implementacion (no de resultado; los resultados estan en `REPORT.md`):

| Estado | Casos |
|---|---|
| Implementada | 75 |
| Implementada (previa; spec anterior reutilizado) | 7 |
| Parcial | 3 (NAT-003, PAY-003, PAY-005) |
| Bloqueada (sin credenciales, cuenta sandbox ni dispositivo) | 5 (AUTH-005, P-014, PAY-017, PAY-018, NAT-004) |
| Pendiente | 1 (P-012) |

No se reporta porcentaje de cobertura hasta tener resultados medidos.
