# Plan de implementación: cumplimiento y preparación para tiendas

**Fecha:** 28 de diciembre de 2026  
**Estado:** en ejecución; consultar el avance y las aprobaciones por fase al final del documento.  
**Alcance:** aplicación móvil Ionic/Capacitor, web Angular y backend FastAPI cuando sea necesario.  
**Objetivo:** reducir los riesgos detectados en la auditoría previa de Google Play y App Store, preservando los flujos existentes y preparando evidencia verificable para revisión.

## 1. Punto de partida y reglas

- La auditoría identificó un flujo de compra digital en Android que abre una pasarela externa, no identificó una acción de bloqueo 1:1 en el frontend y encontró registros de autenticación sensibles, mensajes comerciales inconsistentes y riesgos condicionados sobre eliminación de datos, verificación de identidad, SDK y binarios.
- Hay controles existentes que se deben **revisar y mejorar, no duplicar**: registro y login, eliminación de cuenta in-app, endpoint local de eliminación, reportes, acceso invitado, integración de compras iOS y enlace web de solicitud de eliminación. Confirmar su funcionamiento, la operación de moderación y su estado desplegado antes de concluir que funcionan en producción.
- El árbol móvil estaba limpio al elaborar este plan; el repositorio web tenía cambios locales previos. Preservarlos y coordinar cualquier intervención sin revertirlos.
- **No modificar archivos TypeScript sin confirmación explícita.** No modificar `src/theme/variables.scss`; usar tokens existentes, sin colores hexadecimales nuevos. Las fases en backend, web, native y archivos de configuración también requieren el alcance y las autorizaciones pertinentes.
- No ejecutar pruebas que escriban contra producción, iniciar pagos reales, eliminar cuentas reales, modificar consolas, secretos, certificados o bases de datos reales. Solicitar aprobación específica antes de migrar o desplegar.
- Web es referencia de paridad de negocio cuando corresponda; los requisitos de tienda y las capacidades nativas prevalecen donde las plataformas difieran. No alterar navegación, restricciones, APIs o comportamiento ajeno a la fase aprobada.
- El plan no garantiza aprobación: las políticas, territorios, excepciones y condiciones de cada cuenta deben revalidarse antes de enviar.

## 2. Priorización y dependencias

| Orden | Fase | Prioridad | Responsables | Dependencias / salida |
|---|---|---|---|---|
| 0 | Línea base y decisiones | P0 | Producto, QA, arquitectura | Rama y binarios identificados; acuerdos de alcance |
| 1 | Proteger credenciales y contenido | P0 | Mobile, seguridad | Puede comenzar tras fase 0; protege sesiones antes de más pruebas |
| 2 | Bloqueo y denuncias 1:1 | P0 | Backend, mobile, web, moderación | Contrato y migración aprobados; requiere despliegue backend previo a clientes |
| 3 | Compras digitales Android e iOS | P0 | Mobile, backend, producto, operaciones | Catálogo de tienda y pruebas sandbox; los beneficios dependen de verificación del servidor |
| 4 | Eliminación, privacidad y KYC | P0 | Backend, mobile, legal, operaciones | Inventario de datos y retenciones; requiere pruebas con cuentas desechables |
| 5 | Veracidad comercial y precios | P1 | Producto, mobile, web | Decisiones de planes y catálogo de fase 3 |
| 6 | Ubicación, permisos, dependencias y UX | P1 | Mobile, backend, QA, seguridad | Proveedor geográfico y estrategia de actualización autorizados |
| 7 | Validación de publicación | P0 de salida | QA, operaciones, responsables de consola | Fases P0 cerradas; builds reproducibles y evidencias |

**Paralelización:** fases 1, 2, 3 y el inventario de fase 4 pueden avanzar en paralelo tras la línea base. No se bloquea el análisis de privacidad esperando a pagos. El texto y los precios finales dependen del catálogo acordado. La publicación espera todos los criterios de salida P0 y el cierre de los hallazgos P1 que afecten el cumplimiento o la funcionalidad anunciada.

## 3. Fase 0 — Línea base y decisiones

### Actividades
1. Registrar commit y rama efectivos de los tres repositorios, cambios locales existentes, versión actualmente publicada y canal correspondiente. Inventariar el estado de Render, Play Console, App Store Connect y RevenueCat sin cambiarlo.
2. Identificar propietario de cada dependencia: pagos, privacidad/KYC, contenido, soporte, backend/Render y QA. Preparar cuentas sintéticas de cliente, proveedor verificado/no verificado y cuentas de moderación en entorno aislado.
3. Establecer qué productos son **funcionalidades digitales** de la app y cuáles, si existen, son pagos por servicios físicos externos. Documentar regiones, excepciones aplicables y programas de facturación autorizados. No confundir la contratación de un servicio físico con el pago por desbloquear contactos o funciones digitales.
4. Confirmar en las consolas los productos reales, identificadores, precios, moneda, tipo (consumible, no consumible, suscripción renovable o no renovable), duración, renovación, cancelación, restauración y disponibilidad territorial. No inferir el tipo desde un nombre o comentario.
5. Acordar comportamiento de bloqueo entre usuarios: alcance bidireccional de la comunicación, perfiles/resultados, reservas existentes, notificaciones, chats existentes y desbloqueo; bloqueo personal no sustituye moderación administrativa.
6. Acordar bases legales, plazos de conservación, borrado de documentos en terceros, comunicación de estado y tratamiento de copias de seguridad; legal valida cada excepción.
7. Designar entorno aislado para datos destructivos; en Playwright interceptar toda API externa. Revisar scripts antes de ejecutarlos: la infraestructura E2E puede reinicializar datos de prueba.

**Salida:** matriz de decisiones firmada y lista de accesos sandbox. **No se requieren credenciales reales a través del chat**; los responsables las configuran directamente en las consolas o en un gestor de secretos.

## 4. Fase 1 — Contención de seguridad

### 1A. Logs y credenciales — P0
- Auditar y eliminar o redactar tokens, datos personales, respuestas OAuth, cabeceras, cuerpos, URLs con parámetros y trazas en [auth.service.ts](src/app/features/auth/services/auth.service.ts), [auth.interceptor.ts](src/app/core/interceptors/auth.interceptor.ts), [native-http.interceptor.ts](src/app/core/interceptors/native-http.interceptor.ts) y componentes asociados.
- Revisar rutas de WebSocket y deep links que incluyan credenciales, así como política de retención y acceso a logs existentes. **No registrar material sensible ni siquiera parcialmente**.
- Construir un logger central con información operacional mínima, habilitación explícita y redacción por defecto también en errores. Preservar mensajes funcionales al usuario.

**Aceptación:** pruebas de login/refresh/OAuth fallidos y exitosos con datos ficticios; inspección automatizada de logs release demuestra ausencia de tokens, contraseñas, documentos, dirección completa y datos personales, sin registrar valores sensibles durante la comprobación.

### 1B. Persistencia segura y migración — P1 con diseño P0
- Inventariar duplicación de credenciales en [storage.service.ts](src/app/core/storage/storage.service.ts), `SqliteService`, localStorage y el objeto de usuario de `AuthService`.
- Diseñar uso de Keychain/Keystore mediante una biblioteca mantenida y compatible. Aplicar almacenamiento mínimo, revocación y borrado en logout/eliminación. No cambiar banderas de cifrado de SQLite sin plan de claves, migración y reversión: podría inutilizar instalaciones existentes.
- Proteger el frontend frente a contenido no confiable, en particular HTML construido para popups en [map.service.ts](src/app/core/services/map.service.ts). Usar renderizado seguro con texto y validación de URL; no interpretar contenido proporcionado por usuarios como HTML.

**Aceptación:** sesión migra o solicita login sin pérdida silenciosa; logout y eliminación limpian credenciales; persistencia, expiración y reinicio verificados en dispositivos de prueba. Tests para texto y atributos no confiables, sin exponer datos de usuarios.

## 5. Fase 2 — Bloqueo, denuncia y moderación

### Backend
- Revisar modelos, rutas y tablas existentes antes de crear esquemas; implementar relación de bloqueo con identidad, restricciones de unicidad y autorización. Diseñar migración idempotente y reversible, validar versiones reales de BD y estrategia de despliegue.
- Aplicar el bloqueo en canales pertinentes: inicio y envío de conversación, recepción/eventos en tiempo real y consultas involucradas. Decidir explícitamente el tratamiento de reservas existentes, perfiles, mensajes históricos y notificaciones; no prometer efectos que no se implementen.
- Reforzar autorización por usuario y rol, límites de abuso y auditoría con datos mínimos. No registrar contenido sensible innecesario. Verificar los mecanismos actuales de denuncia, revisión humana y tiempos de respuesta.

### Mobile y web
- Agregar bloqueo/denuncia accesibles desde los puntos relevantes de perfil y chat; incorporar confirmación clara y opción de desbloquear. Reutilizar [report.service.ts](src/app/core/services/report.service.ts) y [report-button.component.ts](src/app/shared/components/report-button/report-button.component.ts) cuando corresponda.
- Mantener la navegación y el flujo de usuarios no bloqueados, incluido modo invitado y restricciones premium. Crear una vista de usuarios bloqueados si se acuerda.

**Aceptación:** pruebas API y UI con dos usuarios aislados: bloquear, impedir nuevas interacciones según contrato, no filtrar información privada, persistir tras reingreso, desbloquear y comprobar restauración; pruebas de concurrencia, idempotencia, autorización y regresión de reservas/chat. Evidencia de denuncia y moderación de texto e imágenes.

**Referencias:** [Apple 1.2](https://developer.apple.com/app-store/review/guidelines/#user-generated-content) · [Google Play: CGU](https://support.google.com/googleplay/android-developer/answer/9876937).

## 6. Fase 3 — Compras y activación verificable

### 3A. Android: facturación de Google Play — P0
- Auditar [payment-redirect.service.ts](src/app/services/payment-redirect.service.ts) y todos los accesos a compra. Para desbloqueos digitales distribuidos por Play, usar Google Play Billing o el SDK correspondiente, salvo excepción o programa aprobado que legal y operaciones documenten para territorio/cuenta.
- Antes de elegir implementación, confirmar configuración de RevenueCat/Play, productos disponibles y versión efectiva de Play Billing del AAB. Reutilizar la integración establecida solo si soporta el flujo y la versión de Capacitor; no asumir que la dependencia implica implementación funcional.
- Asociar identidad de tienda y usuario de forma segura; backend valida compra por canal autorizado, concede beneficio solo tras confirmación, maneja idempotencia, duplicados, cancelaciones, reembolsos, expiración y eventos tardíos.
- Mantener checkout web para web y transacciones físicas cuando sea aplicable; no exponer checkout externo de digitales en Android donde no esté permitido. Identificar y desactivar los CTA alternativos relevantes mediante un gate de plataforma coherente.

### 3B. iOS: productos y recuperación — P0
- Revisar [apple-iap.service.ts](src/app/services/apple-iap.service.ts) y el webhook de RevenueCat existente; validar configuración real de App Store Connect, tipo de producto, identidad, sincronización de beneficios, errores y estado de suscripción si aplica.
- Mostrar restauración **cuando corresponda al tipo de compra**; el método de restauración existente no demuestra que los consumibles o sus beneficios sean restaurables. Ofrecer un camino accesible y explicar cómo recuperar el acceso de productos restaurables.
- Mostrar precio localizado obtenido de StoreKit/Play, moneda, duración y renovación real antes de confirmar. Si existen suscripciones automáticas, incluir gestión y cancelación conforme a la tienda; si son compras únicas temporales, no presentarlas como renovación automática.
- Sustituir cualquier promesa de compra exitosa basada solo en la recepción del deep link por estado confirmado por el servidor/tienda; tratamiento explícito de cancelación, error y demora del webhook.

**Aceptación:** matriz sandbox por producto y plataforma: éxito, cancelación, red interrumpida, compra pendiente, webhook duplicado/fuera de orden, reembolso, expiración, reinstalación y cambio de cuenta. Verificar que Android no ofrezca pasarela externa para funciones digitales sin excepción aplicable y que web no pierda su flujo. Registrar transacciones de prueba sin secretos ni información de pago.

**Referencias:** [Google Play: pagos](https://support.google.com/googleplay/android-developer/answer/9858738) · [Apple 3.1](https://developer.apple.com/app-store/review/guidelines/#payments).

## 7. Fase 4 — Privacidad, eliminación y verificación de identidad

### 4A. Eliminación integral — P0
- Mantener las opciones de eliminación existentes de cliente y proveedor; revisar el endpoint local `DELETE /users/me` en el backend y confirmar rama/despliegue antes de tocar nada.
- Hacer inventario por tipo de dato y repositorio: usuarios, perfiles, servicios, mensajes, reservas, pagos, selfies/cédulas, blobs en Cloudinary u otros, cache, logs, backups y proveedores externos. Distinguir eliminación, anonimización y retención legítima con plazo y fundamento documentados.
- Diseñar borrado físico de blobs asociados, revocación de sesiones, reintentos idempotentes, compensación y trazabilidad sin datos sensibles. No afirmar éxito completo si el proveedor externo falla; reflejar estado pendiente al usuario según el diseño aprobado. Asegurar acceso a solicitud fuera de la app y comunicación coherente con la política pública.
- Planificar migraciones respaldadas con validación en staging y una estrategia de recuperación compatible con el carácter irreversible del borrado.

**Aceptación:** cuenta sintética por rol, con datos relacionados e imágenes de prueba; comprobar que acceso y sesiones quedan revocados, los datos se eliminan/anonimizan según inventario, los terceros reciben la solicitud y las retenciones son justificadas; simular error de storage, reintento y doble solicitud. Validar URL externa y plazos con soporte sin enviar solicitudes reales.

### 4B. Transparencia y KYC — P0
- En [document-verification.page.html](src/app/features/auth/pages/document-verification/document-verification.page.html), explicar antes de captura/subida finalidad, datos, procesadores, duración de retención, alternativa o consecuencias y dónde retirar consentimiento o solicitar eliminación, conforme a criterio legal.
- Revisar [document-verification.page.ts](src/app/features/auth/pages/document-verification/document-verification.page.ts), subidas y verificaciones reales; minimizar datos, asegurar almacenamiento y permisos de acceso. Incluir protección especial para documento y selfie.
- Contrastar políticas in-app y web, declaraciones de Play Data Safety, App Privacy y tratamiento de cada SDK (ubicación, cuentas, fotos, mensajes, identidad y datos de compra). ATT solo si ocurre tracking bajo la definición de Apple: no inferirlo solo por incluir un SDK o permiso.

**Aceptación:** revisión legal del texto y evidencia del consentimiento cuando aplique; captura y denegación de cámara/fotos, revocación y eliminación de datos de prueba; reporte de privacidad agregado del IPA y declaración validada en ambas consolas.

**Referencias:** [Apple privacidad y datos](https://developer.apple.com/app-store/user-privacy-and-data-use/) · [Google datos de usuario](https://support.google.com/googleplay/android-developer/answer/10144311) · [eliminación de cuentas](https://support.google.com/googleplay/android-developer/answer/13327111).

## 8. Fase 5 — UX y coherencia de beneficios y precios

- Inventariar todos los textos de planes, precios, límites gratuitos, beneficios, advertencias y errores en ambos clientes, con especial atención a [client-home.page.html](src/app/features/client/pages/home/client-home.page.html#L86-L106) y [provider-home.page.html](src/app/features/provider/pages/provider-home/provider-home.page.html#L88-L105).
- Contrastar restricciones contra las reglas efectivamente aplicadas por el backend y las evaluaciones del cliente. Eliminar las promesas de ilimitado si existe un límite; aclarar condiciones, número de servicios, plazos, moneda e impuestos aplicables.
- Homologar estados de carga, error y confirmación; no mostrar datos demo o beneficios de prueba como reales ante errores. Verificar el flujo del modal de visitantes de servicios antes de habilitar o publicitar su compra.
- Mostrar el precio de la tienda correspondiente; el backend puede ser fuente de beneficios y catálogo de negocio, pero no sustituye el precio localizado vigente de Play/StoreKit.

**Aceptación:** tabla producto → precio tienda → duración → límite backend → copy → pantalla, revisada por producto; Playwright con planes de prueba sin pago real, y verificación visual accesible con texto largo y monedas disponibles.

## 9. Fase 6 — Permisos, geocodificación, dependencias y calidad

### Geocodificación y permisos
- Sustituir la dependencia de autocompletado sobre Nominatim público por proveedor autorizado, instancia propia o API contratada; preservar sugerencias, selección por mapa y restricciones, con información explícita cuando no existan resultados. Evaluar disponibilidad, coste, privacidad, límites agregados, caché y atribución.
- Revisar ubicación aproximada/precisa, GPS denegado y coordenadas predeterminadas; el usuario debe saber qué zona se está utilizando. Verificar cámara, fotos limitadas/denegadas, notificaciones y justificaciones nativas. No solicitar permisos ajenos a la función.
- Revisar strings de propósito en [ios/App/App/Info.plist](ios/App/App/Info.plist) y manifiesto fusionado del AAB final: el manifiesto fuente no incluye necesariamente permisos aportados por SDK.

### Dependencias y UX
- Partir de `npm audit` y avisos oficiales; priorizar MapLibre, Swiper y Angular según uso real, compatibilidad y superficie efectiva. No tratar cada advisory como explotabilidad demostrada ni aplicar actualizaciones mayores sin prueba de migración. Revisar versiones nativas y manifiestos de SDK de terceros.
- Corregir uso inseguro de HTML no confiable; evaluar zoom, idioma, lectores de pantalla, contraste, conectividad limitada, scripts remotos y recursos que no cargan. Revisar pruebas que dependen de `window.ng`, inexistente en modo producción.
- Verificar y corregir el orden por distancia en web y móvil: alinear el campo recibido del backend y tratar cero como distancia válida. Probar también el filtro de calificación y los casos sin coordenadas.

**Aceptación:** tests de cuatro caracteres, selección aproximada y errores de ambos geocodificadores; ubicación denegada; navegador y builds release; análisis de dependencias con justificación de residuales; VoiceOver/TalkBack, fuente ampliada y cuatro tamaños representativos sin scroll horizontal. La auditoría anterior detectó fallos de Playwright en reseñas y un test dependiente de `window.ng`: reproducir y determinar causa antes de calificarlos como defecto de producto.

**Referencias:** [Nominatim: política de uso](https://operations.osmfoundation.org/policies/nominatim/) · [Google: permisos sensibles](https://support.google.com/googleplay/android-developer/answer/9888170) · [Apple: SDK de terceros](https://developer.apple.com/support/third-party-SDK-requirements/).

## 10. Fase 7 — QA, compilación y publicación

1. En CI/staging aislado ejecutar `ng build`, lint/typecheck, unitarias y Playwright en móvil pequeño, estándar y escritorio; incorporar tests de cada fase y verificar que no salen solicitudes a producción. No ejecutar el `globalSetup` que reinicializa datos sin confirmar que el entorno es desechable y está autorizado.
2. Preparar builds nativos limpios y coherentes con el commit: sincronizar Capacitor cuando sea autorizado; inspeccionar AAB/IPA firmados, versiones, permisos fusionados, manifests, recursos, URL y SDK reales. No reutilizar artefactos antiguos.
3. Ejecutar pruebas de dispositivos: iOS/iPadOS soportados; Android mínimo y versiones recientes; modo sin red, denegación de permisos, login social, navegación, mapa, reportes/bloqueos, KYC, eliminación con usuarios ficticios y compras sandbox.
4. Comparar fichas y capturas reales con el binario; verificar clasificación etaria, política, URL externa de eliminación, soporte, territorios, privacidad de SDK, acceso de revisión y credenciales demo entregadas por canales seguros.
5. Verificar vigencia en el momento de envío: [Android target SDK](https://developer.android.com/google/play/requirements/target-sdk), [Apple Xcode/SDK](https://developer.apple.com/news/upcoming-requirements/) y [versiones Play Billing](https://developer.android.com/google/play/billing/deprecation-faq). La auditoría previa observó target Android 36 y herramientas Xcode 26; validar el artefacto final y los cambios de política.
6. Despliegue coordinado: primero migraciones/backend **compatibles con clientes anteriores**, luego web si corresponde, luego app en pistas internas/TestFlight. Verificar salud, contratos y activación antes de ampliar; monitorizar fallos y tener plan de reversión. Un borrado irreversible exige recuperación y respaldo definidos; un rollback de app no revierte datos borrados ni compras.
7. Preparar paquete de evidencia y decisión **go/no-go** por los responsables de producto, seguridad, legal y QA. Sin correcciones aprobadas ni pruebas de tienda, no declarar listo para publicar.

## 11. Matriz mínima de entrega

| Entregable | Responsable | Evidencia para aceptar |
|---|---|---|
| Logs saneados y gestión de sesión | Seguridad / mobile | Análisis de código + logs de test y prueba de logout/migración |
| Bloqueo y denuncia 1:1 | Backend / mobile / web | API + Playwright + dos usuarios; moderación operativa documentada |
| Compras digitales por canal correcto | Mobile / backend / producto | Matriz sandbox por producto; webhook idempotente y beneficio confirmado |
| Eliminación y KYC | Backend / privacidad / legal | Inventario, prueba de eliminación de datos sintéticos y tratamiento de fallos |
| Copy, límites y precios | Producto / UX | Tabla aprobada y capturas por rol y plataforma |
| Geocodificación y permisos | Mobile / backend | Contrato de proveedor, fallback probado y permisos denegados |
| Seguridad de dependencias | Seguridad | Informe de avisos y aplicabilidad, upgrade y regresión |
| AAB, IPA y fichas | Release / QA | Commit, firmas, versiones, permisos, SDK, capturas y acceso revisor verificados |

## 12. Estimación y decisiones pendientes

La estimación debe cerrarse **después de la fase 0**: no hay datos suficientes sobre tamaño del equipo, contratos de tienda, estado real del backend ni alcance del bloqueo. Propuesta de planificación por hitos, no calendario comprometido:

- **Hito A:** decisiones, entornos y contención de logs.
- **Hito B:** backend de bloqueo, pagos y eliminación en staging, con clientes compatibles.
- **Hito C:** funcionalidades móviles/web, copy, pruebas automáticas y revisión legal.
- **Hito D:** sandbox, dispositivos, consolas, artefactos firmados y go/no-go.

**Decisiones necesarias antes de implementar:** propietarios y prioridades; clasificación y territorios de productos; comportamiento detallado del bloqueo; retenciones legales y política de borrado; proveedor de geocodificación; estrategia de actualización de Angular/SDK; cuentas sandbox y responsables de revisión. Cualquier implementación y despliegue requiere aprobación por fase.

## 13. Avance de ejecución — 28 de diciembre de 2026

**Estado:** fase 0 iniciada, pendiente de decisiones y comprobación en consolas; fases de implementación sin iniciar. El usuario indicó que la rama móvil actual será la rama de publicación. Esto no autoriza publicar ni desplegar.

### Línea base local

| Repositorio | Rama observada | Commit observado | Estado al inicio |
|---|---|---|---|
| Móvil | `feature/scss-refactoring` | `ccd6296fb92e` | Sin cambios rastreados; este plan sin seguimiento |
| Web | `new-designed` | `5b0eda12c403` | Sin cambios locales detectados |
| Backend | `pre-produccion` | `5a6eedce846f` | Sin cambios locales detectados |

El estado web es distinto del registrado antes de esta ejecución; no se ha alterado ni se infiere cómo se incorporaron los cambios anteriores. Las ramas de web y backend se registran como observación, no como confirmación de publicación. Hay una nota histórica sobre automatización de Xcode Cloud al hacer push: verificar su configuración actual antes de cualquier envío, pues podría generar o subir builds automáticamente.

### Hallazgos confirmados en código local

| Área | Evidencia y situación | Pendiente |
|---|---|---|
| Pagos Android | [PaymentRedirectService](src/app/services/payment-redirect.service.ts) enruta iOS a IAP y los demás casos a la pasarela externa. | Confirmar catálogo y excepciones aplicables; implementar y probar Play Billing. |
| Compras backend | Existe un endpoint de verificación Google Play y un webhook RevenueCat en el backend local. | Verificar configuración desplegada, vínculo de usuario, idempotencia bajo concurrencia y reconciliación de reembolsos, expiraciones y fallos; su existencia no demuestra un flujo completo. |
| Secretos | [AuthService](src/app/features/auth/services/auth.service.ts#L158-L175) registra un objeto que contiene credenciales y lo guarda en almacenamiento web. | Retirar registros sensibles y diseñar migración de almacenamiento. |
| Bloqueo | No se identificó acción de bloqueo 1:1 en el frontend durante esta revisión; sí existen componentes de denuncia. | Confirmar alcance en servidor y acordar reglas de bloqueo, reservas y notificaciones. |
| Eliminación | La app y el backend local incluyen flujo de eliminación; el backend anonimiza datos y borra filas de documentos. | Inventariar y verificar purga de blobs y terceros, retenciones, estado de despliegue y reintentos. |
| Autocompletado | El endpoint de búsqueda geográfica del backend local consulta Nominatim público; no se comprobó su estado desplegado. | Sustituir ese uso por un proveedor autorizado o instancia propia y validar términos, límites y privacidad. |
| Búsqueda móvil | [service-search.page.ts](src/app/features/client/pages/service-search/service-search.page.ts#L348) usa `distance || 999` al ordenar. | Tratar cero como distancia válida y verificar paridad con web y respuesta del backend. |
| Artefactos | Fuente Android: mínimo 24, compilación y objetivo 36, `versionCode` 7. Fuente iOS: mínimo 15. | Verificar consolas y binarios finales; el código no demuestra qué versión está publicada ni qué contiene el siguiente AAB/IPA. |

### Validación efectuada

- Compilación Angular de producción con salida aislada en un directorio temporal: **correcta con advertencias** de presupuestos, módulos CommonJS y glob de Stencil; sin sincronización nativa.
- Comprobación TypeScript del proyecto móvil: **correcta**. Comprobación TypeScript de la web: **correcta**.
- No se ejecutaron E2E, tests contra backend, migraciones, pagos, borrado de cuentas, compilaciones firmadas ni despliegues. La configuración E2E general tiene inicialización y resiembra; las pruebas simuladas deben revisarse antes de ejecutarse y no sustituyen pruebas nativas o sandbox.
- Entorno observado: Node 24.14.0, npm 11.9.0, Xcode 26.6 y Java 17. La compatibilidad efectiva de la cadena nativa debe verificarse al construir los artefactos.
- Políticas consultadas el 28 de diciembre de 2026: [Google Play: pagos](https://support.google.com/googleplay/android-developer/answer/9858738), [Apple: App Review](https://developer.apple.com/app-store/review/guidelines/) y [Nominatim: política de uso](https://operations.osmfoundation.org/policies/nominatim/). Revalidar antes de publicar.

### Decisiones necesarias para completar fase 0

1. Asignar responsables de producto, privacidad, pagos, backend y QA; confirmar cuentas y entorno aislado para las pruebas que modifican datos.
2. Verificar productos, tipos, precios, países, claves de configuración y acceso sandbox en Play Console, App Store Connect y RevenueCat, sin compartir secretos por chat.
3. Decidir alcance del bloqueo, proveedor de geocodificación, retención y eliminación de datos con producto y legal.
4. Verificar despliegues, migraciones, versión publicada y automatizaciones de la rama; no se han consultado consolas ni infraestructura de producción.
5. Obtener aprobación para la fase 1 y confirmación explícita para modificar los archivos TypeScript necesarios. No se modificarán banderas de cifrado ni se migrarán sesiones sin diseño y autorización adicionales.

## 14. Avance fase 1A — registros sensibles

**Estado: parcial.** Se autorizó y ejecutó la retirada de registros sensibles en el frontend móvil; la auditoría integral y la validación en dispositivos release permanecen pendientes.

- Se retiraron registros de credenciales, respuestas de autenticación, datos de perfil y errores completos en [auth.service.ts](src/app/features/auth/services/auth.service.ts), la pantalla de login y el modal de acceso. Se eliminaron el diagnóstico de tokens de Google y sus llamadas en login y registro.
- Se retiraron URLs, fragmentos de credenciales, cuerpos y errores de [native-http.interceptor.ts](src/app/core/interceptors/native-http.interceptor.ts) y [auth.interceptor.ts](src/app/core/interceptors/auth.interceptor.ts). Se limitaron registros de WebSocket y se eliminaron registros de usuarios completos en chat, reservas, edición de servicios y verificación.
- **Validación:** nueve pruebas focalizadas en Chrome Headless correctas con datos y respuestas sintéticos; build Angular de producción aislado y comprobación de tipos correctos. La compilación conserva advertencias de presupuestos, módulos CommonJS y recursos CSS. Sin pruebas nativas reales, E2E, backend ni consola de producción.
- **Riesgos pendientes:** el transporte WebSocket aún incluye credenciales en el parámetro de conexión; evaluar con backend un mecanismo compatible y revisar logs de infraestructura. Persisten credenciales en objetos de usuario/almacenamiento: su migración segura es otra tarea. Quedan por revisar registros de otros módulos, herramientas de analítica y logs históricos, además de verificar OSLog/logcat con builds release y datos sintéticos.
- No se cambiaron mecanismos de sesión, configuración de cifrado, backend ni recursos nativos; no se publicó ni desplegó. Los cambios permanecen sin commit.

**Continuación:** se retiraron además registros de direcciones, coordenadas, reservas, mensajes, notificaciones, perfiles, documentos, firmas de subida y medidas de detección facial en los módulos revisados. Se conservaron los mensajes y errores que consumen los flujos funcionales; otros registros y proveedores todavía requieren revisión.

- **Pruebas acumuladas:** 14 casos unitarios focalizados correctos, con servicios simulados; incluyen caché de geocodificación, propagación de errores en chat y exclusión de datos sensibles en logs. `ng build` de producción aislado, comprobación de tipos y `git diff --check` correctos; persisten las advertencias de compilación documentadas.
- **Aún pendiente:** inspección sistemática de logs restantes y SDK; validación en dispositivos y revisión de retención. Las pruebas no demuestran ausencia total de datos sensibles en la app, servidores o dispositivos. La captura de identidad y el comportamiento nativo no se han probado en hardware.

**Segunda continuación:** se eliminaron registros de la ubicación confirmada en el selector y en categorías, detalles de errores en migración y reservas, y métricas adicionales de verificación facial; también se limitaron errores de compras. Se añadieron pruebas simuladas para confirmar ubicación, errores de OAuth de tres proveedores y renovación tras 401.

- **Validación acumulada:** 17 pruebas focalizadas correctas en Chrome Headless; `ng build` de producción aislado, comprobación de tipos y `git diff --check` correctos. La compilación conserva advertencias conocidas.
- **Limitaciones:** no se probaron los proveedores OAuth ni compras reales, el selector en un dispositivo real, ni captura de identidad. Hay otros logs y SDK por revisar, y no se cambiaron ni la migración de tokens ni la autenticación WebSocket.

**Cierre de implementación local de 1A:** se retiraron además registros de objetos de conversación y proveedor, eventos WebSocket y errores HTTP no controlados en chat, reservas, reportes, documentos, mapas y pagos revisados. Se añadieron pruebas simuladas del modal OAuth y del tratamiento de mensajes WebSocket inválidos. La salida de error de una subida de documento no incluye la respuesta cruda no interpretable.

- **Validación final local:** 19 pruebas focalizadas correctas en Chrome Headless; `ng build` de producción aislado, comprobación de tipos y `git diff --check` correctos. La compilación mantiene advertencias de presupuestos, módulos CommonJS, hojas de estilo y selectores. No se ejecutó la suite E2E ni se validó hardware.
- **1A no puede declararse completamente aceptada todavía:** falta inspeccionar logs de builds release en Android/iOS, auditar SDK y registros del backend/proxy y acordar retención/tratamiento de registros existentes. Se conservan errores sin sanear en otros módulos no cubiertos por las pruebas focalizadas; no se garantiza ausencia global de datos sensibles.
- **Fase 1 completa pendiente:** la migración de credenciales a almacenamiento nativo seguro requiere un diseño y autorización específicos; las credenciales siguen en URLs de WebSocket y en objetos de sesión, sin cambios de contrato. No se sincronizaron recursos nativos ni se publicaron cambios.

## 15. Fase 1B — diseño de persistencia y contenido del mapa

**Estado:** inventario y diseño inicial realizados; implementación y aceptación pendientes. Las comprobaciones siguientes se refieren al código local, no al comportamiento verificado de producción.

### Inventario confirmado

- [AuthService](src/app/features/auth/services/auth.service.ts) incluye credenciales en objetos de usuario/perfil persistidos en localStorage. La sesión también se usa en memoria mediante accesores síncronos y observables. Quitar campos sin adaptar consumidores puede romper autenticación y guards.
- [SqliteService](src/app/core/storage/sqlite.service.ts) abre la base en modo `no-encryption` y utiliza localStorage como alternativa cuando no hay conexión SQLite; [capacitor.config.ts](capacitor.config.ts) desactiva el cifrado SQLite en Android y iOS. Los perfiles también pueden contener datos personales, no solo los tokens.
- [StorageService](src/app/core/storage/storage.service.ts) expone inicialización y un helper de migración; no se identificaron invocaciones de ese helper en el código fuente revisado. La recuperación de sesión incluye una ruta asíncrona que debe coordinarse con guards y clientes HTTP.
- [auth.interceptor.ts](src/app/core/interceptors/auth.interceptor.ts) mantiene almacenamiento y reintento de refresh; `logout()` inicia limpieza local y remota sin esperar todas las operaciones. Verificar los casos de fallo y concurrencia antes de cambiar el comportamiento.
- Capacitor Core 7.6.9 y SQLite 7.0.3 estaban instalados. No se identificó un plugin dedicado de almacenamiento seguro entre los candidatos consultados; la biblioteca y versión aún deben evaluarse, no se ha seleccionado ni instalado ninguna.
- [map.service.ts](src/app/core/services/map.service.ts) interpola atributos de proveedor en HTML pasado a `setHTML()`. La [documentación de MapLibre](https://maplibre.org/maplibre-gl-js/docs/API/classes/Popup/#sethtml) advierte que ese método no sanitiza. Existe otro uso genérico de `setHTML()` cuyos llamadores también deben revisarse. No se ha demostrado una explotación en producción.

### Diseño propuesto — requiere aprobación de implementación

1. **Adaptador y límites de plataforma.** Evaluar una biblioteca mantenida y compatible con Capacitor 7, Android mínimo 24 e iOS mínimo 15; comprobar comportamiento real en Keychain/Keystore, accesibilidad, respaldo, reinstalación, errores y licencia. Almacenar solo credenciales necesarias. Android Keystore protege claves; el mecanismo para proteger los valores debe ser provisto por la biblioteca, no asumirse. En web, definir por separado una estrategia viable con backend, cookies seguras y protección CSRF donde corresponda; no prometer equivalencia con almacenamiento nativo.
2. **Lectura y migración versionada.** Inventariar todas las copias legadas y consumidores; establecer precedencia para versiones de token inconsistentes, barrera de inicialización y un único proveedor de sesión. En instalaciones de prueba, copiar al almacén seguro, comprobar lectura sin registrar secretos y solo entonces limpiar copias antiguas verificadas. Registrar estado/versiones sin tokens. No migrar información personal que no sea necesaria.
3. **Fallos, cierre y reversión.** Ante fallo de escritura/lectura o credenciales inconsistentes, no marcar migración completa ni eliminar la única copia; impedir una sesión aparentemente válida y ofrecer reautenticación segura. Coordinar logout, revocación y eliminación local sin permitir que una operación asíncrona restaure una sesión cerrada. La reversión de versión puede requerir reautenticación: no copiar secretos de vuelta a almacenamiento inseguro ni prometer rollback automático.
4. **Compatibilidad y despliegue.** Probar actualización y reinstalación con cuentas sintéticas, interrupciones entre pasos, almacenamiento inaccesible, renovación y peticiones concurrentes, logout durante inicialización, usuario sin sesión y modo web. No activar cifrado SQLite por bandera ni cambiar datos existentes a ciegas; coordinar artefactos nativos y sincronización Capacitor solo tras autorización.
5. **Popup seguro.** Sustituir interpolación de datos no confiables por nodos DOM construidos con `textContent` y `setDOMContent()`; validar explícitamente esquemas y tipos permitidos de imágenes, añadir fallback sin handlers inline y conservar clases/acción de perfil. Revisar por separado los llamadores del popup genérico y conservar su comportamiento legítimo.
6. **Pruebas de aceptación.** Unitarias con entradas sintéticas de texto/atributos maliciosos, URLs no permitidas y fallback, más navegación y regresión visual. Para sesiones: login, refresh, reingreso, logout, fallo de almacenamiento y actualización/retroceso en dispositivos de prueba iOS y Android. Inspeccionar que no queden credenciales persistidas en ubicaciones antiguas tras migración exitosa y que no aparezcan en logs. Los mocks no sustituyen pruebas nativas reales.

**Puerta de salida:** revisión de seguridad, pruebas release con datos sintéticos en Android/iOS y validación de limpieza y rollback. Sin estos elementos, ni la fase 1A ni la 1B se declaran aceptadas. Referencias consultadas el 28 de diciembre de 2026: [Keychain de Apple](https://developer.apple.com/documentation/security/keychain-services), [Android Keystore](https://developer.android.com/privacy-and-security/keystore) y [Popup de MapLibre](https://maplibre.org/maplibre-gl-js/docs/API/classes/Popup/).

### Implementación parcial autorizada — 28 de diciembre de 2026

- El popup de proveedor en [map.service.ts](src/app/core/services/map.service.ts) utiliza nodos DOM con texto en lugar de interpolar datos en HTML; la acción de ver perfil se conserva y el avatar acepta URLs HTTP/HTTPS sin credenciales o imágenes raster base64, con imagen alternativa. El popup de ubicación también usa nodos DOM. Las restricciones de imágenes deben validarse frente a los formatos realmente utilizados.
- Se incorporó una [evaluación pura de copias legadas](src/app/core/storage/legacy-credential-assessment.ts), probada con valores sintéticos: detecta divergencias sin devolver los secretos. **No está conectada al inicio de sesión, no lee almacenamiento y no migra credenciales.** La coherencia no demuestra vigencia ni pertenencia de las credenciales.
- Evaluación de biblioteca: la documentación de [Aparajita Secure Storage 7.1.6](https://github.com/aparajita/capacitor-secure-storage/tree/v7.1.6) declara compatibilidad con Capacitor 7, iOS mínimo 14 y Android API 23; describe Keychain en iOS y protección de preferencias con Android Keystore. Su implementación web usa localStorage y el propio proyecto no la recomienda para producción. La posible persistencia en Keychain tras reinstalar exige una política explícita. No se instaló, integró ni probó el plugin en dispositivos.
- **Pendiente:** diseñar y aprobar integración completa de sesión, seleccionar biblioteca tras revisión, validar funcionalidades y formatos de avatar, y ejecutar las pruebas nativas con datos sintéticos antes de cualquier migración. No se alteró SQLite, configuración nativa ni almacenamiento de sesiones.
- **Validación local:** 26 pruebas focalizadas correctas, compilación Angular de producción aislada y comprobación de tipos correctas, con advertencias existentes. No se realizó validación visual o en dispositivos del popup, ni pruebas de migración real.

**Preparación adicional:** se añadió [NativeCredentialVault](src/app/core/storage/native-credential-vault.ts), un adaptador versionado y desconectado de la aplicación que rechaza web, no sincroniza iCloud por operación y limita los errores del proveedor. Sus pruebas simulan iOS, Android, datos corruptos y fallos; no prueban Keychain ni Keystore reales. No se instaló un plugin ni se conectó el adaptador a autenticación, y no se ejecutó ninguna migración.

**Validación:** 31 pruebas focalizadas correctas, compilación Angular aislada y tipos correctos, con las advertencias previas. El adaptador desconectado no está incluido en el flujo de producción ni cambia la seguridad efectiva de las sesiones. Para terminar la fase quedan pendientes integración y limpieza coordinada de todas las copias de sesión, validación de logout/refresh y carreras, pruebas reales en dispositivos con cuentas sintéticas, revisión del plugin, y aceptación de logs release. Cualquier activación que migre sesiones existentes requiere autorización separada y plan de reversión.

**Integración preparada, no activada:** se instaló `@aparajita/capacitor-secure-storage` 7.1.6 y se conectó su carga diferida a [native-credential-integration.ts](src/app/core/storage/native-credential-integration.ts), con bandera desactivada por defecto y rechazo de plataformas o plugin no disponibles. No hay integración de esa fábrica con login, refresh, logout o restauración de sesión; el código sigue utilizando el almacenamiento anterior y no se migraron datos. No se sincronizaron proyectos nativos, por lo que el plugin aún no está incorporado en binarios Android/iOS.

- **Validación:** 36 pruebas focalizadas correctas con puertos simulados; `ng build` aislado y comprobación de tipos correctos. Las pruebas no validan el plugin nativo ni el ciclo real de sesión. La instalación omitió scripts y reportó 93 avisos en el árbol total de dependencias; se requiere evaluación de aplicabilidad, no se ha atribuido cada aviso al plugin ni a producción.
- **Bloqueos para terminar:** integrar ciclo de sesión y migración segura con sus pruebas, acordar activación y reversión, sincronizar y probar el plugin en builds nativos autorizados, comprobar limpieza real, revisar logs release y aceptar la fase. No activar únicamente cambiando la bandera: la integración de sesión aún no existe.

**Coordinación preparada:** [secure-session-coordinator.ts](src/app/core/storage/secure-session-coordinator.ts) contiene un flujo aislado de restauración, login, refresh y logout sobre un almacén inyectado. Serializa operaciones locales, comparte renovaciones simultáneas y descarta resultados tardíos tras logout; pruebas simuladas cubren fallos y concurrencia. Se conecta a la fábrica nativa mediante apertura explícita, pero **no está conectado al `AuthService` ni al interceptor de la aplicación** y la bandera sigue desactivada. No se lee ni migra almacenamiento legado.

- **Validación:** 45 pruebas focalizadas correctas, compilación aislada y comprobación de tipos correctas, con advertencias existentes. Son pruebas simuladas; no demuestran durabilidad en fallos de proceso ni revocación en servidor. La barrera de limpieza del coordinador es solo en memoria: resolver recuperación tras reinicio antes de integrarlo.
- **Pendiente para finalizar fase 1:** integración real con login, inicio, refresh y logout y persistencia de estado de recuperación; migración y eliminación verificadas de copias legadas; pruebas de dispositivos y logs release. Se mantiene la prohibición de migración automática hasta autorización específica y pruebas de reversión. No se ejecutó despliegue, sincronización nativa ni migración real.

**Decisión de producto:** el usuario eligió solicitar un nuevo inicio de sesión en lugar de migrar las credenciales de las sesiones existentes. Esta decisión no activa el flujo ni autoriza cerrar sesiones reales o desplegar.

**Actualización de integración local — 28 de diciembre de 2026:** se implementó en la rama candidata la ruta opt-in de sesión nativa con Aparajita Secure Storage 7.1.6: restauración previa a guards/requests, login/refresh/logout serializados, limpieza de copias conocidas, marcador de reautenticación, sanitización de objetos de usuario/perfil, y flag `enableSecureSessionStorage` aún desactivado en ambos environments. La opción de Keychain de las credenciales es `whenUnlockedThisDeviceOnly` y no se sincroniza con iCloud. Se añadieron tests de integración simulada de AuthService. La build productiva Angular se generó en directorio temporal.

- **Validación automatizada actual:** 47 tests focalizados pasan; `tsc --noEmit` y `git diff --check` pasan; build producción Angular pasa con advertencias existentes. Pruebas usan dependencias/credenciales sintéticas; no validan backend.
- **Android:** la prueba previa del plugin con valor sintético emitió first-pass y restart-pass en AVD aislado; no verificó login de la app integrada.
- **iOS pendiente/bloqueante:** el bundle de prueba sin firma carga WebView y llama al plugin, pero Keychain `remove` falla con OSStatus `-34018`. No hay identidad de firma local y el entitlement de Keychain no se pudo comprobar. No se puede afirmar que Keychain funciona; no activar el flag. Se requiere build debug firmada por equipo con entitlement adecuado, ejecutada en simulador/dispositivo aislado.
- La build iOS de prueba temporal es no firmada y no representa un artefacto distribuible. Proyectos nativos originales, datos reales, consola y backend no fueron modificados; no se hizo push, deploy ni publicación en esta continuación. Hay cambios locales pendientes que permanecen sin stage/commit.

**Decisión de salida:** integración de código local terminada y pruebas automatizadas verdes; fase de seguridad NO aceptada hasta cerrar validación nativa iOS (y repetir Android sobre el binario integrado), revisar logs release y aprobar activación. Mantener el flag apagado.

## 17. Fase 2 — análisis inicial local

**Estado:** iniciada en modo de análisis; sin implementación ni despliegue. La validación firmada de Keychain de la fase 1 permanece pendiente y el flag seguro sigue desactivado. El análisis se limita al código local, no acredita el estado de producción ni de la base de datos.

- Las ramas observadas de los repositorios hermanos son `pre-produccion` en backend y `new-designed` en web; sus árboles no mostraron cambios locales en esta comprobación.
- En las rutas de código y migraciones consultadas no se identificó un sistema de bloqueo personal entre usuarios. La suspensión administrativa y las palabras bloqueadas no sustituyen ese mecanismo. La búsqueda no demuestra que la base de datos desplegada carezca de tablas o endpoints adicionales.
- Ya existe infraestructura de denuncias en [report.service.ts](src/app/core/services/report.service.ts) y un botón en [provider-info.page.html](src/app/features/client/pages/provider-info/provider-info.page.html). Su funcionamiento real y el proceso de moderación requieren pruebas y verificación operativa.
- **Riesgo de identidad a resolver:** el botón de denuncia de ese perfil pasa `provider.id` como ID de usuario, pero [provider-info.page.ts](src/app/features/client/pages/provider-info/provider-info.page.ts) construye ese objeto a partir de un servicio y expone `provider_id` y `user_id` por separado. El modelo backend también distingue `providers.id` y `providers.user_id`. Antes de modificarlo debe confirmarse el contrato del endpoint y probar los casos con identificadores diferentes; no asumir que estos IDs coinciden.
- La API de chat local usa `current_user.id` para cliente y `provider_id` para proveedor, resolviendo el participante real mediante `provider.user_id`. La autorización del bloqueo debe operar sobre IDs de usuario canónicos, cubrir creación y envío por HTTP y WebSocket y considerar caché y conexiones abiertas; no basta con ocultar botones en el cliente.
- En [chat.page.html](src/app/features/chat/chat.page.html) existe un botón de menú sin acción visible para denuncia o bloqueo en la plantilla revisada. Deben verificarse también las demás pantallas de chat y la web antes de definir la cobertura final.

**Puerta de diseño para fase 2:** acordar qué interacciones son bidireccionales, qué ocurre con conversaciones históricas, reservas y notificaciones, si se informa al usuario bloqueado y cómo se desbloquea. A partir de esas decisiones se definirá el contrato backend/web/móvil, la migración reversible y las pruebas con dos usuarios sintéticos en un entorno aislado. No se conectó a bases de datos ni se alteraron los repositorios hermanos.

**Continuación aprobada — estado observado:** el usuario aprobó impedir mensajes en ambos sentidos, conservar historial y reservas, no notificar el bloqueo y permitir desbloquear. En el repositorio backend local ya existe una implementación de bloqueo personal versionada; en móvil y web existen cambios locales de interfaz y servicios pendientes de commit. Esta actualización no acredita que estén desplegados ni que la migración esté aplicada.

- Se corrigió en backend una comprobación de bloqueo inalcanzable que permitía evaluar premium y consumir cupo antes de rechazar una conversación. Se agregó una regresión que primero reprodujo el fallo y después pasó con la corrección.
- **Pruebas locales:** cinco casos backend con SQLite en memoria y mocks; 14 casos móviles de bloqueo/chat; ocho casos web de identidad y chat; además, 19 casos móviles al incluir guards de autenticación. Estas pruebas no validan locks de PostgreSQL, concurrencia real ni el despliegue. TypeScript web compiló sin errores.
- Se corrigió además una redirección del guard de autenticación al propio login que podía provocar un bucle durante la reautenticación; la prueba correspondiente valida que el usuario no autenticado pueda abrir esa pantalla.
- **Pendiente:** validación de migración y rollback en PostgreSQL desechable autorizado; carreras de bloqueo frente a envío/notificaciones y múltiples procesos; paridad web/móvil, lista de desbloqueo, denuncia y moderación con dos usuarios sintéticos; despliegue coordinado solo con aprobación. Hay otros módulos de conversación presentes en el repositorio cuyo montaje y uso futuro deben verificarse antes de asegurar cobertura total.
- No se ejecutó migración ni se consultó producción. La validación firmada de Keychain sigue pendiente y la bandera de almacenamiento seguro permanece desactivada.

**Continuación de denuncias — pruebas locales:**

- Una prueba reprodujo dos envíos al invocar el modal dos veces durante la validación asíncrona; se impidió el reingreso. También se evita enviar tras cancelar o destruir el modal durante esa validación. Se eliminó un comentario que afirmaba, sin evidencia, que el backend filtra la descripción al persistir. Si la validación de contenido falla, se mantiene el comportamiento previo de permitir el envío; esto no acredita que el backend filtre la descripción.
- Se añadieron pruebas simuladas del servicio de denuncias y del modal, incluyendo bloqueo por filtro, cancelación, destrucción y errores 400/429. En conjunto con bloqueo, identidad, chat y guards pasaron 30 pruebas móviles. La compilación de producción pasó con advertencias de presupuestos y dependencias; `git diff --check` pasó en los tres repositorios. No son pruebas integradas ni de moderación real.
- **Riesgo abierto de integridad de moderación:** en el código local revisado, la creación del reporte acepta el identificador de entidad y el de usuario reportado suministrados por el cliente sin comprobar allí su correspondencia; una acción de revisión utiliza el usuario reportado almacenado. Hay que definir y validar en servidor la existencia, titularidad y autorización para cada tipo de entidad antes de considerar seguro el flujo de moderación, incluyendo datos históricos. Las comprobaciones de duplicados y límite diario tampoco se han acreditado bajo concurrencia.
- Pendientes adicionales: verificar que las rutas estáticas de reportes, incluida la de estadísticas, no queden ocultas por rutas dinámicas; comprobar cancelación y autorización de reportes en servidor; validar flujos completos en web y móvil con dos usuarios sintéticos. Se mantienen pendientes PostgreSQL desechable autorizado, carreras de notificación y pruebas nativas firmadas. No se conectó a datos reales ni se hizo despliegue.

**Bloqueo de prueba iOS firmada:** en el equipo actual `security find-identity -v -p codesigning` informa **0 identidades válidas**. Hay un perfil de aprovisionamiento local, pero no una identidad de firma con clave privada utilizable; por ello no se puede generar la build firmada solicitada ni verificar el entitlement Keychain. No se intentó cambiar certificados, cuenta Apple ni configuración de consola. Para continuar, el responsable de firma debe instalar en el llavero local un certificado Apple Development con su clave privada y un perfil de aprovisionamiento válido para el bundle aislado de prueba; luego se puede reconstruir únicamente en el simulador temporal y repetir el probe sintético. No compartir certificados, claves ni contraseñas por chat.

## 16. Estado de integración AuthService y verificación final — 28 de diciembre de 2026

Las entradas previas describen el estado antes de conectar el flujo y se conservan como historial. Estado vigente:

- AuthService, StorageService, guards, login, interceptores y StateService ahora están conectados a la ruta opt-in de vault nativo; la restauración bloquea las rutas y solicitudes hasta resolver el estado. Login y refresh persisten en el vault; logout espera limpieza y evita una respuesta refresh tardía. Los modelos expuestos de usuario/perfil omiten refresh token y el perfil persistido no conserva access token.
- La limpieza abarca `token`, `auth_*`, `user_data`, `user_profile`, `provider_services`, `app-state.token`, fallbacks SQLite conocidos y claves user_* de StorageService. Si falla la limpieza nativa, el modo permanece no autenticado/cerrado. Sesiones previas se invalidan y el login ofrece reautenticación; no hay migración automática.
- El vault marca credenciales con `whenUnlockedThisDeviceOnly` en iOS (sin iCloud); Android almacena con el plugin de AES-GCM/Keystore. `enableSecureSessionStorage` sigue `false` en ambos environments.
- **Pruebas:** 47 unitarias focalizadas pasan; `tsc --noEmit`, `git diff --check` y build producción Angular a `/tmp/bapp-phase1-validation-final-2` pasan. Tests usan dependencias/credenciales sintéticas; no validan backend.
- **Android:** la prueba previa del plugin con valor sintético emitió first-pass y restart-pass en AVD aislado; no verificó login de la app integrada.
- **iOS pendiente/bloqueante:** el bundle de prueba sin firma carga WebView y llama al plugin, pero Keychain `remove` falla con OSStatus `-34018`. No hay identidad de firma local y el entitlement de Keychain no se pudo comprobar. No se puede afirmar que Keychain funciona; no activar el flag. Se requiere build debug firmada por equipo con entitlement adecuado, ejecutada en simulador/dispositivo aislado.
- La build iOS de prueba temporal es no firmada y no representa un artefacto distribuible. Proyectos nativos originales, datos reales, consola y backend no fueron modificados; no se hizo push, deploy ni publicación en esta continuación. Hay cambios locales pendientes que permanecen sin stage/commit.

**Decisión de salida:** integración de código local terminada y pruebas automatizadas verdes; fase de seguridad NO aceptada hasta cerrar validación nativa iOS (y repetir Android sobre el binario integrado), revisar logs release y aprobar activación. Mantener el flag apagado.
