# Informe de ejecución QA — 2026-12-19

## Resultado ejecutivo

- Proyecto ejecutado: frontend Ionic 8 sobre Chromium móvil (`android-pixel5`).
- Base URL: `http://127.0.0.1:4224`.
- Backend local: no disponible en `http://127.0.0.1:8000/api/v1` durante esta ejecución.
- Resultado: 16 aprobadas, 14 bloqueadas/skipped, 0 fallidas.

## Ejecutado

Aprobadas:

- Welcome y marca visible.
- Login y controles principales visibles.
- Categorías públicas navegables y título visible.
- Sesión vencida conserva el parámetro de redirección.
- Sin desbordamiento horizontal en login a 320 px.
- Guardas de cliente y proveedor sin sesión para rutas protegidas.
- Redirección/modal para notificaciones y transacciones.

Bloqueadas:

- API protegida y pública local por backend QA no disponible.
- Login de cuentas cliente/proveedor por ausencia de credenciales.
- Límites diarios y gratuitos por ausencia de cuentas QA aisladas.
- Aislamiento de recursos entre roles por ausencia de credenciales.
- Catálogo y transacciones por backend QA no disponible.
- Transbank, RevenueCat/IAP y webhooks por falta de sandbox autorizado.
- Cámara, push, geolocalización nativa e IAP por requerir simulador/dispositivo.

## Hallazgos

1. La categoría pública renderiza correctamente, pero los datos estaban vacíos cuando no se pudo contactar al backend. Esto no constituye por sí solo un defecto si es consecuencia de la VPN/backend QA.
2. Los guardas protegidos funcionan desde la interfaz: no permiten acceso directo sin sesión.
3. Las pruebas API están diseñadas para bloquearse de forma segura en lugar de contactar accidentalmente producción.

## Planes y límites encontrados

- Cliente: 3 búsquedas diarias gratuitas y máximo de 3 servicios seleccionados.
- Proveedor: 2 servicios aprobados gratuitos; el tercer servicio requiere plan.
- Clientes: `CLIENT_UNLOCK_7`, `CLIENT_UNLOCK_30`.
- Proveedores: `PROVIDER_PLAN_7D`, `PROVIDER_PLAN_MONTHLY`, `PROVIDER_PLAN_ANNUAL`.
- Pagos implementados: Transbank Web, Google Play, Apple IAP y RevenueCat.

## Diferencias frontend/backend

- Frontend aplica límites visuales y rutas protegidas.
- Backend contiene comprobaciones independientes para búsquedas, selección de servicios y creación del tercer servicio.
- Pagos nativos necesitan completar validación fuera de Playwright.
- El navegador no sustituye permisos nativos, tienda, deep links ni recepción push.

## Evidencias

- Captura pública disponible en `e2e/test-results/` si el caso falla.
- Reporte Playwright: `e2e/playwright-report/index.html`.
- Matriz: `e2e/QA_COVERAGE_MATRIX.md`.
- Ejecución: `e2e/QA_EXECUTION_GUIDE.md`.

## Defectos

No se aprobaron defectos de negocio sin reproducción contra backend QA. Un selector inicial frágil fue corregido para validar el título visible y no `app-root`.

## Próxima ejecución requerida

En el portátil sin VPN, iniciar backend QA local y configurar:

- `QA_API_URL`
- `E2E_CLIENT_EMAIL`
- `E2E_CLIENT_PASSWORD`
- `E2E_PROVIDER_EMAIL`
- `E2E_PROVIDER_PASSWORD`

Después ejecutar:

```bash
npm run e2e:qa
```

## Actualización 2026-12-19 — suite ampliada local

- Proyecto: Android Pixel 5, Chromium móvil.
- Base URL: `http://127.0.0.1:4224`.
- Resultado: 23 aprobadas, 0 fallidas en la selección local.
- Nuevas aprobaciones: validación de campos vacíos, correo inválido, HTTP 401 simulado, selección de doble rol, navegación de recuperación/registro y toggle de contraseña.
- API real, backend, pagos y funciones nativas siguen bloqueados.
