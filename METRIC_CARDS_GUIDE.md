# 🎨 Nuevos Componentes Figma — Metric Cards y Tab Bar

## Componentes Agregados (14 de Diciembre 2026)

### 1️⃣ **Metric Cards** (Como en las imágenes)
Cards de estadísticas/métricas con gradiente naranja oscuro y icon badge circular.

```html
<!-- Metric Card Individual -->
<div class="metric-card">
  <div class="icon-badge">📊</div>
  <h3 class="metric-title">Body weight</h3>
  <p class="metric-description">Input weight weekly to track progress.</p>
  <div class="metric-value">150 lbs</div>
</div>
```

**Clases disponibles:**
- `.metric-card` — Card con gradiente naranja oscuro y efecto radial
- `.metric-title` — Título de la métrica
- `.metric-description` — Descripción
- `.metric-value` — Valor/resultado (opcional)

### 2️⃣ **Icon Badge** (Círculo negro con icono naranja)
Badges circulares con icono naranja, perfectos para métricas.

```html
<!-- Icon Badge Regular (56x56px) -->
<div class="icon-badge">🔥</div>

<!-- Icon Badge Pequeño (40x40px) -->
<div class="icon-badge icon-badge-sm">🔥</div>

<!-- Icon Badge Grande (72x72px) -->
<div class="icon-badge icon-badge-lg">🔥</div>

<!-- Con variantes de color -->
<div class="icon-badge icon-badge-success">✓</div>
<div class="icon-badge icon-badge-warning">⚠</div>
<div class="icon-badge icon-badge-danger">✕</div>
```

**Clases:**
- `.icon-badge` — Badge circular con icono naranja (56x56px)
- `.icon-badge-sm` — Pequeño (40x40px)
- `.icon-badge-lg` — Grande (72x72px)
- `.icon-badge-success` — Verde
- `.icon-badge-warning` — Naranja/Amarillo
- `.icon-badge-danger` — Rojo

### 3️⃣ **Metrics Grid** (Galería de métrica cards)
Contenedor grid para múltiples metric cards.

```html
<!-- Grid de Métrica Cards -->
<div class="metrics-grid">
  <div class="metric-card">
    <div class="icon-badge">🔥</div>
    <h3 class="metric-title">Body weight</h3>
    <p class="metric-description">Input weight weekly...</p>
  </div>
  
  <div class="metric-card">
    <div class="icon-badge">🔥</div>
    <h3 class="metric-title">Calories burned</h3>
    <p class="metric-description">Based on distance...</p>
  </div>
  
  <div class="metric-card">
    <div class="icon-badge">🚩</div>
    <h3 class="metric-title">Goals</h3>
    <p class="metric-description">List of all goals created.</p>
  </div>
  
  <div class="metric-card">
    <div class="icon-badge">↕</div>
    <h3 class="metric-title">T.U.T</h3>
    <p class="metric-description">Time under tension.</p>
  </div>
</div>
```

**La grid se reorganiza automáticamente:**
- Desktop: 4 columnas
- Tablet: 2-3 columnas
- Mobile: 2 columnas

### 4️⃣ **Tab Bar Mejorado** (Figma Design)
Barra de pestañas inferior con efecto blur y FAB circular centrado.

```html
<!-- Tab Bar (Ion Framework) -->
<ion-tab-bar>
  <ion-tab-button tab="home">
    <ion-icon name="home"></ion-icon>
    <ion-label>Home</ion-label>
  </ion-tab-button>
  
  <ion-tab-button tab="tools">
    <ion-icon name="hammer"></ion-icon>
    <ion-label>Tools</ion-label>
  </ion-tab-button>
  
  <!-- FAB Button Centered (empty space para el +) -->
  <ion-tab-button tab="create" disabled style="visibility: hidden;">
    <ion-icon name="add"></ion-icon>
  </ion-tab-button>
  
  <ion-tab-button tab="calendar">
    <ion-icon name="calendar"></ion-icon>
    <ion-label>Calendar</ion-label>
  </ion-tab-button>
  
  <ion-tab-button tab="profile">
    <ion-icon name="person"></ion-icon>
    <ion-label>Profile</ion-label>
  </ion-tab-button>
</ion-tab-bar>

<!-- FAB Button Separado (Flotante) -->
<button class="fab-tab-center">
  <ion-icon name="add"></ion-icon>
</button>
```

**Características del tab bar:**
- ✅ Efecto blur (glassmorphism)
- ✅ Borde naranja sutil
- ✅ Sombra mejorada
- ✅ FAB circular centrado (60x60px)
- ✅ Efectos hover animados
- ✅ Iconos con scale en active

### 5️⃣ **FAB Button** (Floating Action Button)
Botón flotante circular con gradiente naranja.

```html
<!-- FAB Button Standalone -->
<button class="fab-tab-center">
  <ion-icon name="add"></ion-icon>
</button>

<!-- O con texto -->
<button class="fab-tab-center" aria-label="Create">
  +
</button>
```

**Estilos:**
- Gradiente naranja completo
- Sombra con glow
- Efecto hover (escala)
- Efecto active (escala menor)
- Siempre centrado en tab bar

---

## 📐 Composición Completa (Como en las imágenes)

```html
<!-- PAGE CONTENT -->
<ion-content class="bapp-page">
  
  <!-- Button "Create new plan" -->
  <button class="btn-primary btn-lg btn-full">
    + Create new plan
  </button>

  <!-- Button "See metrics" (outline) -->
  <button class="btn-secondary btn-lg btn-full">
    📊 See metrics
  </button>

  <!-- Metrics Grid -->
  <div class="metrics-grid">
    <div class="metric-card">
      <div class="icon-badge">🔥</div>
      <h3 class="metric-title">Body weight</h3>
      <p class="metric-description">Input weight weekly to track progress.</p>
    </div>
    
    <div class="metric-card">
      <div class="icon-badge">🔥</div>
      <h3 class="metric-title">Calories burned</h3>
      <p class="metric-description">Based on distance and weight.</p>
    </div>
    
    <div class="metric-card">
      <div class="icon-badge">🚩</div>
      <h3 class="metric-title">Goals</h3>
      <p class="metric-description">List of all goals created.</p>
    </div>
    
    <div class="metric-card">
      <div class="icon-badge">↕</div>
      <h3 class="metric-title">T.U.T</h3>
      <p class="metric-description">Time under tension.</p>
    </div>
    
    <div class="metric-card">
      <div class="icon-badge">🔥</div>
      <h3 class="metric-title">Form tracking</h3>
      <p class="metric-description">Track your form and technique.</p>
      <span class="metric-badge">coming soon</span>
    </div>
  </div>

</ion-content>

<!-- TAB BAR -->
<ion-tab-bar>
  <ion-tab-button tab="home">
    <ion-icon name="home"></ion-icon>
  </ion-tab-button>
  <ion-tab-button tab="tools">
    <ion-icon name="hammer"></ion-icon>
  </ion-tab-button>
  <ion-tab-button tab="create" disabled style="visibility: hidden;"></ion-tab-button>
  <ion-tab-button tab="calendar">
    <ion-icon name="calendar"></ion-icon>
  </ion-tab-button>
  <ion-tab-button tab="profile">
    <ion-icon name="person-circle"></ion-icon>
  </ion-tab-button>
</ion-tab-bar>

<!-- FAB BUTTON -->
<button class="fab-tab-center">
  <ion-icon name="add"></ion-icon>
</button>
```

---

## 🎨 Colores y Gradientes Usados

| Elemento | Gradiente |
|----------|-----------|
| Metric Card | `linear-gradient(135deg, #2A2A2D 0%, #1A1A1D 100%)` |
| Icon Badge | `rgba(0, 0, 0, 0.5)` con borde naranja |
| FAB Button | `--bapp-gradient-primary` (#FFA05C → #F06500) |
| Tab Bar Fondo | `rgba(22, 21, 18, 0.95)` con blur |

---

## ✨ Efectos Visuales

✅ **Metric Cards:**
- Gradiente naranja oscuro
- Efecto radial glow en hover
- Elevación en hover
- Border naranja sutil
- Sombra interna

✅ **Icon Badge:**
- Círculo negro semi-transparente
- Borde naranja con alpha
- Glow naranja
- 3 tamaños diferentes

✅ **Tab Bar:**
- Efecto blur/glassmorphism
- Borde superior naranja sutil
- Sombra superior mejorada
- Iconos con animación scale

✅ **FAB Button:**
- Gradiente naranja completo
- Glow naranja intenso
- Efecto hover (scale 1.08)
- Efecto active (scale 0.96)
- Always centered

---

## 📱 Responsive Design

### Desktop (768px+)
- Metric Grid: 4 columnas
- Tab bar: ancho completo
- Espaciado normal

### Tablet (600-768px)
- Metric Grid: 3 columnas
- Tab bar: ancho completo
- Espaciado reducido

### Mobile (<600px)
- Metric Grid: 2 columnas
- Tab bar: ancho completo
- Espaciado mínimo

---

## 🚀 Próximos Pasos

1. **Reemplazar metric cards genéricos** con `.metric-card`
2. **Usar `.icon-badge`** en componentes de estado
3. **Mejorar tab bar** con los nuevos estilos
4. **Agregar FAB button** al layout principal
5. **Aplicar badges "coming soon"** en features futuras

---

## 📖 Documentación Relacionada

- `QUICK_REFERENCE.md` — Referencia rápida
- `FIGMA_STYLES_GUIDE.md` — Guía completa
- `IMPLEMENTACION_COMPLETA.md` — Resumen ejecutivo

