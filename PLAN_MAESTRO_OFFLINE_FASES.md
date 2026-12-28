# Plan maestro offline — fases 1 a 7

**Fecha:** 28 de diciembre de 2026
**Objetivo:** avanzar sin Render ni cuentas reales, separando trabajo seguro, dependencias externas y puertas de aprobación.

## Reglas globales

- No escribir contra producción, Render, PostgreSQL real ni consolas.
- No iniciar pagos reales, eliminar cuentas reales ni desplegar.
- No modificar archivos TypeScript sin autorización específica.
- No cambiar `src/theme/variables.scss` ni colores hexadecimales.
- Usar SQLite/mocks, datos sintéticos, builds temporales y Playwright interceptado.
- Preservar cambios locales en móvil, web y backend.
- Todo hito externo debe quedar bloqueado hasta tener VPN, entorno desechable y aprobación.

## Repositorios y estado inicial

- Móvil: rama `feature/scss-refactoring`, commit base `ccd6296fb92e` en la línea histórica.
- Web: rama `new-designed`, cambios locales de denuncia pendientes de integración real.
- Backend: rama `pre-produccion`, cambios locales de reportes y pruebas.
- Builds offline: móvil/web en directorios `/tmp`.

---

## Fase 1 — Seguridad de sesión y contenido

### Offline ejecutable

1. Completar auditoría de registros sensibles restante.
2. Crear búsqueda y prueba para detectar credenciales, tokens, URLs con secretos y objetos personales en logs.
3. Revisar WebSocket: retirar credenciales del query string si el backend permite cookies/token seguro compatible.
4. Completar revisión del popup seguro y llamadas restantes a `setHTML()`.
5. Preparar matriz de migración: login, refresh, logout, reingreso, fallo de vault y rollback.
6. Mantener `enableSecureSessionStorage` desactivado.
7. Ejecutar pruebas focalizadas existentes y builds Angular temporal.

### Bloqueos externos

- Validación real Keychain iOS con certificado firmado.
- Validación real Android sobre binario integrado.
- Inspección de OSLog/logcat y SDK en builds release.
- Activación de vault y migración existente.

### Aceptación offline

- 0 credenciales/personales en nuevas trazas revisadas.
- 0 HTML no confiable construidos con interpolación.
- Suites de sesión y mapa verdes.
- Build y diff válidos.

---

## Fase 2 — Bloqueo, denuncia y moderación

### Offline ejecutable

1. Finalizar pruebas backend aisladas:
   - Usuario.
   - Reseña.
   - Servicio.
   - Mensaje.
   - Entidad inexistente.
   - Usuario propio.
   - Identificador inconsistente.
   - Tipo inválido.
2. Completar pruebas de rutas y autorización de reportes.
3. Probar orden de rutas estáticas/dinámicas.
4. Auditar los puntos HTTP y WebSocket que aplican bloqueos.
5. Verificar paridad móvil/web de identidad canónica y auto-denuncia.
6. Crear matriz de estados:
   - Bloqueado.
   - Desbloqueado.
   - Error.
   - Cancelación.
   - Invitado.
7. Ejecutar suites/backend, móvil y web; ejecutar builds temporales.

### Bloqueos externos

- Migración PostgreSQL y rollback.
- Locks/concurrencia real.
- Dos usuarios sintéticos.
- Moderación operativa con texto e imágenes.
- Despliegue coordinado.

### Aceptación offline

- Suites backend/móvil/web verdes.
- Builds verdes.
- Sin conflictos de ruta conocidos.
- Migración hacia arriba/abajo revisada.

---

## Fase 3 — Compras digitales

### Offline ejecutable

1. Inventariar todos los puntos de compra Android/iOS/web.
2. Clasificar productos reales por catálogo documental, sin inferir tipos.
3. Diseñar matriz producto/plataforma/estado:
   - Éxito.
   - Cancelación.
   - Pendiente.
   - Red caída.
   - Webhook duplicado.
   - Reembolso.
   - Expiración.
   - Reinstalación.
4. Diseñar gater de plataforma para CTA Android/iOS.
5. Crear mocks de StoreKit/Play/RevenueCat.
6. Añadir pruebas unitarias de estados sin iniciar cobros.
7. Actualizar copy y restauración según el tipo de producto acordado.

### Bloqueos externos

- Acceso Play Console/App Store Connect/RevenueCat.
- Catálogo real y precios.
- Credenciales sandbox.
- Builds Android/iOS firmados.
- Backend de validación desplegado.

### Aceptación offline

- Matriz de estados completa.
- Pruebas unitarias verdes.
- Sin pasarela externa para digitales Android sin excepción aprobada.
- Sin promesas basadas solo en deep links.

---

## Fase 4 — Eliminación y KYC

### Offline ejecutable

1. Inventariar modelos, tablas y campos relacionados con cuenta.
2. Inventariar documentos, selfies, blobs, logs, cachés y terceros.
3. Diseñar borrado/anonimización/retención por tipo de dato.
4. Diseñar reintentos idempotentes y compensación de storage.
5. Crear pruebas aisladas de doble borrado y fallos de proveedor.
6. Revisar textos de consentimiento y propósito de cámara/fotos.
7. Revisar políticas in-app/web y declaraciones previstas sin tocar consolas.

### Bloqueos externos

- Bases legales y plazos.
- Entorno desechable con cuentas sintéticas.
- Cloudinary/terceros de prueba.
- Hardware para cámara/fotos.
- Confirmación de despliegue backend.

### Aceptación offline

- Inventario completo.
- Pruebas de estados y reintento verdes.
- Copy revisable por legal.
- Sin cambios destructivos ejecutados.

---

## Fase 5 — Copy, precios y límites

### Offline ejecutable

1. Inventariar textos de planes, precios, límites y beneficios en móvil/web.
2. Construir tabla producto → tienda → duración → límite backend → pantalla.
3. Reemplazar posibles promesas de ilimitado sin evidencia.
4. Alinear estados de carga, error y confirmación.
5. Crear snapshots accesibles de texto largo y monedas.
6. Ejecutar builds y Playwright con datos interceptados.

### Bloqueos externos

- Catálogo acordado de Play/StoreKit.
- Precios/localización vigentes.
- Decisión de impuestos y territorios.

### Aceptación offline

- Tabla completa.
- Sin textos contradictorios conocidos.
- Build y visuales verdes.

---

## Fase 6 — Permisos, geocodificación y calidad

### Offline ejecutable

1. Auditar permisos Android/iOS y justificativos existentes.
2. Diseñar contrato de geocodificador reemplazando Nominatim público.
3. Revisar caché, fallback, privacidad y limitación de consultas.
4. Añadir pruebas de cero como distancia válida y coordenadas ausentes.
5. Ejecutar auditoría de dependencias y clasificar aplicabilidad.
6. Revisar HTML no confiable, zoom, idiomas y lectores de pantalla.
7. Ejecutar builds móviles/web, unitarias y lint disponible.

### Bloqueos externos

- Contrato con proveedor geográfico.
- Disponibilidad/coste/atribución.
- Hardware y denegación real de permisos.
- Builds release y manifiestos fusionados.

### Aceptación offline

- Tests de geografía y permisos simulados verdes.
- Dependencias clasificadas.
- Sin scroll horizontal en tamaños objetivo.

---

## Fase 7 — QA y preparación de publicación

### Offline ejecutable

1. Consolidar la matriz de pruebas por fase.
2. Preparar Playwright con todas las APIs interceptadas.
3. Preparar checklist de build nativo sin sincronización ni firma.
4. Revisar commits, ramas y artefactos temporales.
5. Preparar plantilla de evidencia go/no-go.
6. Ejecutar builds móviles/web y suites focalizadas.
7. Revisar capturas, textos y navegación fuera de servicios reales.

### Bloqueos externos

- CI/staging desechable con datos sintéticos.
- Builds AAB/IPA firmados.
- Play/App Store vigentes.
- Acceso de revisor y credenciales demo por canal seguro.
- Migración/despliegue aprobado.

### Aceptación offline

- Todas las suites focalizadas verdes.
- Artefactos temporales reproducibles.
- Matriz de riesgos completa.
- No quedan secretos ni datos reales en evidencias.

---

## Cola diaria offline recomendada

1. Backend: denuncias, roles y migraciones simuladas.
2. Mobile: seguridad, identidad, bloqueo y denuncias.
3. Web: paridad, identidad canónica y accesibilidad.
4. Compras: matriz y mocks.
5. Eliminación/KYC: inventario y estados.
6. UX/dependencias: copy y geocodificación.
7. QA: builds, diffs y evidencias.

## Comandos base

Backend:

```sh
cd /Users/rjimenezl/Documents/bapp/backend-bapp
python3 -m pytest -q tests/test_phase2_blocks_isolated.py
python3 -m compileall -q app tests
git diff --check
```

Mobile:

```sh
cd /Users/rjimenezl/Documents/bapp/frontend-bapp
npx ng test --no-watch --browsers=ChromeHeadless
npx ng build --configuration production --output-path=/tmp/bapp-offline
```

Web:

```sh
cd /Users/rjimenezl/Documents/bapp/web-bapp
npx ng test --no-watch --browsers=ChromeHeadless
npx ng build --configuration production --output-path=/tmp/bapp-web-offline
```

## Pausa obligatoria para externos

No ejecutar migraciones, despliegues, pagos reales, borrados reales ni cambios de consolas hasta:

- Restablecer acceso autorizado a Render/PostgreSQL.
- Tener entorno desechable confirmado.
- Tener aprobación específica por fase.
- Tener responsables y cuentas sintéticas disponibles.
- Tener plan de reversión aprobado.

## Criterio de avance global

Una fase puede pasar de “offline” a “lista para integración” cuando:

- Tiene pruebas locales verdes.
- Tiene build o validación correspondiente.
- Tiene documentos de casos y límites.
- Tiene todos los pasos externos registrados.
- No modifica producción ni datos reales.
- Conserva diff limpio y cambios separados por repositorio.
