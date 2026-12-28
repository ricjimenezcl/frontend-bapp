# Avance offline — fases 4, 5 y 7

**Fecha:** 28 de diciembre de 2026

## Fase 4 — Eliminación y KYC

### Eliminación de cuenta confirmada en frontend

- Cliente: pantalla de perfil conserva confirmación y flujo `authService.deleteAccount()`.
- Proveedor: pantalla de perfil conserva confirmación y flujo `authService.deleteAccount()`.
- El éxito ejecuta logout y navegación root a login.
- El error conserva la cuenta y muestra un toast.

### Pendientes verificables

- Inventario de datos por rol y repositorio.
- Purga física de selfies, documentos y blobs.
- Retenciones legales y fundamentos.
- Revocación de sesiones y credenciales nativas.
- Reintento idempotente y doble solicitud.
- Estado pendiente ante fallo externo.
- Confirmación de despliegue `DELETE /users/me`.

### KYC

- Existe captura de selfie y documento.
- Existe permiso cámara/fotos y flujo de subida.
- Falta explicar finalidad, retención, procesadores y alternativas antes de subir.
- Falta evidencia legal del consentimiento y revocación.
- Falta validación real en hardware y builds release.

## Fase 5 — Copy, límites y precios

### Hallazgos locales

- Cliente gratuito indica límite diario y acceso limitado.
- Perfiles gratuitos ocultan teléfono/correo/dirección.
- Hay copy de plan activo y días restantes.
- Proveedor controla máximo de servicios según plan y servicios existentes.
- Existe discrepancia potencial de copy: revisar dólar/peso, duración, impuestos y plan real aplicado.

### Trabajo offline preparado

- Matriz producto → plataforma → duración → límite backend → copy.
- Pruebas mock de precios/duración usando `PRODUCT_DURATIONS`.
- Revisar todas las pantallas antes de afirmar ilimitado.
- No publicar precios hasta contrastar tienda y backend.

## Fase 6 — Permisos, geocodificación y calidad

### Correcciones implementadas

- El filtro por distancia ya trata `0` como distancia válida.
- `undefined`, `null`, `NaN` e infinito se llevan al final con fallback `999`.
- Misma lógica aplicada en búsqueda de servicios y mapa.

### Hallazgos restantes

- Backend aún puede consultar Nominatim público según auditorías previas.
- Existe reverse geocoding directo también en frontend.
- Se debe reemplazar por proveedor autorizado/instancia propia.
- Continuar pruebas de GPS denegado, coordenadas predeterminadas y permisos cámara/fotos.

## Fase 7 — QA y publicación

### Validaciones offline disponibles

- Build Angular móvil.
- Build Angular web.
- Suites unitarias focalizadas.
- `compileall` backend.
- `git diff --check`.
- Playwright con API interceptada, sin globalSetup destructivo.

### Checklist inmediato

- Ejecutar build móvil.
- Ejecutar build web.
- Ejecutar suites focalizadas backend/móvil/web.
- Reproducir fallos sin ventana real de pago.
- Revisar artefactos temporales.
- Revisar no exposición de secretos.
- Preparar matriz go/no-go.

### Bloqueos externos

- Render/PostgreSQL desechable.
- Migración y rollback aprobados.
- Consolas Play/App Store.
- Sandbox de compras.
- Certificados iOS firmados.
- Hardware Android/iOS.
- Cuentas sintéticas y moderación.
- Despliegues y publicación.
