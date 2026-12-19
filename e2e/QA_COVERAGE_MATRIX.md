# Matriz QA — BAPP

## Entornos

- Navegador: Playwright sobre Ionic WebView emulada (Android/iOS).
- API QA/local: `QA_API_URL`; por defecto `http://127.0.0.1:8000/api/v1`.
- Producción/Render: no ejecutar pruebas destructivas ni autenticadas sin autorización.
- VPN: puede provocar timeouts, errores OAuth y fallos en APIs externas. Los casos están diseñados para omitir o bloquear escenarios externos, no falsear resultados.

## Credenciales

Usar variables de entorno:

- `E2E_CLIENT_EMAIL`
- `E2E_CLIENT_PASSWORD`
- `E2E_PROVIDER_EMAIL`
- `E2E_PROVIDER_PASSWORD`
- `QA_API_URL`
- `BASE_URL`

## Reglas verificadas en código

- Invitado cliente: acceso público a categorías, búsqueda pública y ficha de proveedor.
- Invitado proveedor: solo home temporal; rutas privadas bloqueadas por modal/guard.
- Cliente gratuito: límite de 3 búsquedas diarias y máximo de 3 servicios seleccionados.
- Proveedor gratuito: primeros 2 servicios aprobados automáticamente; servicios posteriores requieren plan premium.
- Premium cliente: desbloqueo por `CLIENT_UNLOCK_7` o `CLIENT_UNLOCK_30`; mejora acceso a contactos y remove límites según backend.
- Premium proveedor: `PROVIDER_PLAN_7D`, `PROVIDER_PLAN_MONTHLY`, `PROVIDER_PLAN_ANNUAL`.
- Pagos: Transbank Web e IAP mediante RevenueCat/Apple/Google. El backend también expone Webhook RevenueCat y Transbank.

## Matriz

| ID | Rol | Plan/estado | Flujo | Resultado esperado | Tipo | Estado |
|---|---|---|---|---|---|---|
| G-001 | Invitado | Sin cuenta | Welcome | Muestra logo, título y navegación | Navegador | Implementada |
| G-002 | Invitado | Sin cuenta | Login | Carga formulario y controles sociales | Navegador | Implementada |
| G-003 | Invitado | Sin cuenta | Registro cliente | Acceso a registro público | Navegador | Implementada |
| G-004 | Invitado | Sin cuenta | Registro proveedor | Acceso a registro público | Navegador | Implementada |
| G-005 | Invitado | Sin cuenta | Rutas privadas cliente/proveedor | Redirección/modal y no acceso a datos | Navegador | Implementada |
| G-006 | Invitado cliente | Exploración | Categorías y fichas públicas | Navega sin autenticación | Navegador | Implementada |
| G-007 | Invitado | Sin cuenta | API protegida | `401/403` sin token | API | Implementada/bloqueable |
| G-008 | Invitado | Sin cuenta | Login inválido | Error sin crear sesión | API/UI | Bloqueada sin backend QA |
| G-009 | Invitado | Sin cuenta | Campos vacíos/correo inválido | Botón deshabilitado; sin envío | UI | Implementada/aprobada |
| G-010 | Invitado | Sin cuenta | HTTP 401 simulado | Mensaje de credenciales incorrectas | UI simulada | Implementada/aprobada |
| G-011 | Invitado | Dos roles | HTTP login-roles simulado | Selección cliente/proveedor sin login | UI simulada | Implementada/aprobada |
| G-012 | Invitado | Sin cuenta | Recuperación y registro | Navegación a reset/registro | UI | Implementada/aprobada |
| C-001 | Cliente | Sin plan | Login | Sesión y rol cliente | API/UI | Bloqueada sin credenciales |
| C-002 | Cliente | Sin plan | Perfil | Solo datos propios | API/UI | Bloqueada sin credenciales |
| C-003 | Cliente | Sin plan | 3 búsquedas diarias | Permite hasta el límite | API | Bloqueada sin cuenta QA |
| C-004 | Cliente | Sin plan | Cuarta búsqueda | `DAILY_SEARCH_LIMIT_REACHED` | API | Bloqueada sin cuenta QA |
| C-005 | Cliente | Sin plan | Seleccionar servicios | Permite hasta 3 | UI/API | Bloqueada sin cuenta QA |
| C-006 | Cliente | Sin plan | Cuarto servicio | `FREE_SERVICE_SELECTION_LIMIT` | UI/API | Bloqueada sin cuenta QA |
| C-007 | Cliente | Premium 7/30 | Contacto proveedor | Contacto desbloqueado según backend | API/UI | Bloqueada sin sandbox |
| C-008 | Cliente | Premium vencido | Reabrir sesión | Beneficios vuelven a gratuito | API/UI | Bloqueada sin datos QA |
| C-009 | Cliente | Cualquier | Reservas | Solo reservas propias | API/UI | Bloqueada sin credenciales |
| C-010 | Cliente | Cualquier | Otro proveedor/chat | No puede consultar/modificar recursos ajenos | API/UI | Pendiente |
| P-001 | Proveedor | Sin plan | Login/verificación | Acceso según perfil completo y verificación | API/UI | Bloqueada sin credenciales |
| P-002 | Proveedor | Sin plan | Crear primeros 2 servicios | Quedan aprobados | API/UI | Bloqueada sin cuenta QA |
| P-003 | Proveedor | Sin plan | Crear tercer servicio | Requiere plan; no excede límite gratuito | API/UI | Bloqueada sin cuenta QA |
| P-004 | Proveedor | `7D` | Crear servicios | Plan vigente habilita beneficio | UI/API | Bloqueada sin sandbox |
| P-005 | Proveedor | `MONTHLY` | Crear servicios | Plan vigente habilita beneficio | UI/API | Bloqueada sin sandbox |
| P-006 | Proveedor | `ANNUAL` | Crear servicios | Plan vigente habilita beneficio | UI/API | Bloqueada sin sandbox |
| P-007 | Proveedor | Vencido/cancelado | Crear tercer servicio | Restricción vuelve a aplicar | API/UI | Bloqueada sin sandbox |
| P-008 | Proveedor | Cualquier | Horarios/Disponibilidad | Solo perfil propio | API/UI | Bloqueada sin credenciales |
| P-009 | Proveedor | Cualquier | Reservas | Solo reservas asignadas; no aceptar ajenas | API/UI | Bloqueada sin credenciales |
| PAY-001 | Cliente/Proveedor | Plan configurado | Catálogo | Productos reales y límites consistentes | API | Implementada/bloqueable |
| PAY-002 | Cliente/Proveedor | Sandbox | Crear Transbank | Solo sandbox y URL segura | Integración | Bloqueada sin sandbox autorizado |
| PAY-003 | Cliente/Proveedor | Sandbox | Estado aprobado | Actualiza transacción y plan una sola vez | Integración | Bloqueada sin sandbox autorizado |
| PAY-004 | Cliente/Proveedor | Sandbox | Rechazo/cancelación | No activa plan ni cobra | Integración | Bloqueada sin sandbox autorizado |
| PAY-005 | Cliente/Proveedor | Sandbox | Webhook duplicado | Idempotencia; una activación | Integración | Bloqueada sin sandbox autorizado |
| PAY-006 | Cliente/Proveedor | IAP sandbox | RevenueCat/Apple/Google | Activación por webhook y recibo | Nativo | Bloqueada sin dispositivo/cuenta sandbox |
| PAY-007 | Ambos | Error de red | Compra interrumpida | Sin activación falsa ni estado inconsistente | Integración simulada | Pendiente |
| PAY-008 | Ambos | Renovación/vencimiento | Reinicio sesión | Backend conserva estado vigente/expirado | API/UI | Bloqueada sin datos sandbox |
| N-001 | Ambos | Dispositivo real | Cámara/avatar | Permiso y flujo | Capacitor real | Bloqueada sin dispositivo |
| N-002 | Ambos | Dispositivo real | Push | Registro y recepción de notificación | Capacitor real | Bloqueada sin credenciales FCM/APNS |
| N-003 | Ambos | iOS/Android | IAP | Restaurar y comprar en sandbox | Nativo | Bloqueada sin tienda sandbox |
| N-004 | Ambos | Navegador | Geolocalización/mapa | Permisos simulados | Playwright | Implementable con permisos simulados |

## Estados de cobertura

- Implementada: existe automatización ejecutable.
- Implementada/bloqueable: se ejecuta si el backend QA está disponible.
- Bloqueada: requiere credenciales, backend aislado, sandbox o dispositivo.
- Pendiente: requiere preparación adicional sin afirmar éxito.
