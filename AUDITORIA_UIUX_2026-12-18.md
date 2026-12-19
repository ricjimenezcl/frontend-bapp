# Auditoría visual BAPP — 18 de diciembre de 2026

## Avance posterior: autenticación y componentes

- Se armonizaron los campos, botones principales y botones sociales propios de la página de acceso y el modal, conservando eventos, validaciones y rutas. El botón de Google administrado por el proveedor externo conserva su representación propia.
- Se ajustaron estados semánticos, acentos y tipografía en pantallas de autenticación, cliente, proveedor y varios componentes compartidos. Se conservaron las hojas y cambios preexistentes; no se modificaron TypeScript ni rutas durante esta fase.
- Validación en Chrome: siete rutas públicas a 320, 375, 768 y 1024 px sin errores JavaScript de página ni desbordamiento horizontal detectado en documento y scroll principal. Ambos destinos invitados se comprobaron a 375 px. Los botones del modal se comprobaron en login y registro de ambos roles, incluidos los dos pasos del proveedor, mediante estados preparados para la prueba; esto no reemplaza una prueba de registro real.
- El hallazgo anterior de botones duplicados en el registro fue corregido posteriormente: cada paso presenta una sola acción primaria.
- El conteo textual actual identifica 34 hojas SCSS con hexadecimales y 11 con amarillo heredado en RGB. Incluye comentarios, marcas y código potencialmente no utilizado; no demuestra errores por sí mismo.
- Pendientes: evaluación visual completa de estados autenticados, modales y dispositivos nativos, pruebas de contraste y lector de pantalla. No se afirma que todas las pantallas estén homogeneizadas o verificadas.

## Alcance y restricciones

Se revisaron la configuración, los tokens globales y el inventario de 62 hojas SCSS y 61 plantillas de `src/app`, con análisis de estilos de autenticación, cliente, proveedor y componentes compartidos. El inventario es estático: no equivale a una revisión visual o funcional de todos los estados de las pantallas.

No se modificaron TypeScript, rutas, controladores ni `src/theme/variables.scss` durante esta auditoría. Los cambios de esos tipos ya presentes corresponden a trabajo anterior.

## Plan de homogeneización por fases

El inventario es un punto de partida, no una certificación visual de todas las pantallas. Cada fase requiere revisar plantillas, estados, estilos realmente cargados y comprobaciones responsive antes de considerarla completa. No se modificarán funcionalidades ni navegación.

1. **Perfiles — implementación realizada, fase en curso para validar.** Los dos templates ahora usan botones, cards, menú y tipografía del design system existente; el proveedor se alineó responsivamente al cliente. Los iconos visibles de ambos perfiles se migraron al componente Iconify que ya existía. No se crearon hojas de diseño nuevas. Autorización explícita de TS aplicada únicamente a imports del componente en ambas páginas y al mapa de glifos del wrapper. En Chrome se comprobó a 320, 375, 768 y 1024 px: 19/19 y 23/23 iconos renderizan SVG, botón, tarjeta y menú visibles, scroll vertical y sin desbordamiento horizontal. Sesión y datos simulados, sin validar backend ni compra real.
2. **Acceso, formularios y registro — en curso.** Se migraron los iconos explícitos del login, modal de acceso y registros de cliente y proveedor al componente Iconify existente. Los registros reutilizan superficies, tipografía y controles del tema; se mantuvieron condiciones, acciones y rutas. Se corrigió la superposición que impedía pulsar el ojo de contraseña en login. En Chrome, a 320, 375, 768 y 1024 px, se verificaron los registros sin desbordamiento horizontal, sus iconos renderizados y los dos controles de contraseña en ambos sentidos; el envío permanece deshabilitado con formulario vacío. El modal se comprobó en modo login a esos anchos y sin solapamiento de iconos con campos. Pendientes: envío real, errores, carga, cámara, autocompletado y revisión visual detallada de todos los estados. Las pruebas previas del modal en el puerto 4201 pueden usar una instancia antigua y no se consideran validación de estos últimos cambios.

	**Continuación:** recuperación de contraseña, nueva contraseña y aceptación de términos se alinearon a superficies, campos e iconos existentes, conservando formularios y navegación. En Chrome se comprobaron a 320, 375, 768 y 1024 px: iconos renderizados, ausencia de desbordamiento horizontal detectado y acción inicialmente deshabilitada. Se verificaron los dos controles de visibilidad de contraseña, el mensaje de correo inválido y que aceptar términos habilita la acción, sin enviar datos al backend. Siguen pendientes los envíos reales, respuestas de error y dispositivos nativos.

	**Bienvenida y verificación de correo:** se migraron los iconos explícitos al wrapper existente y se sustituyeron el fondo y acentos heredados por tokens ya definidos. En Chrome se comprobó el selector de invitado y los estados de carga, éxito, vencimiento y error a 320, 375, 768 y 1024 px, sin desbordamiento horizontal detectado. Los estados de correo se prepararon mediante simulación; no se verificó un token real ni la respuesta del backend.
3. **Navegación y pantallas principales — pendiente.** Auditar tabs, inicio, categorías, tarjetas, listas y estados vacíos, incluyendo invitado y usuario autenticado.
4. **Servicios, reservas y conversaciones — pendiente.** Revisar listados, detalle, estados de reserva, mapas, chat y desbordamientos en contenido desplazable.
5. **Modales y componentes compartidos — pendiente.** Revisar presentación inline y dinámica, superposiciones, formularios, tamaños y accesibilidad sin activar masivamente estilos globales antiguos.
6. **Validación transversal — pendiente.** Contraste, teclado, lector de pantalla, responsive, safe areas, iOS/Android y regresiones funcionales con datos reales. Ejecutar compilación tras cada fase.

## Hallazgos y acciones

1. **Variables de diseño sin definición**. Reservas, chat, formularios y modales usaban nombres de tokens sin valor, con declaraciones CSS ignoradas o fallbacks heterogéneos. Se añadieron alias a los tokens existentes en `src/theme/_compatibility-tokens.scss`. Una búsqueda textual posterior no encontró referencias `var(--bapp-...)` sin una declaración textual en el código fuente; esto no prueba su alcance o resolución en todos los componentes.
2. **Colores heredados en reservas**. Se alinearon el estado pendiente y el icono de servicio entre cliente y proveedor con los tokens semánticos del sistema.
3. **Bienvenida**. Se corrigió el contraste del subtítulo y del texto alternativo del logotipo y se sustituyeron acentos heredados por tokens existentes.
4. **Fuente en bandeja de cliente**. Se sustituyó una familia distinta por la familia tipográfica BAPP.
5. **MapLibre**. Se restauró la hoja global requerida por la biblioteca, presente en la rama de referencia y utilizada por el servicio de mapas. Los mapas no se validaron integralmente en esta auditoría.
6. **Tailwind**. El proyecto no tiene dependencia ni configuración de Tailwind; sus directivas residuales no generaban utilidades. Se retiraron esas directivas inactivas. No se instaló Tailwind ni se activó su preflight, para evitar una alteración global imprevista de los componentes Ionic.

## Deuda pendiente

- 36 de las 62 hojas de componentes contienen al menos un color hexadecimal y 23 contienen al menos un uso del amarillo heredado en RGB. Los conteos son textuales e incluyen código que puede estar comentado o no vinculado. Cada caso requiere revisión semántica y visual antes de reemplazarlo; algunos colores corresponden a estados, marcas o contrastes específicos.
- Las hojas globales `src/theme/bapp-ui.scss` y `src/theme/bapp-layout.scss` no importan las hojas de componentes a las que aluden sus comentarios. Conectarlas masivamente puede cambiar la cascada y las dimensiones de formularios, botones y tarjetas; revisar y migrar componente por componente.
- Faltan validaciones de vistas autenticadas, modales y formularios con datos reales, accesibilidad, contraste completo, navegación por teclado y dispositivos iOS/Android. No se certifica homogeneidad completa ni ausencia de regresiones en todas las rutas.
- La compilación informa advertencias de presupuesto de tamaño y dependencias CommonJS.
- La compilación también advierte que no localiza la hoja `/fontawesome/css/all.min.css`; requiere una revisión independiente de su configuración y de los iconos que dependen de ella.
- Las pruebas de iconos usan el wrapper local y comprueban renderizado SVG, no su fidelidad frente al catálogo oficial de Iconify. El icono integrado del control de contraseña de Ionic, marcas sociales e iconos dinámicos del backend requieren revisión separada.
- El design system existente no contiene estilos de valor/etiqueta de estadística específicos; en los perfiles se mapearon a utilidades de tipografía/icono ya existentes. La comprobación de browser confirmó geometría, no una revisión visual de contraste o estética.

## Validación efectuada

- `npx ng build`: compilación correcta, con advertencias.
- Tras la migración de perfiles: build correcto; persisten avisos existentes de presupuesto general, dependencias CommonJS, hoja Font Awesome ausente y reglas Ionic. Las hojas de perfiles quedan sobre el presupuesto configurado, pero por debajo del umbral que provoca error de build.
- Navegación invitada cliente y proveedor: comprobada en Chrome a 320, 375, 768 y 1024 px; ambas rutas y el ocultamiento de bienvenida son correctos, sin errores JavaScript de página detectados. La medición del ancho del documento no sustituye la revisión de desbordamientos dentro de cada `ion-content`.
- Pruebas unitarias de bienvenida: los 8 casos se ejecutaron sin fallos de aserción, pero Karma perdió la conexión con Chrome al finalizar y el comando terminó con error; no se considera una ejecución satisfactoria de la suite.