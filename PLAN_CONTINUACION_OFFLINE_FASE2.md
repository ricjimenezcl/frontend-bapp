# Plan de continuación offline — Fase 2

**Fecha:** 28 de diciembre de 2026
**Objetivo:** aprovechar el bloqueo de Render/VPN sin perder tiempo y dejar la Fase 2 lista para migración, integración y publicación.

## 1. Principios

- No acceder ni escribir a Render, PostgreSQL de producción, cuentas reales ni consolas.
- No modificar archivos `.ts` ni `src/theme/variables.scss`.
- Mantener cambios locales separados por repositorio y no mezclar commits.
- Toda validación usa SQLite, mocks, datos sintéticos o artefactos temporales.

## 2. Trabajos inmediatos

### Lote A — Backend de denuncias y moderación

1. Crear pruebas aisladas específicas para las cuatro resoluciones:
   - Usuario.
   - Reseña.
   - Servicio.
   - Mensaje de chat.
2. Cubrir rechazos:
   - Entidad inexistente.
   - Reporte propio.
   - Identificador reportado inconsistente.
   - Tipo de entidad inválido.
3. Revisar control de roles en creación, revisión, cancelación y estadísticas.
4. Revisar autorización por usuario reportante y moderador sin ejecutar datos reales.
5. Ejecutar:
   - `python3 -m pytest -q tests/test_phase2_blocks_isolated.py`
   - `python3 -m compileall -q app/services/report_service.py tests/test_phase2_blocks_isolated.py`
   - `git diff --check`

**Salida:** suite backend verde y matriz de casos negativos documentada.

### Lote B — Contrato de bloqueo

1. Verificar idempotencia y unicidad de pares bloqueador/bloqueado.
2. Confirmar reglas de autores bloqueo propio y usuario inexistente.
3. Auditar todos los puntos que llaman `require_available` o `conversation_participants`.
4. Confirmar que chat HTTP, WebSocket y reservas conservan el historial acordado.
5. Revisar que WebSocket no haga broadcast después de bloquear.
6. Ejecutar la suite aislada existente y conservar el conteo exacto de casos.

**Salida:** matriz HTTP/WebSocket/REST revisada y sin pendientes locales conocidos.

### Lote C — Paridad móvil

1. Mantener bloqueo en perfil y chat con identidad de usuario canónica.
2. Verificar estados: consulta, bloqueado, desbloqueado, error y cancelación.
3. Revisar que invitados no vean acciones personales.
4. Confirmar que el chat muestra `CHAT_UNAVAILABLE` sin revelar datos privados.
5. Ejecutar las pruebas focalizadas existentes de bloqueo, identidad, chat y denuncias.
6. Ejecutar build Angular aislada de producción.

**Salida:** pruebas móviles verdes y build reproducible en `/tmp`.

### Lote D — Paridad web

1. Reusar el contrato de `/blocks` y `/reports` del backend.
2. Validar identidad de usuario actual y objetivo antes de mostrar acciones.
3. Confirmar confirmación al bloquear y reversión al desbloquear.
4. Revisar accesibilidad de botones, mensajes de error y reintento.
5. Ejecutar las pruebas focalizadas web.
6. Ejecutar build Angular web aislada de producción.

**Salida:** paridad web documentada y builds reproducibles.

## 3. Riesgos a resolver sin red

- Ausencia de evidencia en PostgreSQL real.
- Ausencia de pruebas de concurrencia y locks de filas.
- Ausencia de migración/rollback ejecutados.
- Ausencia de pruebas con dos usuarios sintéticos.
- Ausencia de moderación operativa con texto e imágenes.
- Ausencia de validación nativa iOS firmada.
- Estado real de Render desconocido mientras haya bloqueo de acceso.

## 4. Evidencia a dejar preparada

- Commit y rama de backend, móvil y web.
- Conteo exacto de pruebas aprobadas.
- Resultado de builds móvil/web.
- Diff limpio con `git diff --check`.
- Migraciones hacia arriba y hacia abajo revisadas.
- Lista de rutas HTTP/WebSocket cubiertas.
- Matriz de casos aprobados y pendientes.

## 5. Pausa obligatoria

No continuar con despliegue ni migración hasta contar con:

1. Acceso autorizado a Render/PostgreSQL desechable.
2. Confirmación explícita para aplicar `phase2_user_blocks_up.sql`.
3. Entorno aislado con usuarios sintéticos.
4. Responsable de moderación disponible.
5. Revisión y aprobación del plan de rollback.

## 6. Cuando Render vuelva

1. Confirmar commit desplegado y salud del backend sin escribir datos.
2. Validar que la migración no exista o aplicarla una sola vez en entorno desechable.
3. Ejecutar pruebas de bloqueo con dos usuarios sintéticos.
4. Ejecutar rollback de migración en la base desechable.
5. Restaurar el entorno y repetir pruebas.
6. Ejecutar Playwright con API interceptada.
7. Preparar paquete de evidencia y decisión go/no-go.

## 7. Criterio de finalización offline

La preparación offline se considera cerrada cuando:

- Backend, móvil y web tienen suites focalizadas verdes.
- Builds móvil y web pasan.
- Las migraciones están revisadas y tienen rollback documentado.
- No existen conflictos de ruta conocidos.
- No hay cambios no revisados ni secretos expuestos.
- Todos los pendientes externos están registrados con responsable y aprobación requerida.

## 8. Implementación web completada

- Se corrigió `provider-info.component.ts` para denunciar con `provider().user_id` como ID canónico.
- Se impide reportar el propio perfil cuando el usuario actual coincide con el proveedor reportado.
- Se validó el archivo sin errores de TypeScript.
- 6 pruebas focalizadas web de bloqueo y denuncias pasan.
- Build web de producción pasa; artefacto aislado en `/tmp/bapp-web-phase2-validation-final`.
- El cambio está pendiente de integración real con backend y cuentas sintéticas.
