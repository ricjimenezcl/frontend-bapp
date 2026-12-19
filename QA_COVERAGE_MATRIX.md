# Matriz de cobertura QA — Bappsearch

## Alcance y seguridad

- Ejecutar únicamente contra `QA_API_URL` local aislado o entorno de QA autorizado.
- Nunca ejecutar pagos reales ni apuntar credenciales de test a Render producción.
- Las cuentas se proporcionan mediante `E2E_CLIENT_*` y `E2E_PROVIDER_*`.
- Las pruebas nativas requieren emulador/dispositivo y sandbox de tienda.

## Descubrimiento confirmado en código

### Roles

- Invitado: navegación pública y exploración temporal por cliente/proveedor.
- Cliente: búsqueda, categorías, perfiles de proveedor, reservas, chats, perfil y configuración.
- Proveedor: servicios, horarios, reservas, inbox, perfil, cuenta, verificación de identidad y visitantes.
- ADMIN existe en modelos/frontend, pero no aparece como superficie principal de la aplicación móvil revisada.

### Productos y planes encontrados

- Cliente: `CLIENT_UNLOCK_7`, `CLIENT_UNLOCK_30`; desbloquean contacto premium y beneficios premium temporalmente.
- Proveedor: planes bundle actuales `PROVIDER_PLAN_7D`, `PROVIDER_PLAN_MONTHLY`, `PROVIDER_PLAN_ANNUAL`.
- Compatibilidad/legado: `PROVIDER_SERVICE_30`, `PROVIDER_SERVICE_YEAR`, `PROVIDER_LEADS_7`, `PROVIDER_LEADS_30`, `PROVIDER_PREMIUM_MONTHLY`, `PROVIDER_PREMIUM_ANNUAL`.
- Catálogo y precios reales deben obtenerse del backend QA mediante `/api/v1/products/catalog`; no se fijan precios ni beneficios en esta matriz.

### Límites encontrados

- Cliente gratuito: máximo 3 servicios seleccionados y máximo 3 búsquedas gratuitas/día en el flujo de categorías.
- Contactos de cliente: límite local de 5 proveedores contactados por `serviceId`; premium desbloqueado evita el bloqueo.
- Proveedor gratuito: hasta 2 servicios activos.
- Plan base/legacy: hasta 3 servicios activos.
- Plan premium/bundle: hasta 7 servicios activos.
- Desbloqueo de visitantes: proveedor, 7 días, venta equivalente a `1990 CLP`/producto backend según catálogo.

### Pagos identificados

- Web: Transbank Webpay Plus.
- Android: Google Play/IAP vía RevenueCat SDK y webhook backend.
- iOS: Apple IAP vía RevenueCat SDK y webhook backend.
- Los beneficios pueden activarse por webhook RevenueCat y por Transbank.
- RevenueCat usa secreto compartido de webhook y idempotencia por `event.id` y `transaction_id`.
- El backend declara planes únicos sin renovación automática real a nivel de negocio.

## Matriz

| ID | Rol | Plan/estado | Flujo | Precondición | Resultado esperado | Error/límite | Prioridad | Tipo | Estado |
|---|---|---|---|---|---|---|---|---|---|
| G-001 | Invitado | Sin plan | Welcome | Navegador limpio | Se muestran logo, onboarding y acceso a login | Sin sesión; no guardar sesión | P0 | Playwright | Implementada |
| G-002 | Invitado | Sin plan | Login | `/auth/login` | Formulario y OAuth visibles | Contraseña inválida, campos vacíos | P0 | Playwright/API | Implementada |
| G-003 | Invitado | Sin plan | Registro cliente | Catálogo público disponible | Navega a registro y valida datos | Email duplicado, términos obligatorios | P0 | Playwright/API | Pendiente |
| G-004 | Invitado | Sin plan | Registro proveedor | Datos/RUT válidos | Navega a registro proveedor | Campos obligatorios, RUT inválido | P0 | Playwright/API | Pendiente |
| G-005 | Invitado | Sin plan | Reset password | Email válido | Solicita restablecimiento sin exponer usuario | Email no registrado, red de falla | P1 | Playwright/API | Bloqueada |
| G-006 | Invitado | Sin plan | Ruta privada | Sin token | Redirige a login o abre modal de acceso | No crea sesión implícita | P0 | Playwright | Implementada |
| G-007 | Invitado cliente | Rol temporal | Categorías | `bapp_user_role=client` | Permitidas categorías/home/proveedor público | Reservas/perfil/chat bloqueados | P1 | Playwright | Pendiente |
| G-008 | Invitado proveedor | Rol temporal | Home proveedor | `bapp_user_role=provider` | Home temporal permitido | Agregar servicio, reservas, chat e inbox bloqueados | P1 | Playwright | Pendiente |
| C-001 | Cliente | Gratuito | Perfil/sesión | Credenciales QA | Sesión persistida y rol cliente | Token inválido/expirado | P0 | Playwright/API | Bloqueada |
| C-002 | Cliente | Gratuito | Selección de servicios | Sin premium | Permite hasta 3; bloquea la cuarta | Mensaje premium | P0 | Browser unit/E2E | Pendiente |
| C-003 | Cliente | Gratuito | Búsquedas | Sin premium | Permite 3/día; bloquea el exceso | Mensaje límite diario | P0 | Browser/API | Pendiente |
| C-004 | Cliente | Gratuito | Contactos | Sin premium | Permite 5 proveedores distintos por servicio | La compra premium desbloquea | P0 | Browser/API | Pendiente |
| C-005 | Cliente | Premium activo | Servicios/búsquedas/contactos | Transacción completada vigente | Beneficios desbloqueados | Caducidad y recarga | P0 | Browser/API | Bloqueada |
| C-006 | Cliente | Premium vencido | Beneficios | `expires_at` vencido | Vuelve al límite gratuito | Sin acceso heredado | P0 | API/browser | Bloqueada |
| C-007 | Cliente | Cualquier | Reservas | Cuenta cliente | Crear/cancelar/consultar solo propias | Recurso ajeno 403 | P0 | Playwright/API | Bloqueada |
| C-008 | Cliente | Cualquier | Chat | Cuenta cliente | Solo conversación autorizada | Usuario ajeno bloqueado | P0 | Playwright/API | Bloqueada |
| C-009 | Cliente | Cualquier | Perfil | Cuenta cliente | Leer/editar solo propio perfil | Intento editar otro cliente 403 | P0 | Playwright/API | Bloqueada |
| C-010 | Cliente | Cualquier | Transacciones | Cuenta cliente | Ver solo transacciones propias | ID ajeno 403 | P0 | API/Playwright | Bloqueada |
| P-001 | Proveedor | Gratuito | Perfil/sesión | Credenciales QA | Sesión persistida y rol proveedor | Perfil incompleto redirige modal/bloqueo | P0 | Playwright/API | Bloqueada |
| P-002 | Proveedor | Gratuito | Servicios activos | 0→2 servicios | Permite 2; bloquea tercero | Mensaje plan requerido | P0 | Browser/API | Bloqueada |
| P-003 | Proveedor | Plan base | Hasta 3 activos | Transacción base vigente | Permite hasta 3; bloquea cuarto | Cambiar a premium | P0 | API/browser | Bloqueada |
| P-004 | Proveedor | Bundle premium | Hasta 7 activos | Transacción premium vigente | Permite hasta 7; bloquea octavo | Expiración vuelve límite gratuito | P0 | API/browser | Bloqueada |
| P-005 | Proveedor | No verificado | Servicios/reservas/chat | Estado identidad distinto de approved | Redirige a verificación | Backend también restringe | P0 | Playwright/API | Bloqueada |
| P-006 | Proveedor | Verificado | Horarios | Estado aprobado | Crear/modificar/consultar horarios propios | Datos ajenos 403 | P0 | Playwright/API | Bloqueada |
| P-007 | Proveedor | Verificado | Reservas | Estado aprobado | Confirmar/cancelar solo propias | Reserva ajena 403 | P0 | Playwright/API | Bloqueada |
| P-008 | Proveedor | Sin desbloqueo | Visitantes | Hay eventos con viewer | Vista previa enmascarada | No revela datos/contacto | P0 | API/browser | Bloqueada |
| P-009 | Proveedor | Desbloqueo activo | Visitantes | Unlock vigente | Lista completa por 7 días | Expiración vuelve enmascarado | P0 | API/browser | Bloqueada |
| P-010 | Proveedor | Cualquier | Servicio ajeno | ID de otro proveedor | No editar ni borrar | Backend 403/404 | P0 | API | Bloqueada |
| R-001 | Todos | Cualquier | Cross-role | Token cliente/proveedor | Acciones proveedor rechazadas por cliente y viceversa | 403 esperado | P0 | API | Bloqueada |
| PAY-001 | Cliente/Proveedor | Sin plan | Catálogo | Backend QA | Lista productos activos por rol/plataforma | Catálogo vacío o 500 debe quedar fallida/bloqueada | P0 | API | Implementada |
| PAY-002 | Cliente | CLIENT_UNLOCK_7/30 | Inicio Transbank | Cuenta QA | Crear transacción y return URL permitida | Amount/tipo inválido 400 | P0 | Transbank sandbox | Bloqueada |
| PAY-003 | Proveedor | Plan bundle | Inicio Transbank | Cuenta QA | Crear transacción por 7D/mensual/anual | Amount/tipo inválido 400 | P0 | Transbank sandbox | Bloqueada |
| PAY-004 | Cliente/Proveedor | Cualquier | Pago aprobado | Sandbox | Commit activo, expires_at y beneficio actualizados | Doble commit no duplica | P0 | Sandbox/simulación | Bloqueada |
| PAY-005 | Cliente/Proveedor | Cualquier | Pago rechazado/cancelado | Sandbox | Estado failed/nullified/cancelado y sin beneficio | Mensaje correcto | P0 | Sandbox/simulación | Bloqueada |
| PAY-006 | RevenueCat | Cualquier | Webhook duplicado | Secret QA válido | Primer evento procesa; duplicado ya procesado | No crea transacción duplicada | P0 | Webhook QA | Bloqueada |
| PAY-007 | RevenueCat | Cualquier | Renovación/cancelación/expiración | Evento sandbox | Beneficio por fecha/evento según código; cancelación no es activación automática | Debe probarse en sandbox | P1 | Webhook QA/nativo | Bloqueada |
| PAY-008 | Nativo | Android/iOS | IAP | Emulador + cuenta sandbox | RevenueCat activa webhook y beneficio | Sin dispositivo no afirmar E2E | P0 | Dispositivo/Appium | Bloqueada |
| SEC-001 | Todos | Cualquier | Sesión vencida | Token expirado/negado | Logout y mensaje sessionExpired | No filtrar datos privados | P0 | Playwright/API | Pendiente |
| SEC-002 | Todos | Cualquier | Búsqueda/consulta ajena | Recursos conocidos de otro usuario | 403/404 sin datos | Enumeración bloqueada | P0 | API | Bloqueada |
| A11Y-001 | Invitado | Sin plan | Login/welcome | Tamaños 320/375/390/768/1024 | Controles visibles, foco, sin overflow | Contraste/labels | P1 | Playwright/a11y | Implementada |
| NET-001 | Todos | Cualquier | Errores de red | Mock 500/timeout | Estado de error recuperable | Sin datos parciales | P1 | Playwright mock | Pendiente |

## Diferencias frontend/backend conocidas

- El frontend implementa límites locales de contacto y búsqueda; el backend debe confirmar si aplica límites equivalentes. No se debe asumir sincronía hasta una prueba API real.
- `/payment` aparece en pruebas antiguas, pero no existe en `app.routes.ts`; se considera diferencia pendiente.
- El frontend tiene rutas de categorías y proveedor público para invitados, pero las restricciones reales dependen de guards y backend.
- Las compras nativas y Transbank requieren entorno sandbox/autorización.

## Estado de ejecución actual

- Implementadas: carga de welcome/login, rutas públicas/protegidas básicas, overflow móvil, catálogo público, rechazo sin token y webhook auth inválido.
- Bloqueadas: autenticación con cuentas reales de QA, pagos sandbox, IAP nativo y cross-role sin credenciales.
- Pendientes: completar registros, reservas, chat, horarios, límites y recuperación de contraseña con datos seguros.
