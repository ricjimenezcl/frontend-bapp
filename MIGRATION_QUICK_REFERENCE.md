# ⚡ QUICK REFERENCE: Migración Visual UI Kit

## 📍 UBICACIONES CRÍTICAS

```
Proyecto:     /Users/rjimenezl/Documents/bapp/frontend-bapp
Fuente UI:    /Users/rjimenezl/Downloads/Fitness & Workout App UI Kit _ 3D Effect (Community)

Referencia:   file:///Users/rjimenezl/Documents/bapp/frontend-bapp/FIGMA_STYLES_DEMO.html
Specs JSON:   UI_KIT_ANALYSIS_COMPLETE.json
Código:       UI_KIT_COMPONENT_CODE_EXAMPLES.json
Plan:         .instructions.md
Prompt:       .prompt.md
```

---

## 🎨 PALETA RÁPIDA

```scss
// BRANDING
$primary:      #FFA05C  // Naranja light
$primary-dark: #F06500  // Naranja hover
$primary-med:  #EA8945  // Naranja medium
$primary-old:  #CD5B0A  // Naranja original

// ACENTO
$cyan:         #1ED6FF  // Cyan
$purple:       #5F5FFF  // Purple

// FONDOS
$bg-primary:   #121416  // Principal
$bg-secondary: #17191C  // Secundario
$bg-tertiary:  #1A1D23  // Terciario

// BORDES
$border-1:     #353A40  // Primary
$border-2:     #32383E  // Secondary
$border-3:     #505962  // Tertiary

// TEXTO
$text-primary:   #E4E4E7  // Principal
$text-secondary: #A1A1AA  // Secundario
$text-disabled:  #71717A  // Deshabilitado

// SEMÁNTICO
$success: #10B981  // Verde
$warning: #F59E0B  // Amarillo
$error:   #EF4444  // Rojo
```

---

## 📐 DIMENSIONES ESTÁNDAR

```
BOTONES:          48px - 56px mínimo
INPUTS:           48px - 56px mínimo
HEADER SIMPLE:    44px - 56px
AVATAR XS:        32px
AVATAR S:         48px
AVATAR M:         64px
AVATAR L:         96px
CARD MIN:         80px
CARD TÍPICO:      120-160px
PADDING ESTÁNDAR: 16px
PADDING AMPLIO:   24px
TAB BAR:          60px (icons) | 80px (icons+labels)
```

---

## 📏 ESPACIADO (Base 4px)

```scss
$space-xs:  4px
$space-sm:  8px
$space-md:  16px   // Estándar
$space-lg:  24px   // Secciones
$space-xl:  32px   // Separación grande
$space-2xl: 48px   // Máximo
```

---

## 🔄 BREAKPOINTS

```scss
$bp-sm:  480px   // Mobile landscape
$bp-md:  768px   // Tablet
$bp-lg:  1024px  // Desktop
$bp-xl:  1280px  // Desktop large

// MIXINS
@include sm-up  { }  // 480px+
@include md-up  { }  // 768px+
@include lg-up  { }  // 1024px+
@include xl-up  { }  // 1280px+
```

---

## 🔘 BORDER RADIUS ESCALA

```scss
$radius-sm:   4px
$radius-md:   8px
$radius-lg:   12px
$radius-xl:   16px
$radius-full: 50%  // Circular
```

---

## 🌟 SOMBRAS ESTÁNDAR

```scss
$shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.1);
$shadow-md: 0 4px 12px rgba(0, 0, 0, 0.3);     // DEFAULT
$shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.4);     // ELEVATED
$shadow-xl: 0 12px 32px rgba(0, 0, 0, 0.5);    // MODAL

// Orange glow (CTA)
$shadow-primary: 0 4px 16px rgba(255, 160, 92, 0.3);
$shadow-primary-lg: 0 6px 24px rgba(255, 160, 92, 0.4);
```

---

## 🎯 GRADIENTES

```scss
// BRANDING
$gradient-primary: linear-gradient(135deg, #FFA05C 0%, #F06500 100%);

// BG DARK
$gradient-bg-dark: linear-gradient(135deg, #353A40 0%, #121416 100%);

// RADIAL (Cards featured)
$gradient-primary-radial: radial-gradient(circle at center, #EA8945 0%, #161512 100%);
```

---

## 🔤 TIPOGRAFÍA

```scss
// H1
h1 { font-size: 32px; font-weight: 700; line-height: 1.2; }

// H2
h2 { font-size: 28px; font-weight: 700; line-height: 1.3; }

// H3
h3 { font-size: 24px; font-weight: 600; line-height: 1.4; }

// BODY
body { font-size: 16px; font-weight: 400; line-height: 1.6; }

// CAPTION
caption { font-size: 14px; font-weight: 500; line-height: 1.5; }

// SMALL
small { font-size: 12px; font-weight: 400; line-height: 1.4; }

// FONT
font-family: -apple-system, 'Segoe UI', system-ui, sans-serif;
font-mono: 'Monaco', 'Courier New', monospace;
```

---

## 🎨 ESTADOS VISUALES

```
DEFAULT   → Color + shadow estándar
HOVER     → Color primario, +shadow
ACTIVE    → Color primario-dark
FOCUSED   → Border color primario, shadow primario
DISABLED  → Opacity 0.5, cursor: not-allowed
ERROR     → Border #EF4444, shadow rojo
SUCCESS   → Border #10B981, shadow verde
LOADING   → Animated spinner
```

---

## 📦 COMPONENTES MVP

### BappButton
```html
<!-- Variantes -->
<button class="btn-primary">Primary</button>
<button class="btn-secondary">Secondary</button>
<button class="btn-danger">Danger</button>
<button class="btn-outline">Outline</button>

<!-- Con icono -->
<button class="btn-primary btn-icon">
  <svg>...</svg>
  <span>Label</span>
</button>
```

### BappCard
```html
<!-- Regular -->
<div class="card">Content</div>

<!-- Featured (gradient radial) -->
<div class="card-featured">Content</div>

<!-- Metric -->
<div class="metric-card">
  <div class="icon-badge">🔥</div>
  <h3 class="metric-title">Title</h3>
  <p class="metric-description">Description</p>
</div>
```

### BappInput
```html
<!-- Basic -->
<input type="text" placeholder="..." />

<!-- With icon -->
<div class="input-group">
  <svg>...</svg>
  <input type="email" />
</div>

<!-- States: focused, error, success, disabled -->
<input class="input-focused" />
<input class="input-error" />
<input class="input-success" />
<input disabled />
```

### BappBadge
```html
<span class="badge badge-primary">Label</span>
<span class="badge badge-success">Label</span>
<span class="badge badge-warning">Label</span>
<span class="badge badge-danger">Label</span>
```

### BappToggle
```html
<div class="toggle toggle-on"></div>
<div class="toggle toggle-off"></div>
<div class="toggle toggle-disabled"></div>
```

---

## 🎯 ICONIFY MDI (Iconos)

```
mdi:home              🏠 Home
mdi:tools             🔧 Tools/Settings
mdi:calendar-outline  📅 Calendar
mdi:account           👤 User profile
mdi:plus              ➕ Add
mdi:fire              🔥 Hot/Calories
mdi:check             ✓ Success
mdi:check-circle-outline  ✓ Circle success
mdi:close             ✗ Close
mdi:alert-circle      ⚠️ Alert
mdi:mail              ✉️ Email
mdi:lock              🔒 Password/Lock
mdi:eye               👁️ Show password
mdi:bell              🔔 Notifications
mdi:message           💬 Message
mdi:dumbbell          🏋️ Exercise
mdi:chart-pie         📊 Stats
mdi:trophy-outline    🏆 Achievement
mdi:clock-outline     ⏰ Time
mdi:magnify           🔍 Search
mdi:chevron-right     → Arrow right
```

**Uso:**
```html
<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
</svg>
```

---

## 📱 RESPONSIVE PATTERNS

### Mobile First
```scss
// Default: mobile
width: 100%;
padding: 16px;

// Tablet
@include md-up {
  width: 50%;
  padding: 24px;
}

// Desktop
@include lg-up {
  width: 33%;
  padding: 32px;
}
```

### Clamp (Flexible Scaling)
```scss
// Padding
padding: clamp(12px, 2vw, 24px);

// Font size
font-size: clamp(14px, 2.5vw, 20px);

// Gap
gap: clamp(8px, 2vw, 16px);
```

### Grid Responsive
```scss
grid-template-columns:
  1fr                    // Mobile
  repeat(2, 1fr)         // 480px+
  repeat(3, 1fr)         // 768px+
  repeat(4, 1fr);        // 1024px+
```

---

## ✅ CHECKLIST COMPONENTE

```
[ ] SCSS file creado
[ ] Variables UI Kit aplicadas
[ ] Colores hexadecimales correctos
[ ] Tipografía: font-size, weight, line-height
[ ] Espaciado: padding, margin, gap (clamp)
[ ] Border radius escala
[ ] Estados: hover, active, disabled, error, success
[ ] Iconos Iconify MDI (mdi: prefix)
[ ] Breakpoints: 480, 768, 1024, 1280
[ ] Sombras/gradientes UI Kit
[ ] HTML válido
[ ] TypeScript sin errores
[ ] Funcionalidad intacta
[ ] Accesibilidad: contrast, aria, labels
[ ] ng build: 0 errores
```

---

## 🔍 CONSULTA RÁPIDA

| Pregunta | Dónde buscar |
|----------|-------------|
| ¿Qué color usar? | Paleta rápida arriba ↑ |
| ¿Qué padding? | Espaciado estándar (16px) |
| ¿Responsive cómo? | RESPONSIVE PATTERNS arriba ↑ |
| ¿Icono disponible? | ICONIFY MDI listado arriba ↑ |
| ¿Componente existe? | FIGMA_STYLES_DEMO.html |
| ¿Especificaciones? | UI_KIT_ANALYSIS_COMPLETE.json |
| ¿Código ejemplo? | UI_KIT_COMPONENT_CODE_EXAMPLES.json |
| ¿Plan completo? | .instructions.md |

---

## 🚀 COMIENZA CON

1. **variables.scss** → Paleta 47 colores
2. **mixins.scss** → Breakpoints + utilities
3. **BappButton** → Componente más simple
4. **BappCard** → Componente más común
5. **Login page** → Página más simple
6. **Expandir** → Resto de componentes/páginas

---

**Keep it simple. Follow the specs. Maintain functionality. Test everything.**
