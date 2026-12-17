# AUDIT EXHAUSTIVO — COMPONENTES BAPP FIGMA vs SCSS

**Fecha:** 15 Diciembre 2026  
**Auditor:** Senior UI/UX Designer + Frontend Expert (Ionic 8, Angular 18)  
**Proyecto:** BAPP Frontend - Diseño Figma & Implementación SCSS  
**Estado Actual:** Rama `feature/scss-refactoring`

---

## 📋 RESUMEN EJECUTIVO

| Categoría | Total | Implementado | Falta | % Cobertura |
|-----------|-------|--------------|-------|-------------|
| **Botones** | 8 | 7 | 1 | 87.5% |
| **Cards** | 7 | 5 | 2 | 71% |
| **Métricas/Stats** | 5 | 2 | 3 | 40% |
| **Iconografía** | 6 | 2 | 4 | 33% |
| **Navegación** | 5 | 2 | 3 | 40% |
| **Formularios** | 8 | 7 | 1 | 87.5% |
| **Avatar** | 5 | 2 | 3 | 40% |
| **Badges/Chips** | 6 | 2 | 4 | 33% |
| **Modales/Sheets** | 4 | 1 | 3 | 25% |
| **Otros** | 20+ | 5 | 15+ | <25% |
| **TOTAL** | ~74 | ~35 | ~39 | 47% |

---

## ✅ COMPONENTES IMPLEMENTADOS (Funcionando)

### 1. BOTONES (7/8)
**Archivo:** `src/theme/components/_buttons.scss`

#### ✅ Implementados:
- `.bapp-btn-primary` — Gradiente naranja con shadow
- `.bapp-btn-secondary` — Outline naranja
- `.bapp-btn-ghost` — Transparent sin border
- `.bapp-btn-logout` — Outline con border primary
- `.bapp-btn-danger` — Rojo con estados
- `.bapp-btn-icon-toggle` — Toggle dentro de inputs
- `.bapp-link-primary` — Link con color primario

#### Características:
- ✅ Estados: hover, active, disabled, focused
- ✅ Min-height: 48px (accesibilidad)
- ✅ Display flex con gap
- ✅ Transiciones suaves
- ✅ Full-width support

#### ❌ FALTA:
- **`.bapp-btn-icon`** — Modifier para botones con solo icono (sin texto)
  - Usado en: Tab bar, action buttons
  - Especificaciones: width: 44px, height: 44px, min 24px svg

---

### 2. CARDS (5/7)
**Archivo:** `src/theme/components/_cards.scss`

#### ✅ Implementados:
- `.bapp-card` — Card base con hover effect
- `.bapp-card-compact` — Card sin padding extra
- `.bapp-stat-card` — Tarjeta para stats (centrada)
- `.bapp-metric-card` — Card con skeleton support
- `.bapp-skeleton` — Shimmer animation reutilizable

#### Características:
- ✅ Animación skeleton con gradiente
- ✅ Hover transform translateY(-2px)
- ✅ Shadow: 0 2px 8px rgba(0,0,0,0.3)
- ✅ Min-height: 100px

#### ❌ FALTA:
- **`.bapp-plan-card`** — Card con icono circular naranja
  - Especificaciones: flex-column, gap: 16px, text-align: center
  - Icono circular border-color: var(--bapp-color-primary)
  - Usado en: Warm-up, Main, Cool-down plans

- **`.bapp-featured-card`** — Card destacada con gradiente radial
  - Background: var(--bapp-gradient-primary-radial)
  - Efecto ::before blur naranja
  - Box-shadow: 0 6px 24px rgba(255, 160, 92, 0.4)

---

### 3. FORMULARIOS (7/8)
**Archivo:** `src/theme/components/_forms.scss`

#### ✅ Implementados:
- `.bapp-form-group` — Flex column con gap
- `.bapp-form-label` — Label con color primary
- `.bapp-input-wrap` — Input wrapper con border y focus
- `.bapp-input-icon` — Icono dentro del input
- `.bapp-form-error` — Mensaje rojo con icono
- `.bapp-form-success` — Mensaje verde con icono
- `.bapp-alert` — Alert box (error, success, warning, info)

#### Características:
- ✅ Estados: error, success, disabled
- ✅ Focus ring con box-shadow
- ✅ Placeholder color: var(--bapp-text-tertiary)
- ✅ Transiciones suaves

#### ❌ FALTA:
- **`.bapp-toggle-switch`** — Toggle switch component
  - Especificaciones: width: 44px, height: 24px
  - Background: var(--bapp-bg-card-raised)
  - Checked: background var(--bapp-color-primary)
  - Usado en: Settings (Notifications toggle)

---

### 4. MENÚ (3/5)
**Archivo:** `src/theme/components/_menu.scss`

#### ✅ Implementados:
- `.bapp-menu-group` — Contenedor de items
- `.bapp-menu-item` — Botón menú con hover
- `.bapp-menu-icon` — Icono a la izquierda
- `.bapp-menu-label` — Texto flexible
- `.bapp-menu-chevron` — Icono de navegación derecha
- `.bapp-menu-tag` — Badge PREMIUM/success/danger/warning

#### Características:
- ✅ Min-height: 56px
- ✅ Variantes de color: gold, danger, success
- ✅ Border-bottom separator
- ✅ Last-child sin border

#### ❌ FALTA:
- **`.bapp-menu-item-toggle`** — Menu item con toggle switch
  - Usado en: Notifications setting
  - Layout: icon | label + description | toggle switch

---

### 5. LAYOUT (8/10)
**Archivo:** `src/theme/components/_layout.scss`

#### ✅ Implementados:
- `.bapp-page-content` — Ionic content wrapper
- `.bapp-page-wrapper` — Main flex container
- `.bapp-page-header` — Centered header section
- `.bapp-page-section` — Grouped content
- `.bapp-grid-2` — 2 columnas responsive
- `.bapp-grid-auto` — Auto-fit grid
- `.bapp-flex-row` — Horizontal layout
- `.bapp-flex-column` — Vertical layout (parcial)

#### Características:
- ✅ Gap responsive
- ✅ Responsive breakpoints (@media)
- ✅ Space-between, wrap modifiers

#### ❌ FALTA:
- **`.bapp-grid-3`** — 3 columnas responsive
  - Usado en: Metric cards grid, Icon badges grid
- **`.bapp-grid-4`** — 4 columnas responsive
  - Usado en: Avatar grid

---

### 6. AVATAR (2/5)
**Archivo:** `src/theme/components.scss`

#### ✅ Implementados:
- `.avatar-sm` (32px), `.avatar-md` (44px), `.avatar-lg` (64px), `.avatar-xl` (88px)
- `.avatar-provider` — Avatar con badge provider

#### ❌ FALTA:
- **`.bapp-avatar-base`** — Avatar container base
  - border-radius: 50%
  - object-fit: cover
  - Display: flex, align-items: center, justify-content: center

- **`.bapp-avatar-with-badge`** — Avatar con badge pequeño
  - Position: relative
  - &::after: position absolute, bottom: 0, right: 0
  - Badge size: 20px

- **`.bapp-avatar-status`** — Avatar con indicator estado (online/offline)
  - &::after: width: 12px, height: 12px, border-radius: 50%
  - border: 2px solid var(--bapp-bg-page)

- **`.bapp-avatar-skeleton`** — Avatar placeholder loading
  - Usar @mixin bapp-skeleton-animation

---

## ⚠️ COMPONENTES PARCIALMENTE IMPLEMENTADOS (Necesita mejora)

### 1. SKELETON / LOADING
**Estado:** 50% implementado

**Implementado:**
- `.bapp-metric-card.skeleton` — Shimmer en metric cards
- `.bapp-skeleton` — Elemento esqueleto genérico
- `@keyframes skeleton-loading` — Animación

**Falta:**
- **`.bapp-skeleton-line`** — Línea de texto placeholder
  - height: 16px, margin-bottom: 8px
  - Variante `.skeleton-line-title`: height: 20px, width: 70%

- **`.bapp-skeleton-title`** — Placeholder título
  - width: 60%, height: 24px

- **`.bapp-skeleton-avatar`** — Placeholder avatar circular
  - width: 96px, height: 96px, border-radius: 50%

---

### 2. NAVEGACIÓN (2/5)
**Componentes en diseño_figma.html pero NO en SCSS:**

#### ❌ FALTA:
- **`.bapp-tab-bar`** — Tab bar container
  - Position: fixed, bottom: 0
  - Height: 80px + safe-area-inset-bottom
  - Display: flex, justify-content: space-around
  - Background: rgba() with backdrop-filter: blur(10px)
  - Border-top: 1px solid rgba(255, 255, 255, 0.1)

- **`.bapp-tab-btn`** — Botón de tab
  - Width: 56px, height: 56px
  - Display: flex, flex-direction: column, align-items: center
  - Color: var(--bapp-text-secondary)
  - Transition: all 0.2s

- **`.bapp-tab-btn-active`** — Tab activo
  - Color: var(--bapp-color-primary)
  - Efecto ::before bottom bar: height: 2px, width: 100%

- **`.bapp-fab-center`** — FAB flotante en tab bar
  - Position: absolute, bottom: 72px (para elevarse sobre tab bar)
  - Width: 64px, height: 64px
  - Border-radius: 50%
  - Background: var(--bapp-gradient-primary)
  - Box-shadow: 0 6px 24px rgba(255, 160, 92, 0.4)
  - Transform: scale(1) on hover, scale(1.1) on active

- **`.bapp-bottom-nav`** — Bottom navigation alternativa
  - Similar a tab-bar pero sin FAB
  - Usado en: Settings, Profile, Calendar

---

## ❌ COMPONENTES FALTANTES (No implementados)

### 1. ICON BADGES (0/6)
**Ubicación esperada:** `src/theme/components/_badges.scss` (NUEVA)

#### Especificaciones:
```scss
.bapp-icon-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 160, 92, 0.1);
  border: 1px solid rgba(255, 160, 92, 0.2);
  color: var(--bapp-color-primary);
  
  iconify-icon {
    font-size: 24px;
  }
}
```

#### Variantes:
- `.bapp-icon-badge-sm` — 40x40px
- `.bapp-icon-badge-lg` — 72x72px
- `.bapp-icon-badge-success` — Fondo/color verde
- `.bapp-icon-badge-warning` — Fondo/color amarillo
- `.bapp-icon-badge-danger` — Fondo/color rojo

#### Ubicación en diseño:
- Metric cards: Icono circular en header
- Settings menu: Icon antes del label
- Achievement badges: Iconos varios
- Goal cards: Icono tipo

---

### 2. METRIC CARDS (0/3)
**Ubicación esperada:** `src/theme/components/_cards.scss` (extender)

#### Especificaciones:
```scss
.bapp-metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
  
  @media (min-width: 640px) {
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 16px;
  }
}

.bapp-metric-card-new {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--bapp-bg-card);
  border: 1px solid var(--bapp-border);
  border-radius: var(--bapp-radius-lg);
  text-align: center;
}

.bapp-metric-title {
  font-size: var(--bapp-text-sm);
  font-weight: var(--bapp-font-semibold);
  color: var(--bapp-text-primary);
}

.bapp-metric-description {
  font-size: var(--bapp-text-xs);
  color: var(--bapp-text-secondary);
  line-height: 1.4;
}
```

#### Ubicación en diseño:
- Dashboard: Body weight, Calories, Goals, T.U.T
- Stats page: Diversos metrics
- Progress tracking: Custom metrics

---

### 3. PLAN CARDS VARIANTS (0/4)
**Ubicación esperada:** Extender `.bapp-plan-card` en `_cards.scss`

#### Falta implementar variantes:
- `.bapp-plan-card-warmup` — Warm-up específico (icono fuego)
- `.bapp-plan-card-main` — Main plan (icono reloj)
- `.bapp-plan-card-cooldown` — Cool-down (icono recuperación)
- `.bapp-plan-card-active` — Activo (highlight naranja, border más grueso)

---

### 4. TOGGLE SWITCH (0/1)
**Ubicación esperada:** `src/theme/components/_forms.scss` (nuevo)

#### Especificaciones:
```scss
.bapp-toggle-switch {
  position: relative;
  display: inline-flex;
  width: 44px;
  height: 24px;
  background: var(--bapp-bg-card-raised);
  border-radius: 12px;
  border: 1px solid var(--bapp-border);
  cursor: pointer;
  transition: all 0.3s;
  
  &::before {
    content: '';
    position: absolute;
    width: 20px;
    height: 20px;
    background: var(--bapp-bg-page);
    border-radius: 50%;
    top: 2px;
    left: 2px;
    transition: all 0.3s;
  }
  
  &.active {
    background: var(--bapp-color-primary);
    
    &::before {
      left: 22px;
      background: white;
    }
  }
}
```

#### Ubicación en diseño:
- Settings: Notifications toggle
- Profile: Push notifications, Marketing emails
- Configuración general: 15+ toggles

---

### 5. BADGES & CHIPS AVANZADOS (0/4)
**Ubicación esperada:** `src/theme/components/_badges.scss` (NUEVA)

#### ❌ FALTA:
1. **`.bapp-badge`** — Badge genérico
   - padding: 4px 8px
   - border-radius: var(--bapp-radius-full)
   - font-size: var(--bapp-text-xs)
   - Variantes: .primary, .success, .warning, .danger, .gold

2. **`.bapp-badge-with-icon`** — Badge con icono
   - display: inline-flex, gap: 4px
   - Icono: 14px

3. **`.bapp-chip`** — Chip seleccionable
   - padding: 8px 12px
   - border-radius: var(--bapp-radius-full)
   - border: 1px solid var(--bapp-border)
   - Cursor: pointer
   - &.active: background var(--bapp-color-primary)

4. **`.bapp-label-tag`** — Label/tag para categorías
   - padding: 2px 8px
   - font-size: var(--bapp-text-xs)
   - background: rgba(255, 160, 92, 0.15)
   - Variantes: .success, .warning, .danger

---

### 6. MODAL & SHEET COMPONENTS (0/3)
**Ubicación esperada:** Extender `src/theme/components.scss` o `_modals.scss`

#### Especificaciones esperadas:
1. **`.bapp-modal-backdrop`** — Fondo semi-transparente
   - Position: fixed
   - Background: rgba(0, 0, 0, 0.6)

2. **`.bapp-modal-content`** — Contenedor modal
   - Background: var(--bapp-bg-card-raised)
   - Border-radius: var(--bapp-radius-xl) (top solo)
   - Max-width: 90vw
   - Animation: slideUp 0.3s ease

3. **`.bapp-modal-handle`** — Drag handle (sheet bottom)
   - width: 40px, height: 4px
   - background: var(--bapp-bg-input)
   - border-radius: var(--bapp-radius-full)
   - Margin: 8px auto

---

### 7. PROGRESS BAR & INDICATORS (0/3)
**Ubicación esperada:** `src/theme/components/_progress.scss` (NUEVA)

#### ❌ FALTA:
1. **`.bapp-progress-bar`** — Barra de progreso
   - height: 8px
   - background: var(--bapp-bg-input)
   - border-radius: var(--bapp-radius-full)
   
   &::before:
   - background: var(--bapp-gradient-primary)
   - Animation: progress-fill

2. **`.bapp-progress-circular`** — Progress circular
   - SVG-based o border radius
   - Circumference animation

3. **`.bapp-step-indicator`** — Indicador de pasos
   - display: flex, gap: 8px
   - Circles conectadas con línea

---

### 8. RATING & STARS (0/2)
**Ubicación esperada:** `src/theme/components/_rating.scss` (NUEVA)

#### ❌ FALTA:
1. **`.bapp-star-rating`** — Rating de estrellas
   - display: flex, gap: 4px
   - iconify-icon font-size: 20px
   - color: #FFD700 (filled), var(--bapp-text-tertiary) (empty)

2. **`.bapp-rating-label`** — Texto rating
   - font-size: var(--bapp-text-sm)
   - Muestra: "4.5/5" o "123 reviews"

---

### 9. CAROUSEL / SWIPER (0/2)
**Ubicación esperada:** `src/theme/components/_carousel.scss` (NUEVA)

#### ❌ FALTA:
1. **`.bapp-carousel`** — Contenedor swiper
   - overflow: hidden
   - border-radius: var(--bapp-radius-lg)

2. **`.bapp-carousel-dots`** — Dots navegación
   - display: flex, gap: 6px
   - &.dot: width: 8px, height: 8px, border-radius: 50%
   - &.dot.active: background var(--bapp-color-primary), width: 20px

---

### 10. AVATAR VARIANTS (0/3)
**Falta en SCSS pero esperado en diseño:**

#### ❌ FALTA:
1. **`.bapp-avatar-with-status`** — Avatar con indicator online/offline
   - &::after: 12px circle, bottom-right position, border 2px white

2. **`.bapp-avatar-group`** — Grupo de avatares superpuestos
   - display: flex
   - margin-left: -8px
   - &:nth-child(n+2): margin-left: -8px

3. **`.bapp-avatar-editable`** — Avatar con overlay edit
   - position: relative
   - &:hover::after: Icono edit cámara

---

### 11. FORM COMPONENTS ADVANCED (0/4)
**Falta en SCSS:**

#### ❌ FALTA:
1. **`.bapp-form-field`** — Form field container mejorado
   - with label, input, error message, success message all wrapped

2. **`.bapp-select-wrapper`** — Select custom
   - Display: flex, border similar a input
   - Arrow icon right
   - &::after: Icono chevron-down

3. **`.bapp-textarea`** — Textarea mejorado
   - min-height: 100px
   - resize: vertical
   - Similar styling a `.bapp-input-wrap`

4. **`.bapp-checkbox-custom`** — Checkbox custom
   - width: 20px, height: 20px
   - border: 1px solid var(--bapp-color-primary)
   - &.checked: background var(--bapp-color-primary)
   - &.checked::before: Icono check blanco

---

## 📊 ANÁLISIS POR CATEGORÍA

### COLORES (Variables CSS) — ✅ COMPLETO

**Implementado en:** `src/theme/variables.scss`

✅ Paleta primaria, backgrounds, text, borders, semánticos (success, danger, warning, info), gradientes, shadows, spacing, radius, typography.

**Especificaciones:**
```css
--bapp-color-primary: #FFA05C;
--bapp-gradient-primary: linear-gradient(135deg, #FFA05C 0%, #F06500 100%);
--bapp-bg-page: #161512;
--bapp-bg-card: #27272A;
--bapp-shadow-figma-primary: 0 4px 16px rgba(255, 160, 92, 0.3);
```

---

### TIPOGRAFÍA — ✅ COMPLETO

**Implementado en:** `src/theme/typography.scss` + `src/theme/variables.scss`

✅ Font families (NotoSans), font sizes (xs, sm, base, lg, xl, 2xl, 3xl), font weights (regular, medium, semibold, bold, extrabold), line-heights, letter-spacing.

---

### ESPACIADO (Spacing) — ✅ COMPLETO

**Implementado en:** `src/theme/variables.scss`

✅ Scale: space-1 (4px) → space-6 (24px) + custom si es necesario.

---

### BORDER RADIUS — ✅ COMPLETO

**Implementado en:** `src/theme/variables.scss`

✅ radius-sm (8px), md (12px), lg (16px), xl (20px), full (9999px).

---

### SOMBRAS — ✅ COMPLETO

**Implementado en:** `src/theme/variables.scss`

✅ shadow-sm, shadow-md, shadow-lg, shadow-xl + figma variants.

---

### TRANSICIONES & ANIMACIONES — ⚠️ PARCIAL (70%)

**Implementado:**
- transition-fast: 0.15s
- transition-normal: 0.3s
- skeleton-loading animation
- translateY(-2px) hover effect

**Falta:**
- slideUp animation (modals)
- fadeIn / fadeOut
- Scale animations (FAB)
- Rotate animations (loading spinners)

---

### ICONOGRAFÍA — ⚠️ PARCIAL (Implementación híbrida)

**Situación:**
- ✅ Iconify 1.0.8 cargado en HTML
- ✅ MDI (Material Design Icons) disponible
- ⚠️ Algunos componentes usan SVG incrustados en diseño_figma.html
- ❌ SCSS sin clases para iconify-icon específicas

**Implementar:**
```scss
iconify-icon {
  font-size: inherit;
  color: inherit;
  vertical-align: middle;
  display: inline-flex;
}

.icon-16 { font-size: 16px; }
.icon-20 { font-size: 20px; }
.icon-24 { font-size: 24px; }
.icon-28 { font-size: 28px; }
.icon-32 { font-size: 32px; }
```

---

## 🎯 RECOMENDACIONES INMEDIATAS

### PRIORIDAD 1 (Crítico para MVP) — 1-2 días
1. ✅ Icon badges (`.bapp-icon-badge*`)
2. ✅ Tab bar components (`.bapp-tab-btn*`, `.bapp-fab-center`)
3. ✅ Plan cards variants
4. ✅ Metric cards styling
5. ✅ Toggle switch

### PRIORIDAD 2 (Alto impacto) — 2-3 días
6. ✅ Badges & chips avanzados
7. ✅ Modal & sheet styling
8. ✅ Progress bars & indicators
9. ✅ Skeleton placeholders (mejorar)
10. ✅ Avatar variants

### PRIORIDAD 3 (Nice-to-have) — 3-5 días
11. Rating & stars
12. Carousel / Swiper
13. Form components avanzados
14. Animaciones adicionales
15. Responsive refinements

---

## 📝 ARCHIVO DE COMPONENTES POR CREAR

### Nuevos archivos SCSS a crear:

1. **`src/theme/components/_badges.scss`** — 150 líneas
   - Icon badges, badges genéricos, chips

2. **`src/theme/components/_navigation.scss`** — 200 líneas
   - Tab bar, bottom navigation, FAB

3. **`src/theme/components/_progress.scss`** — 100 líneas
   - Progress bars, circular progress, step indicators

4. **`src/theme/components/_rating.scss`** — 80 líneas
   - Star rating, rating labels

5. **`src/theme/components/_carousel.scss`** — 100 líneas
   - Swiper container, dots navigation

### Archivos a modificar:

1. **`src/theme/components/_cards.scss`** — Agregar plan-card variants
2. **`src/theme/components/_forms.scss`** — Agregar toggle switch
3. **`src/theme/components/_buttons.scss`** — Agregar .btn-icon modifier
4. **`src/theme/components/_layout.scss`** — Agregar .grid-3, .grid-4
5. **`src/theme/components/_index.scss`** — Importar nuevos archivos
6. **`src/theme/components.scss`** — Mejorar avatar, modal, animaciones

---

## ✨ CONCLUSIÓN

**Estado General:** 47% de cobertura de componentes

**Fundación sólida:** Botones, cards base, forms, layout ya están bien implementados.

**Próximo paso:** Implementar componentes faltantes de navegación (tab bar), iconografía (badges), y cards especializadas (plan cards, metric cards).

**Tiempo estimado implementación:** 3-5 días para cobertura 100%

**Recomendación:** Crear archivos modularizados siguiendo estructura actual (`_badges.scss`, `_navigation.scss`, etc.) e importar en `_index.scss`.

