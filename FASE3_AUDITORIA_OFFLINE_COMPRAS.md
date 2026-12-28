# Fase 3 — Auditoría offline de compras

**Fecha:** 28 de diciembre de 2026
**Estado:** análisis local iniciado; no se ejecutaron compras ni solicitudes externas.

## Hallazgos confirmados en código local

### Android

- `PaymentRedirectService.openPayment()` envía todos los productos no iOS a `https://bappsearch.com/app-payment`.
- Android nativo abre esa URL con `_system` después de crear una sesión temporal.
- Existe verificación Google Play en backend en `/verify/google-play`.
- Existe validator con producto, purchase token y acknowledgement.
- La app Android no muestra integración Play Billing en el servicio actual revisado.
- Estado: **bloqueante P0** hasta confirmar catálogo, excepción aprobada y compatibilidad de Play Billing.

### iOS

- `openPayment()` usa StoreKit/RevenueCat vía `AppleIapService` en iOS nativo.
- El mapa local contiene cinco productos:
  - `CLIENT_UNLOCK_7`
  - `CLIENT_UNLOCK_30`
  - `PROVIDER_PLAN_7D`
  - `PROVIDER_PLAN_MONTHLY`
  - `PROVIDER_PLAN_ANNUAL`
- Existe webhook RevenueCat con autenticación por header compartido.
- El webhook registra eventos por `event.id`, evita duplicados y relaciona `app_user_id` con usuario.
- Los eventos que activan beneficio incluyen inicial, renovación, compra no renovable, des-cancelación y cambio de producto.
- Estado: requiere validación real de App Store Connect, RevenueCat, tipo de producto y beneficios.

### Web

- El checkout web usa sesión temporal y redirección externa.
- Se conserva como canal válido para transacciones físicas y web mientras no exista prohibición aplicable.
- Debe validarse que los CTA digitales Android no sigan llegando al checkout externo.

### Backend

- Existe verificación Google Play con catálogo, token, duplicado, transacción y acknowledgement.
- Existe webhook RevenueCat con idempotencia y activación de beneficio.
- Las pruebas reales de pendiente, reembolso, expiración y fuera de orden siguen pendientes.

## Matriz offline mínima

| Plataforma | Producto | Canal local observado | Estado confirmado |
|---|---|---|---|
| Android | Client unlock 7/30 | Checkout web externo | Bloqueante; Play Billing no integrado en frontend revisado |
| Android | Provider 7D/Mensual/Anual | Checkout web externo | Bloqueante; requiere Play Billing y catálogo |
| iOS | Client unlock 7/30 | RevenueCat/StoreKit | Implementado parcialmente; requiere sandbox |
| iOS | Provider 7D/Mensual/Anual | RevenueCat/StoreKit | Implementado parcialmente; requiere sandbox |
| Web | Unlock/planes | Sesión temporal + checkout web | Validar catálogo y paridad |

## Matriz de estados a probar

| Estado | iOS | Android | Web |
|---|---|---|---|
| Éxito | StoreKit/RevenueCat + webhook | Google Play Billing + verificación servidor | Checkout web confirmado |
| Cancelación | Sin beneficio; sin error | Sin beneficio; sin error | Estado cancelado explícito |
| Pendiente | Requiere manejo no confirmado | Requiere manejo Google Play | Requiere estado diferido |
| Red caída | Reintento seguro | Reintento seguro | Reintento seguro |
| Webhook duplicado | Ya implementado por event.id/transacción | Verificar | Verificar |
| Fuera de orden | Por confirmar | Por confirmar | Por confirmar |
| Reembolso | No confirmado | No confirmado | Por confirmar |
| Expiración | No confirmar por código actual | No confirmar por código actual | Por confirmar |
| Reinstalación | Restauración disponible, consumibles temporales no prometibles | Por confirmar | Por confirmar |
| Cambio de cuenta | Identidad app_userID/usuario | Identidad purchase token/usuario | Sesión temporal/usuario |

## Riesgos identificados

1. Android ofrece checkout externo para productos digitales sin Play Billing implementado.
2. No se confirmó el tipo real de los cinco productos iOS.
3. Consumibles temporales no deben presentarse como restaurables automáticamente.
4. El texto de éxito iOS promete activación en segundos, sin verificar beneficio confirmado por servidor en la revisión local.
5. Android depende de backend/Google Play API que no fue validado en sandbox.
6. RevenueCat maneja identidad; falta validar vínculo real app_user_id y usuarios existentes.
7. Faltan pruebas de reembolso, vencimiento y eventos tardíos.

## Trabajo offline ejecutable

1. Crear servicios/mocks de Play Billing sin llamar SDK real.
2. Crear pruebas unitarias para plataformas iOS/Android/web.
3. Crear pruebas de cancelación, error, producto inexistente y red caída.
4. Crear matriz producto → Product ID → ProductType → beneficio esperado.
5. Revisar copy de éxito, restauración y renovación.
6. Revisar todos los CTA y evitar compras externas en Android si no existe excepción aprobada.
7. Ejecutar build, test y diff sin credenciales ni pagos.

## Puerta externa obligatoria

No implementar ni declarar aceptada la fase hasta confirmar:

- Productos reales en Play Console/App Store Connect.
- Identificadores, tipo, precio, moneda y duración.
- Claves/secretos sandbox sin compartirlos por chat.
- RevenueCat y webhook desplegados con autorización válida.
- Usuario sintético aislado.
- Builds Android/iOS firmados y sandbox.
- Aprobación de legal y producto para territorios/excepciones.

## Validación permitida ahora

- Inspección de código.
- Pruebas unitarias mockeadas.
- Build Angular.
- Matrices y documentos.
- Sin apertura de checkout.
- Sin `window.open` real.
- Sin SDK de compra real.
- Sin transacciones ni datos reales.
