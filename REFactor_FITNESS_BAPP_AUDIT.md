# Auditoría visual y funcional — Kit BAPP

## Alcance ejecutado

Se incorporó el diseño nuevo al archivo `diseño_figma.html`, sin modificar `FIGMA_STYLES_DEMO.html`.

Se conservaron los nombres y vínculos existentes de Angular. Las nuevas clases visuales usan nombres semánticos BAPP:

- `bapp-app-screen`
- `bapp-screen-content`
- `bapp-profile-screen`
- `bapp-hero`
- `bapp-profile-header`
- `bapp-card`
- `bapp-card--warm`
- `bapp-metrics-grid`
- `bapp-metric-card`
- `bapp-provider-card`
- `bapp-tab-bar`
- `bapp-primary-button`
- `bapp-secondary-button`
- `bapp-progress`
- `bapp-plan-card`
- `bapp-icon-badge`
- `bapp-profile-gallery`

La fuente central de estos estilos es `src/theme/bapp-ui.scss`. El sistema visual está conectado desde `src/global.scss`.

## Consolidación

No existen estilos activos duplicados del kit bajo prefijo `fitness-*` en HTML o SCSS importado.

El archivo heredado `_fitness-ui-kit.scss` quedó desactivado y conserva únicamente un bloque comentado/deprecado. No se debe usar como fuente nueva.

Los componentes compartidos existentes también usan variables centrales:

- `src/theme/components/_buttons.scss`
- `src/theme/components/_cards.scss`
- `src/theme/components/_layout.scss`
- `src/theme/variables.scss`
- `src/theme/compatibility-tokens.scss`

## Pantallas y equivalentes aplicados

- Home cliente: dashboard, plan, estadísticas y accesos rápidos.
- Home proveedor: dashboard, plan, verificación y accesos rápidos.
- Perfil cliente: hero, plan, estadísticas y menús.
- Perfil proveedor: hero, plan, disponibilidad, valoración y menús.
- Búsqueda de proveedores: tarjetas de proveedor y contenedores compartidos.
- Detalle de proveedor: hero, contacto, reseñas, servicios y acción pegajosa.
- Reservas cliente y proveedor: tarjetas visuales compartidas.
- Mis servicios proveedor: cards de servicio.
- Tab bars cliente y proveedor: barra central BAPP.

## Diseño incorporado al demo

`diseño_figma.html` incorpora una sección maestra con previews de:

- Crear ejercicio/plan.
- Home del usuario.
- Goals/Objetivos.
- Time Under Tension.
- Perfil con galería y estadísticas.

## Reglas de acceso verificadas

### Invitado

- Puede explorar categorías públicas.
- Puede abrir la ficha pública de proveedores desde búsqueda permitida.
- Debe iniciar sesión o registrarse para reservar.
- Debe iniciar sesión o registrarse para enviar mensaje.
- Debe crear cuenta para ver teléfono, correo y dirección en el action sheet.
- No tiene plan asociado; los beneficios premium no se muestran como propios.

### Cliente gratuito

- Máximo 3 servicios seleccionados.
- Máximo 3 búsquedas diarias.
- Contactos desbloqueados por slots gratuitos por servicio.
- Servicios ya contactados permanecen desbloqueados.
- Acceso limitado a teléfono, correo y dirección hasta contratar plan.

### Cliente Premium

- `CLIENT_UNLOCK_7` y `CLIENT_UNLOCK_30` desbloquean beneficios según la transacción activa.
- El plan vencido vuelve a aplicar restricciones gratuitas.
- Los contactos quedan desbloqueados según `has_premium` y plan activo.

### Proveedor gratuito

- Primeros 2 servicios aprobados como gratuitos.
- El tercer servicio requiere plan o bloqueo según el estado persistente del backend.
- Puede existir hasta el máximo visual definido por el flujo existente.
- Perfil incompleto impide publicar.
- Falta de verificación puede bloquear reservas, inbox y publicación.

### Proveedor con plan

- `PROVIDER_PLAN_7D`, `PROVIDER_PLAN_MONTHLY` y `PROVIDER_PLAN_ANNUAL` habilitan beneficios vigentes según backend.
- El vencimiento vuelve a aplicar límites.
- Solo puede gestionar servicios y reservas propios según los endpoints y guardas.

## Correcciones de reglas implementadas

- Invitado: no puede abrir el modal de reserva; al confirmar se abre el flujo de acceso cliente.
- Invitado: puede iniciar el flujo de mensaje y recibe registro/login según corresponda.
- Cliente autenticado: puede reservar; puede iniciar o continuar conversaciones.
- Cliente autenticado: un error de Premium recibe mensaje Premium, no login. Solo una sesión pérdida o `401` abre acceso.
- Proveedor autenticado: puede reservar según permite el backend actual.
- Proveedor autenticado: no puede iniciar nuevas conversaciones desde el action sheet; la acción muestra restricción de rol.
- Backend: el endpoint de creación de conversación rechaza usuarios con rol distinto de `CLIENT`.
- Backend: el endpoint de reservas admite `CLIENT` y `PROVIDER`, consistente con la UI.

## Inspecciones realizadas

- Se verificó ausencia de overflow horizontal en home y búsqueda a 375 px y 768 px.
- Las rutas privadas continúan usando sus guardas existentes.
- Las pantallas de perfil redirigen a login cuando no existe sesión.
- No se modificaron métodos, componentes, servicios, rutas ni validaciones.
- Solo se agregaron clases visuales en HTML y reglas centralizadas en SCSS.

## Validación responsive final

Se inspeccionaron las rutas principales en 320, 375, 768 y 1024 px.

Resultado:

- Welcome: sin desbordamiento.
- Login: sin desbordamiento.
- Categorías: sin desbordamiento.
- Búsqueda de servicios: sin desbordamiento.
- Home cliente: sin desbordamiento.
- Home/profil proveedor sin sesión: redirección correcta a login.
- `diseño_figma.html`: validado a 375 px sin overflow, con 5 previews BAPP.

No se encontraron solapamientos nuevos después de aplicar las clases centralizadas BAPP. Las pantallas autenticadas de proveedor requieren credenciales reales o datos QA para una inspección completa de contenido.

## Validación técnica ejecutada

- Angular: `ng build` final exitoso.
- Backend: archivos de chat, reservas y proveedores compilados mediante `compileall`.
- Playwright QA: navegación guest y rutas protegidas aprobadas.
- Pruebas reales con cuentas no se ejecutaron sin backend QA, credenciales y sandbox aislados.

## Estado final de validación funcional

- Frontend: compilado y 23 pruebas Playwright locales aprobadas en esta ronda.
- Backend: sintaxis compilada mediante `compileall`; la ejecución de pytest quedó bloqueada.
- Bloqueo backend: el venv actual usa Python 3.14, incompatible con Pillow y otras dependencias fijadas en el proyecto.
- Bloqueo de instalación: Homebrew no pudo descargar Portable Ruby por fallo de red, por lo que no pudo habilitarse Python 3.12 automáticamente.
- No se presentaron como aprobadas las pruebas backend, pagos, credenciales reales ni dispositivos nativos.

## Diferencias pendientes

No existen pantallas Goals ni TuT implementadas como módulos independientes dentro de BAPP. El kit visual fue incorporado a `diseño_figma.html`, pero no se creó una pantalla funcional nueva porque hacerlo requeriría métodos y navegación fuera del alcance visual solicitado.

Las validaciones reales de pago, backend y nativos siguen bloqueadas por sandbox/dispositivo y están documentadas en la suite QA existente.

## Implementación final solicitada

Pantallas incorporadas al sistema visual BAPP:

- Perfil cliente y perfil proveedor.
- Editar perfil cliente y Mi Perfil proveedor.
- Settings cliente: cuenta, contraseña, ayuda e idioma.
- Ayuda cliente: cards, FAQ y acciones.
- Cambio de avatar y cambio de contraseña.
- Búsqueda de proveedores y mapa integrado.
- Controles del mapa, filtros, chips y estados vacíos/carga.
- Action sheet/modal de proveedor y sus tabs, contacto, reseñas, servicios y reserva.
- Reservas cliente/proveedor con surface BAPP.

Residuo antiguo eliminado o reemplazado en las superficies objetivo:

- Toolbars con fondo azul oscuro heredado.
- Formularios translúcidos con fondo gris plano diferente al modal.
- Settings con filas sin elevación ni card hierarchy.
- Mapas con fondos negros hardcodeados y controles amarillos antiguos.
- Cards de proveedor sin jerarquía radial/elevación BAPP.
- Perfil/provider premium con proporciones y superficies diferentes.

No se modificó TypeScript, bindings, navegación, métodos ni lógica de negocio.

## Refactor completo final — perfiles, settings, search y mapas

### Pantallas completadas

- Cliente: perfil, edición de perfil, settings, ayuda, idioma y formularios visuales relacionados.
- Proveedor: perfil y cuenta/información de perfil.
- Search: header, filtros, toggle mapa/proveedores, cards y estados vacíos.
- Map: contenedor, controles, selector de estilo, chips y estados.
- Action sheet: hero, tabs, stats, contacto, reseñas, servicios y barra de acciones.
- Reservas: cards e integraciones visuales de cliente/proveedor.

### Residuo eliminado o reemplazado

- Toolbars con fondo azul heredado reemplazados por fondo BAPP.
- Formularios translúcidos reemplazados por cards elevadas y inputs definidos.
- Settings sustituidas por filas cardificadas con icon badge.
- Perfil cliente/proveedor con header oscuro radial y premium card BAPP.
- Search con toggle activo, filtros y cards centrales.
- Mapa con controles oscuros glass y chips centralizados.
- Action sheet con hero, tabs y botones centralizados.

### Validación visual

- 320 px: sin overflow en rutas públicas y perfiles autenticados simulados.
- 375 px: sin overflow en las rutas objetivo inspeccionadas.
- 768 px y 1024 px: sin overflow horizontal.
- Diseño demo: 5 previews BAPP, sin overflow a 375 px.
- Capturas generadas para profile cliente/proveedor, settings, edit, help, idioma, account provider y search.

### Pendientes reales

- Imágenes y datos de perfiles autenticados requieren backend QA para validar contenido dinámico.
- Funciones nativas, pagos, credenciales reales y sandbox no se consideran validados por esta tarea visual.
