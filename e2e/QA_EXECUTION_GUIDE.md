# Guía QA End-to-End

## Antes de ejecutar

No apuntar credenciales ni pruebas destructivas a producción.

Variables opcionales:

```env
BASE_URL=http://127.0.0.1:4200
QA_API_URL=http://127.0.0.1:8000/api/v1
E2E_CLIENT_EMAIL=qa-cliente@example.test
E2E_CLIENT_PASSWORD=<valor-seguro>
E2E_PROVIDER_EMAIL=qa-proveedor@example.test
E2E_PROVIDER_PASSWORD=<valor-seguro>
PLAYWRIGHT_EXECUTABLE_PATH=/Applications/Google Chrome.app/Contents/MacOS/Google Chrome
```

## Ejecutar navegador

```bash
npx ng serve --host 127.0.0.1 --port 4200
npm run e2e:qa
```

Para ejecutar todos los proyectos:

```bash
npx playwright test
```

## VPN

La VPN puede bloquear, interceptar o alterar:

- OAuth Google/Facebook/Apple.
- Cloudinary e imágenes externas.
- Backend Render.
- RevenueCat.
- Webhooks y deep links.
- Mapas y geolocalización.

Por ello, una suite ejecutada bajo VPN debe interpretarse como diagnóstica. Los casos externos fallidos deben quedar bloqueados/fallidos documentados, no aprobados.

## Backend QA

Preferir un backend local con PostgreSQL/Redis aislados. Si se usa Render, confirmar expresamente que es ambiente QA y que las cuentas no son reales.

La suite bloquea endpoints API si `QA_API_URL` no responde o devuelve `404/500`. No usa producción por defecto salvo que se configure explícitamente.

## Evidencias

- Capturas: solo en fallos.
- Trace/video: primer reintento.
- Reporte HTML: `e2e/playwright-report/index.html`.
- Resultados JSON: `e2e/playwright-report/results.json`.
- Trazas: `e2e/test-results/`.

## Escenarios nativos

Navegador: geolocalización simulada, formularios, rutas, layouts y estados HTTP simulados.

Dispositivo/emulador: cámara, permisos, push, Apple/Google IAP y deep links.

No afirmar validación de extremo a extremo de IAP si solo se probó el mock o el botón de UI.
