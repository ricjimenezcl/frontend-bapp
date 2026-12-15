# 🔍 AUDITORÍA DE ARCHIVOS HTML/SCSS - DISEÑO ANTIGUO

**Fecha:** 15 de Diciembre, 2026  
**Propósito:** Identificar elementos del diseño anterior para limpiar e implementar UI Kit

---

## 📋 ARCHIVOS AUDITADOS

### 1. ✅ Login Page
- **Archivo:** `src/app/features/auth/pages/login/login.page.html`
- **SCSS:** `src/app/features/auth/pages/login/login.page.scss` *(vacío)*
- **Estado:** HTML con clases antiguas, SCSS vacío
- **Clases antiguas encontradas:**
  - `.login-content`
  - `.login-bg`
  - `.login-wrap`
  - `.login-logo`
  - `.login-card`
  - `.form-group`
  - `.input-wrap`
  - `.input-wrap-error`
  - `.forgot-wrap`
  - `.login-form`
  - `.error-alert`, `.success-alert`, `.retry-alert`

### 2. ✅ Client Home Page  
- **Archivo:** `src/app/features/client/pages/home/client-home.page.html` (169 líneas)
- **SCSS:** `src/app/features/client/pages/home/client-home.page.scss` (369 líneas)
- **Estado:** HTML + SCSS con diseño antiguo
- **Clases antiguas (HTML):**
  - `.client-home-new-content`
  - `.client-home-new-shell`
  - `.client-home-new-header`
  - `.client-home-new-greeting`
  - `.client-home-new-avatar`
  - `.client-home-new-hero`
  - `.client-home-new-section`
  - `.client-home-new-card`
  - `.metric-card`
  - `.metric-icon`
  - `.metric-title`
  - `.metric-description`
  - `.client-home-new-plan`
  - `.client-home-new-primary`
  - `.client-home-new-secondary`
  - `.client-home-new-quick-grid`

**Variables antiguas (SCSS):** 12 no existentes
  - `--bapp-home-bg` → Cambiar a `--bapp-bg-page`
  - `--bapp-home-text` → Cambiar a `--bapp-text-primary`
  - `--bapp-home-muted` → Cambiar a `--bapp-text-secondary`
  - `--bapp-home-surface` → Cambiar a `--bapp-bg-card`
  - `--bapp-home-surface-raised` → Cambiar a `--bapp-bg-card-raised`
  - `--bapp-home-primary` → Cambiar a `--bapp-color-primary`
  - `--bapp-home-primary-on` → Cambiar a `#FFFFFF` (directo)
  - `--bapp-home-radius-card` → Cambiar a `--bapp-radius-lg`
  - `--bapp-home-radius-panel` → Cambiar a `--bapp-radius-lg`
  - `--bapp-home-gutter` → Cambiar a `--bapp-space-4`
  - `--bapp-home-border` → Cambiar a `--bapp-border`
  - `--bapp-design-shadow-card` → Cambiar a `var(--bapp-shadow-sm)` o valor directo

---

## 🎨 MAPEO DE REEMPLAZOS

### Variables SCSS (Exactos)

| Variable Antigua | Nueva Variable | Valor | Notas |
|-----------------|----------------|-------|-------|
| `--bapp-home-bg` | `--bapp-bg-page` | #161512 | Fondo page |
| `--bapp-home-text` | `--bapp-text-primary` | #E4E4E7 | Texto primario |
| `--bapp-home-muted` | `--bapp-text-secondary` | #A1A1AA | Texto secondary |
| `--bapp-home-surface` | `--bapp-bg-card` | #27272A | Cards nivel 1 |
| `--bapp-home-surface-raised` | `--bapp-bg-card-raised` | #3F3F46 | Cards elevadas |
| `--bapp-home-primary` | `--bapp-color-primary` | #FFA05C | Naranja primary |
| `--bapp-home-primary-on` | (directo) | #FFFFFF | Texto ON naranja |
| `--bapp-home-radius-card` | `--bapp-radius-lg` | 16px | Border radius cards |
| `--bapp-home-radius-panel` | `--bapp-radius-lg` | 16px | Border radius panels |
| `--bapp-home-gutter` | `--bapp-space-4` | 16px | Padding lateral |
| `--bapp-home-border` | `--bapp-border` | #353A40 | Border color |
| `--bapp-design-shadow-card` | `var(--bapp-shadow-sm)` | 0 2px 8px rgba(0,0,0,0.3) | Shadow pequeña |

### Sombras Dinámicas

| Antigua | Nueva | Valor |
|---------|-------|-------|
| `var(--bapp-shadow-primary)` | Eliminar | Usar `var(--bapp-shadow-sm)` |

---

## 🛠️ PLAN DE ACCIÓN

### FASE 1: Limpiar client-home.page.scss (Variables)
**Objetivo:** Reemplazar 12 variables antiguas con variables UI Kit

Reemplazos automáticos:
```scss
✅ --bapp-home-bg         → --bapp-bg-page
✅ --bapp-home-text       → --bapp-text-primary
✅ --bapp-home-muted      → --bapp-text-secondary
✅ --bapp-home-surface    → --bapp-bg-card
✅ --bapp-home-surface-raised → --bapp-bg-card-raised
✅ --bapp-home-primary    → --bapp-color-primary
✅ --bapp-home-primary-on → #FFFFFF
✅ --bapp-home-radius-card → --bapp-radius-lg
✅ --bapp-home-radius-panel → --bapp-radius-lg
✅ --bapp-home-gutter     → --bapp-space-4
✅ --bapp-home-border     → --bapp-border
✅ --bapp-design-shadow-card → --bapp-shadow-sm
```

**Tiempo:** ~15 minutos (automatizado)

---

### FASE 2: Crear login.page.scss nuevo
**Objetivo:** Implementar estilos modernos del UI Kit basados en FIGMA_STYLES_DEMO.html

Componentes a incluir:
- Login form con inputs mejorados
- Error/success alerts
- Gradientes naranja UI Kit
- Responsive mobile-first (375px base)
- Glassmorphism para card si aplica

**Estructura:**
```scss
.login-content
  --background: var(--bapp-bg-page)
  --color: var(--bapp-text-primary)
  
.login-bg
  background: var(--bapp-bg-page)
  
.login-card
  background: var(--bapp-bg-card)
  border: 1px solid var(--bapp-border)
  border-radius: var(--bapp-radius-lg)
  
.login-form
  --input styles con focus naranja UI Kit
  --buttons con gradiente naranja
  
.error-alert, .success-alert
  --colores semantic rojo/verde
```

**Tiempo:** ~30 minutos

---

### FASE 3: Crear client-home.page.scss mejorado
**Objetivo:** Modernizar componentes existentes manteniendo estructura

Cambios:
- Reemplazar variables (Fase 1)
- Mejorar visuales con colores UI Kit
- Agregar efectos hover/active de FIGMA_STYLES_DEMO
- Responsive improved (480/768/1024)
- Gradient buttons naranja

**Tiempo:** ~45 minutos

---

### FASE 4: Validar HTML intacto
**Objetivo:** Verificar que no hay cambios en .ts

**Checklist:**
- ✅ Mantener todas las clases `.class`
- ✅ Mantener toda la lógica Angular
- ✅ Mantener eventos `(click)`, `*ngIf`, etc.
- ✅ Solo visual CSS/SCSS

**Tiempo:** ~10 minutos (revisión)

---

## 📊 RESUMEN DE CAMBIOS

| Elemento | Acción | Prioridad |
|----------|--------|-----------|
| client-home.page.scss | Reemplazar 12 variables | 🔴 ALTA |
| login.page.scss | Crear desde cero | 🔴 ALTA |
| client-home.page.html | Revisar (mantener intacto) | 🟡 MEDIA |
| login.page.html | Revisar (mantener intacto) | 🟡 MEDIA |

---

## ✅ ENTREGABLES

**Después de completar:**
1. ✅ Todas las variables de diseño antiguo reemplazadas
2. ✅ Nuevos estilos con paleta UI Kit (naranja/cyan/purple)
3. ✅ Componentes visuales modernos (inputs, buttons, cards)
4. ✅ Build Angular: 0 errores
5. ✅ HTML intacto (sin cambios funcionales)
6. ✅ Responsive mobile-first (375px base)

---

**Estado:** Listo para ejecutar FASE 1  
**Próximo paso:** Reemplazar variables en client-home.page.scss
