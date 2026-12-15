# Guía de Estilos Figma — BAPP Frontend

## Implementación completada

Se han implementado **todos los estilos del diseño Figma** en el proyecto. Esta guía documenta los nuevos estilos, gradientes, componentes y clases CSS/SCSS disponibles.

---

## 📊 Tabla de Contenidos

1. [Gradientes Disponibles](#gradientes-disponibles)
2. [Colores del Sistema](#colores-del-sistema)
3. [Componentes SCSS](#componentes-scss)
4. [Clases CSS](#clases-css)
5. [Ejemplos de Uso](#ejemplos-de-uso)

---

## Gradientes Disponibles

### Variables CSS (en `variables.scss`)

```scss
--bapp-gradient-primary:        linear-gradient(135deg, #FFA05C 0%, #F06500 100%);
--bapp-gradient-primary-alt:    linear-gradient(180deg, #FFA05C 0%, #F06500 100%);
--bapp-gradient-primary-radial: radial-gradient(circle at center, #EA8945 0%, #161512 100%);

--bapp-gradient-bg-dark:        linear-gradient(135deg, #353A40 0%, #121416 100%);
--bapp-gradient-bg-darker:      linear-gradient(135deg, #32383E 0%, #17191C 100%);

--bapp-gradient-orange-white:   linear-gradient(135deg, #FFFFFF 0%, #CD5B0A 100%);
--bapp-gradient-orange-black:   linear-gradient(180deg, #EA8945 0%, rgba(22, 21, 18, 0.71) 100%);
--bapp-gradient-orange-tinted:  linear-gradient(90deg, #FFA05C 0%, #F06500 100%);

--bapp-gradient-overlay-dark:   linear-gradient(180deg, rgba(80, 89, 98, 0.071) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0) 100%);
```

### Uso en HTML

```html
<!-- Usar con clases predefinidas -->
<button class="btn-primary">Botón con Gradiente</button>
<div class="card card-featured">Card Destacada con Gradiente</div>
<div class="card card-gradient-dark">Card con Gradiente Oscuro</div>
```

---

## Colores del Sistema

### Paleta Primaria (Naranja Figma)

| Variable | Valor | Descripción |
|----------|-------|-------------|
| `--bapp-color-primary` | `#FFA05C` | Naranja principal |
| `--bapp-color-primary-dark` | `#E88742` | Naranja oscuro (hover/active) |
| `--bapp-color-primary-light` | `#FFB78A` | Naranja claro (hover states) |

### Colores de Fondo

| Variable | Valor | Descripción |
|----------|-------|-------------|
| `--bapp-bg-base` | `#161512` | Fondo más profundo (Figma) |
| `--bapp-bg-page` | `#161512` | Fondo de páginas (ion-content) |
| `--bapp-bg-card` | `#27272A` | Cards nivel 1 |
| `--bapp-bg-card-raised` | `#3F3F46` | Cards elevadas/modals |
| `--bapp-bg-input` | `#27272A` | Inputs y selects |

---

## Componentes SCSS

Todos los componentes están disponibles en `src/theme/mixins.scss`.

### Botones con Gradiente

#### `@mixin btn-gradient-primary`
Botón principal con gradiente naranja.

```scss
button.btn-primary {
  @include btn-gradient-primary;
}
```

#### `@mixin btn-gradient-secondary`
Botón secundario con borde naranja.

```scss
button.btn-secondary {
  @include btn-gradient-secondary;
}
```

### Cards

#### `@mixin card-gradient-dark`
Card con gradiente gris oscuro.

```scss
.card {
  @include card-gradient-dark;
}
```

#### `@mixin featured-card`
Card destacada con gradiente radial (efecto 3D Figma).

```scss
.card.featured {
  @include featured-card;
}
```

#### `@mixin card-with-radial-overlay`
Card con overlay radial para efecto de profundidad.

```scss
.card.radial-overlay {
  @include card-with-radial-overlay;
}
```

### Componentes Especiales

#### `@mixin icon-button-gradient`
Botón circular FAB (Floating Action Button) con gradiente.

```scss
.btn-fab {
  @include icon-button-gradient;
}
```

#### `@mixin stat-box`
Box para mostrar estadísticas/métricas con gradiente.

```scss
.stat-box {
  @include stat-box;
}
```

#### `@mixin progress-gradient`
Barra de progreso con gradiente naranja.

```scss
.progress-bar {
  @include progress-gradient;
}
```

#### `@mixin badge-primary`
Badge/etiqueta con estilo naranja primario.

```scss
.badge-primary {
  @include badge-primary;
}
```

#### `@mixin badge-success`
Badge con estilo de éxito (verde).

```scss
.badge-success {
  @include badge-success;
}
```

#### `@mixin skeleton-gradient`
Efecto de carga con shimmer gradient.

```scss
.skeleton {
  @include skeleton-gradient;
}
```

---

## Clases CSS Disponibles

### Botones

```html
<!-- Botones con gradientes -->
<button class="btn-primary">Botón Primario (Gradiente)</button>
<button class="btn-secondary">Botón Secundario (Borde)</button>

<!-- Botones circulares FAB -->
<button class="fab">+</button>
<button class="btn-fab">Search</button>

<!-- Variantes de tamaño -->
<button class="btn-primary btn-sm">Pequeño</button>
<button class="btn-primary btn-lg">Grande</button>
<button class="btn-primary btn-full">Ancho Completo</button>

<!-- Pill buttons (nuevos) -->
<button class="pill-btn pill-primary">Pill Button</button>
```

### Cards

```html
<!-- Card con gradiente oscuro -->
<div class="card">Contenido de card</div>

<!-- Card destacada con gradiente radial -->
<div class="card card-featured">Featured Card</div>
<div class="card featured">Alternativa</div>

<!-- Card con overlay radial -->
<div class="card card-radial-overlay">Card con Radial Overlay</div>

<!-- Card con hover effect -->
<div class="card card-hover-effect">Card Interactiva</div>
```

### Stat Boxes

```html
<!-- Stat box individual -->
<div class="stat-box">
  <div class="stat-value">42</div>
  <div class="stat-label">Búsquedas</div>
</div>

<!-- Row de stats -->
<div class="stat-row">
  <div class="stat-item">
    <div class="stat-value">20</div>
    <div class="stat-label">Mensajes</div>
  </div>
  <div class="stat-item">
    <div class="stat-value">0</div>
    <div class="stat-label">Reservas</div>
  </div>
  <div class="stat-item">
    <div class="stat-value">3</div>
    <div class="stat-label">Búsquedas Hoy</div>
  </div>
</div>
```

### Badges/Etiquetas

```html
<span class="badge-primary">Destacado</span>
<span class="badge-success">Verificado</span>
<span class="badge-warning">Próximamente</span>
<span class="badge-danger">Cancelado</span>
```

### Skeleton Loading

```html
<div class="skeleton">
  <div class="skeleton-text"></div>
  <div class="skeleton-text"></div>
</div>

<!-- Skeleton avatar -->
<div class="skeleton-avatar"></div>
```

### Carousel/Slider Dots

```html
<div class="carousel-dots">
  <div class="dot active"></div>
  <div class="dot"></div>
  <div class="dot"></div>
</div>
```

### Glass Cards

```html
<div class="glass-card">
  Contenido con efecto glassmorphism
</div>
```

---

## Ejemplos de Uso

### Ejemplo 1: Botón Primario con Gradiente

```html
<button class="btn-primary">Crear Plan</button>
```

**Resultado:** Botón naranja con gradiente (#FFA05C → #F06500), sombra, y efecto hover que eleva el botón.

---

### Ejemplo 2: Card con Gradient y Hover Effect

```html
<div class="card card-hover-effect">
  <div class="card-header">
    <h3>Título de Card</h3>
  </div>
  <div class="card-content">
    <p>Contenido de la card con gradiente oscuro y efecto hover.</p>
  </div>
</div>
```

**Resultado:** Card con gradiente gris oscuro (#353A40 → #121416), elevación en hover, y efecto de sombra naranja.

---

### Ejemplo 3: Stats Dashboard

```html
<div class="stat-row">
  <div class="stat-item">
    <div class="stat-value">70%</div>
    <div class="stat-label">Progreso</div>
  </div>
  <div class="stat-item">
    <div class="stat-value">12</div>
    <div class="stat-label">Completado</div>
  </div>
  <div class="stat-item">
    <div class="stat-value">5</div>
    <div class="stat-label">Pendiente</div>
  </div>
</div>
```

**Resultado:** Tres stat boxes con gradiente oscuro, perfectos para dashboards.

---

### Ejemplo 4: Featured Hero Card

```html
<div class="card card-featured">
  <h2>¡Bienvenido!</h2>
  <p>Comienza tu próximo entrenamiento</p>
  <button class="btn-primary">Comenzar</button>
</div>
```

**Resultado:** Card con gradiente radial naranja (#EA8945 → #161512), efecto 3D, y sombra de resplandor.

---

### Ejemplo 5: FAB Button Circular

```html
<button class="fab">+</button>
```

**Resultado:** Botón circular (60x60px) con gradiente naranja y sombra, perfecto para acciones flotantes.

---

## Estructura de Archivos

```
src/theme/
├── variables.scss        ← Gradientes, colores, espacios, tipografía
├── mixins.scss           ← NUEVO: Mixins para componentes con gradientes
├── components.scss       ← Estilos de botones, cards, inputs
├── card.scss            ← Estilos específicos de cards
├── header.scss          ← Encabezados
├── tab-bar.scss         ← Barra de pestañas
├── typography.scss      ← Tipografía
├── bapp-ui.scss         ← UI utilities
└── bapp-layout.scss     ← Layouts y grillas
```

---

## Importación en Componentes

Los estilos están disponibles automáticamente en todo el proyecto. Para usar mixins en componentes individuales:

```scss
// En un archivo .component.scss
@import '../../theme/variables';
@import '../../theme/mixins';

.my-custom-component {
  @include btn-gradient-primary;
}
```

---

## Personalización

### Cambiar gradientes globalmente

Edita `src/theme/variables.scss`:

```scss
--bapp-gradient-primary: linear-gradient(135deg, #NEW_COLOR_1 0%, #NEW_COLOR_2 100%);
```

### Crear gradientes personalizados

En tu componente `.scss`:

```scss
.custom-gradient {
  background: linear-gradient(135deg, #FF6B6B 0%, #4ECDC4 100%);
}
```

---

## Efectos y Animaciones

Todos los componentes incluyen transiciones suaves:

- **Hover:** Elevación y cambio de sombra (120-200ms)
- **Active:** Escala 0.98 (100ms)
- **Focus:** Outline y shadow glow (200ms)

---

## Compatibilidad

✅ Ionic v8  
✅ Angular 18  
✅ Chrome/Safari/Firefox  
✅ iOS y Android (Capacitor)

---

## Notas Importantes

1. **No usar colores hex hardcodeados** — Usa variables CSS en su lugar
2. **No modificar variables.scss** — Es el sistema de diseño centralizado
3. **Reutilizar mixins** — Mantiene consistencia en toda la app
4. **Verificar con `ng build`** — Después de cambios en SCSS

---

## Contacto y Soporte

Si encuentras problemas con los estilos:

1. Verifica la importación de `variables.scss` y `mixins.scss`
2. Compila: `ng build`
3. Revisa que uses las clases correctas de la documentación

¡Disfruta del nuevo diseño Figma completamente implementado! 🚀
