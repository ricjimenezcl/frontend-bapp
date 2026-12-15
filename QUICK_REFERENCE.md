# ⚡ QUICK REFERENCE — Estilos Figma BAPP Frontend

## 🎨 Colores Figma

```css
--bapp-color-primary:    #FFA05C    /* Naranja */
--bapp-bg-base:          #161512    /* Negro profundo */
--bapp-bg-card:          #27272A    /* Card gris */
```

---

## 🔘 Botones - Clases Rápidas

| Clase | Resultado | Uso |
|-------|-----------|-----|
| `.btn-primary` | Botón naranja gradiente | Acciones principales |
| `.btn-secondary` | Botón borde naranja | Acciones secundarias |
| `.btn-sm` | Botón pequeño (36px) | Acciones menores |
| `.btn-lg` | Botón grande (56px) | Acciones destacadas |
| `.btn-full` | Ancho 100% | Formularios |
| `.fab` | Circular 60x60px | FAB flotantes |
| `.pill-btn` | Redondeado (pill) | Variante alternativa |

**Ejemplo:**
```html
<button class="btn-primary btn-lg btn-full">Crear Plan</button>
```

---

## 📦 Cards - Clases Rápidas

| Clase | Resultado | Uso |
|-------|-----------|-----|
| `.card` | Card con gradiente oscuro | Contenedor estándar |
| `.card-featured` | Card hero radial 3D | Sección destacada |
| `.card-gradient-dark` | Card con gradiente | Variante 1 |
| `.card-radial-overlay` | Card con overlay radial | Efecto profundidad |
| `.card-hover-effect` | Card elevada en hover | Interactiva |

**Ejemplo:**
```html
<div class="card card-hover-effect">
  <div class="card-header"><h3>Título</h3></div>
  <div class="card-content">Contenido aquí</div>
</div>
```

---

## 📊 Componentes Especiales

### Metric Cards (Figma Design) ⭐ NUEVO
```html
<!-- Metric Card Individual -->
<div class="metric-card">
  <div class="icon-badge">🔥</div>
  <h3 class="metric-title">Body weight</h3>
  <p class="metric-description">Input weight weekly...</p>
</div>

<!-- Metric Grid (responsive) -->
<div class="metrics-grid">
  <div class="metric-card">...</div>
  <div class="metric-card">...</div>
  <!-- Auto-wrap en mobile -->
</div>
```

### Icon Badge (Círculo naranja/negro) ⭐ NUEVO
```html
<div class="icon-badge">🔥</div>
<div class="icon-badge icon-badge-sm">🔥</div>
<div class="icon-badge icon-badge-lg">🔥</div>

<!-- Con variantes -->
<div class="icon-badge icon-badge-success">✓</div>
<div class="icon-badge icon-badge-warning">⚠</div>
<div class="icon-badge icon-badge-danger">✕</div>
```

### Tab Bar Mejorado (Figma Design) ⭐ NUEVO
```html
<ion-tab-bar>
  <ion-tab-button tab="home">
    <ion-icon name="home"></ion-icon>
  </ion-tab-button>
  <!-- ... otros tabs ... -->
</ion-tab-bar>

<!-- FAB Button Flotante -->
<button class="fab-tab-center">
  <ion-icon name="add"></ion-icon>
</button>
```

### Stat Box (Estadísticas)
```html
<div class="stat-box">
  <div class="stat-value">42</div>
  <div class="stat-label">Búsquedas</div>
</div>
```

### Stat Row (Fila de 3+ Stats)
```html
<div class="stat-row">
  <div class="stat-item">
    <div class="stat-value">20</div>
    <div class="stat-label">Mensajes</div>
  </div>
  <!-- Repetir... -->
</div>
```

### Badges
```html
<span class="badge badge-primary">Destacado</span>
<span class="badge badge-success">Verificado</span>
<span class="badge badge-warning">Próximamente</span>
<span class="badge badge-danger">Cancelado</span>
```

### Progress Bar
```html
<div class="progress-container">
  <div class="progress-fill" style="width: 70%;"></div>
</div>
```

### Skeleton (Loading)
```html
<div class="skeleton" style="height: 40px;"></div>
```

### Carousel Dots
```html
<div class="carousel-dots">
  <div class="dot active"></div>
  <div class="dot"></div>
  <div class="dot"></div>
</div>
```

---

## 🎨 Gradientes - Uso Directo

### En CSS
```css
background: var(--bapp-gradient-primary);         /* Naranja → Naranja oscuro */
background: var(--bapp-gradient-bg-dark);         /* Gris → Negro */
background: var(--bapp-gradient-primary-radial);  /* Radial naranja */
```

### En SCSS (Mixins)
```scss
@include btn-gradient-primary;      /* Botón gradiente */
@include card-gradient-dark;        /* Card gradiente */
@include featured-card;             /* Card hero radial */
@include icon-button-gradient;      /* FAB gradiente */
@include stat-box;                  /* Stat box */
@include badge-primary;             /* Badge naranja */
@include skeleton-gradient;         /* Skeleton shimmer */
```

---

## 🎯 Combinaciones Comunes

### "Crear Workout" (Como en Figma)
```html
<button class="btn-primary btn-lg btn-full">+ Crear nuevo plan</button>
```

### Card Hero/Featured
```html
<div class="card card-featured">
  <h2>¡Bienvenido!</h2>
  <p>Comienza tu próximo entrenamiento</p>
  <button class="btn-primary">Comenzar</button>
</div>
```

### Dashboard de Stats
```html
<div class="stat-row">
  <div class="stat-item"><div class="stat-value">70%</div><div class="stat-label">Progreso</div></div>
  <div class="stat-item"><div class="stat-value">12</div><div class="stat-label">Completado</div></div>
  <div class="stat-item"><div class="stat-value">5</div><div class="stat-label">Pendiente</div></div>
</div>
```

### Card Proveedor (Provider)
```html
<div class="card">
  <div class="card-header">
    <h3>Barbería y arreglo de barba</h3>
  </div>
  <div class="card-content">
    <p>Ofrezco servicio de Barbería...</p>
  </div>
  <div class="card-footer">
    <span class="badge badge-success">✓ Verificado</span>
    <span>⭐ 5.00 (0 reseñas)</span>
  </div>
</div>
```

---

## 📱 Responsive Notes

- `.btn-sm` = 36px height (mobile-friendly)
- `.btn-lg` = 56px height (easy to tap)
- `.stat-row` = Auto-wrap en mobile
- `.card` = Llena el contenedor parent
- `.fab` = Posición fixed recomendada

---

## ✅ Archivo de Referencia Completa

Ver `FIGMA_STYLES_GUIDE.md` para:
- Documentación detallada de todos los mixins
- Ejemplos de uso avanzado
- Personalización de gradientes
- Importación en componentes

---

## 🚀 TL;DR — Empezar ya!

1. **Usa las clases directamente en HTML:**
   ```html
   <button class="btn-primary">Mi Botón</button>
   <div class="card card-featured">Mi Card</div>
   ```

2. **En componentes .ts:**
   - Usa las clases en templates
   - No necesitas hacer nada especial

3. **En SCSS personalizado:**
   ```scss
   @import '../../theme/mixins';
   
   .my-class {
     @include btn-gradient-primary;
   }
   ```

4. **Verificar:**
   ```bash
   npm run build  # Sin errores ✅
   ```

---

**¡Los estilos Figma están completamente implementados y listos para usar! 🎉**
