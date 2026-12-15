# BAPP Frontend - Especificaciones de Diseño desde Figma

## 🎨 Paleta de Colores (Extraída de Fitness & Workout App UI Kit)

### Primarios
- **Primary Color:** `#FFA05C` (Naranja) → Mantener como `--bapp-color-primary`
- **On Primary:** `#FFFFFF` (Blanco)

### Backgrounds
- **Deep/Page:** `#161512` (Negro muy oscuro) → `--bapp-bg-page`
- **Card:** `#27272A` (Gris oscuro) → `--bapp-bg-card`
- **Card Raised:** `#3F3F46` (Gris medio) → `--bapp-bg-card-raised`

### Text
- **Primary Text:** `#FFFFFF` (Blanco) → `--bapp-text-primary`
- **Secondary Text:** `#A1A1AA` (Gris claro) → `--bapp-text-secondary`
- **Tertiary Text:** `#71717A` (Gris medio) → `--bapp-text-tertiary`
- **Muted:** `#D4D4D8` (Gris muy claro)

### Borders
- **Border:** `#3F3F46` (Gris medio) → `--bapp-border`
- **Border Medium:** `#71717A` (Gris) → `--bapp-border-medium`

---

## 📝 Tipografía

### Fuentes
- **Font Family:** Sistema tipográfico estándar (sans-serif)
- **Usar:** Font variable o sistema font stack

### Tamaños y Estilos (Extraídos de SVG)

#### Headings
- **H1:** 32px / Bold / Line-height 1.2
- **H2:** 24px / Bold / Line-height 1.3
- **H3:** 20px / Semibold / Line-height 1.4

#### Body
- **Body Large:** 16px / Regular / Line-height 1.5
- **Body:** 14px / Regular / Line-height 1.5
- **Body Small:** 12px / Regular / Line-height 1.4

#### UI
- **Button:** 14px / Semibold / Line-height 1.4
- **Label:** 12px / Medium / Line-height 1.3
- **Caption:** 11px / Regular / Line-height 1.3

---

## 🎯 Componentes Principales

### 1. **Header/Toolbar**
- **Altura:** 56px (44px contenido + 12px padding)
- **Background:** `#27272A` (card)
- **Border Bottom:** 1px solid `#3F3F46`
- **Padding:** 12px 16px
- **Title Font:** 20px Bold
- **Z-index:** 100

### 2. **Tabs Bar (Bottom)**
- **Altura:** 72px (60px tab bar + 12px safe area)
- **Background:** `#161512` (page)
- **Border Top:** 1px solid `#3F3F46`
- **Button Size:** 48px × 48px
- **Icon Size:** 24px
- **Active Color:** `#FFA05C`
- **Inactive Color:** `#A1A1AA`
- **Spacing Between:** 16px

### 3. **Centered FAB (Floating Action Button)**
- **Size:** 56px × 56px (circle)
- **Background:** Gradient `#FFA05C` with shadow
- **Icon Size:** 28px
- **Shadow:** `0 4px 24px rgba(255, 160, 92, 0.3)`
- **Z-index:** 710 (above tab bar)
- **Position:** Centered above tab bar with notch

### 4. **Cards**
- **Border Radius:** 16px (Medium-Large)
- **Padding:** 16px
- **Background:** `#27272A` (card)
- **Border:** 1px solid `#3F3F46`
- **Shadow:** `0 2px 12px rgba(0, 0, 0, 0.32)` (card shadow)
- **Min Height:** 120px
- **Gap Between Items:** 12px
- **Transition:** `all 0.3s ease-in-out`

#### Card States
- **Hover (Desktop):** 
  - Transform: translateY(-2px)
  - Shadow: `0 4px 16px rgba(0, 0, 0, 0.36)`
  - Border: `#71717A`
  
- **Active (Mobile):**
  - Transform: scale(0.98)
  - No shadow
  - Border: `#71717A`

### 5. **Buttons**
- **Standard Height:** 48px
- **Padding:** 12px 24px
- **Border Radius:** 12px (Medium)
- **Font:** 14px Semibold
- **Primary:** `#FFA05C` background, white text
- **Secondary:** `#3F3F46` background, `#FFFFFF` text
- **Outline:** Border `#3F3F46`, text `#FFFFFF`

### 6. **Input Fields**
- **Height:** 48px
- **Padding:** 12px 16px
- **Border Radius:** 12px
- **Background:** `#3F3F46`
- **Border:** 1px solid `#3F3F46`
- **Text Color:** `#FFFFFF`
- **Placeholder Color:** `#71717A`
- **Font:** 14px Regular

#### Focus State
- **Border:** 1px solid `#FFA05C`
- **Shadow:** `0 0 0 3px rgba(255, 160, 92, 0.1)`

---

## 📐 Espaciado

### Spacing Scale (pixels)
```
--bapp-space-0:   0px
--bapp-space-1:   4px
--bapp-space-2:   8px
--bapp-space-3:   12px
--bapp-space-4:   16px
--bapp-space-5:   20px
--bapp-space-6:   24px
--bapp-space-8:   32px
--bapp-space-10:  40px
--bapp-space-12:  48px
```

### Common Spacing
- **Page Padding:** 16px (horizontal)
- **Card Padding:** 16px
- **Element Gap:** 12px
- **Section Margin:** 24px

---

## 🔄 Radius & Corners

```
--bapp-radius-none:   0px
--bapp-radius-sm:     8px
--bapp-radius-md:     12px
--bapp-radius-lg:     16px
--bapp-radius-xl:     20px
--bapp-radius-2xl:    24px
--bapp-radius-full:   9999px
```

---

## 🌟 Shadows & Elevation

```
--bapp-shadow-xs:    0 1px 2px rgba(0, 0, 0, 0.20)
--bapp-shadow-sm:    0 2px 8px rgba(0, 0, 0, 0.28)
--bapp-shadow-card:  0 2px 12px rgba(0, 0, 0, 0.32)
--bapp-shadow-md:    0 4px 16px rgba(0, 0, 0, 0.36)
--bapp-shadow-lg:    0 8px 32px rgba(0, 0, 0, 0.46)
--bapp-shadow-primary: 0 4px 24px rgba(255, 160, 92, 0.30)
```

---

## ⚡ Animations & Transitions

### Duration
```
--bapp-transition-fast:   150ms
--bapp-duration-normal:   300ms
--bapp-duration-slow:     500ms
```

### Timing Function
```
--bapp-ease-out:    cubic-bezier(0.25, 0.46, 0.45, 0.94)
--bapp-ease-inout:  cubic-bezier(0.42, 0, 0.58, 1)
```

---

## 📱 Responsive Breakpoints

```
Mobile:   < 640px
Tablet:   640px - 1024px
Desktop:  > 1024px
```

---

## 🎪 Key Design Decisions

1. ✅ **Dark Theme Only** - `#161512` base
2. ✅ **High Contrast** - White on dark for readability
3. ✅ **Accent in Orange** - `#FFA05C` throughout
4. ✅ **Smooth Animations** - 300ms default
5. ✅ **Card-based Layout** - Heavy use of cards with shadows
6. ✅ **Centered FAB** - Custom notch design above tab bar
7. ✅ **Gradient Accents** - For FAB and primary actions

---

## ✅ Implementation Checklist

- [ ] Update `src/theme/variables.scss` con colores correctos
- [ ] Crear `src/theme/typography.scss` con definiciones tipográficas
- [ ] Implementar componentes base (button, card, input)
- [ ] Rediseñar Header desde specs
- [ ] Rediseñar Tab Bar desde specs
- [ ] Rediseñar Cards desde specs
- [ ] Validar en DevTools vs Figma
- [ ] Testing responsive
- [ ] Testing en dispositivos reales
