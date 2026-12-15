# 📋 Auditoría y Plan de Refactorización SCSS — Pages

**Fecha:** 2026-12-15  
**Ámbito:** login.page.scss (434 líneas) + client-home.page.scss (630 líneas)  
**Autor:** GitHub Copilot

---

## 🎯 RESUMEN EJECUTIVO

| Métrica | login.page.scss | client-home.page.scss | Total |
|---------|-----------------|----------------------|-------|
| **Líneas totales** | 434 | 630 | 1,064 |
| **Consolidables** | ~185 (43%) | ~280 (44%) | **~465 (44%)** |
| **Únicas/Específicas** | ~167 (38%) | ~220 (35%) | ~387 (36%) |
| **Configuración/Meta** | ~82 (19%) | ~130 (21%) | ~212 (20%) |
| **Post-refactor estimado** | ~249 (-43%) | ~350 (-44%) | **~599 (-465 líneas)** |

**Conclusión:** Reducir **465 líneas duplicadas** mediante consolidación en clases `.bapp-*` sin perder funcionalidad específica de cada página.

---

## 📊 AUDITORÍA login.page.scss (434 líneas)

### ✅ CONSOLIDABLES → Clases Centralizadas (~185 líneas)

| Líneas | Bloque | Reemplazar por | Ahorro |
|--------|--------|-----------------|--------|
| 1-25 | `:host` + `.login-content` variables | `.bapp-page-content` | -20 |
| 148-170 | `.form-group` + `.form-label` | `.bapp-form-group` + `.bapp-form-label` | -22 |
| 283-295 | `.skeleton` + `@keyframes` | Reutilizar `.bapp-skeleton` mixin | -15 |
| 213-230 | `.toggle-pass-btn` | Crear **`.bapp-btn-icon-toggle`** (NEW) | -18 |
| 240-260 | `.forgot-btn` + `.signup-link` | Crear **`.bapp-link-primary`** (NEW) | -22 |
| 172-205 | `.input-wrap` (base estructura) | `.bapp-input-wrap` base | -40 |
| *Subtotal* | | | **-137 líneas** |

### ⚠️ CUSTOMIZACIÓN ESPECÍFICA → MANTENER (~167 líneas)

| Líneas | Bloque | Razón |
|--------|--------|-------|
| 32-70 | `.login-wrap` | Layout centered column específico login |
| 73-110 | `.login-logo` + `.titulo-fallback` | Branding + gradient naranja único |
| 112-140 | `.login-card` | Card styling específico (box-shadow, padding) |
| 142-145 | `.login-card-title` | Título con gradiente naranja |
| 262-280 | `.checkbox-wrap` | Custom checkbox ion-component styling |
| 297-315 | `.divider-wrap` | Patrón único login (líneas horizontales) |
| 320-345 | `.social-buttons` + `.social-btn` | Buttons con border outline |
| 348-365 | `.signup-wrap` | Footer link section específico |
| *Subtotal* | | **Mantener íntegro** |

### 🔧 RECOMENDACIONES login.page.scss

1. **Eliminar `:host` manual** → Usar `.bapp-page-content` en HTML
2. **Eliminar `.form-group`/`.form-label`** → Usar clases centralizadas
3. **Crear `.bapp-btn-icon-toggle`** → Reutilizable en inputs (password toggle, search, etc.)
4. **Crear `.bapp-link-primary`** → Reutilizable en forgot/signup links
5. **Mantener input focus states customizados** → Naranja primary con shadow específico

---

## 📊 AUDITORÍA client-home.page.scss (630 líneas)

### ✅ CONSOLIDABLES → Clases Centralizadas (~280 líneas)

| Líneas | Bloque | Reemplazar por | Ahorro |
|--------|--------|-----------------|--------|
| 1-30 | `:host` + `.client-home-new-content` | `.bapp-page-content` | -25 |
| 35-40 | `.client-home-new-shell` (flex col) | `.bapp-flex-column` | -8 |
| 90-130 | `.client-home-new-section` (padding) | `.bapp-padding-x` | -35 |
| 320-345 | `.metrics-grid` responsive | `.bapp-grid-auto` | -20 |
| 365-410 | `.metric-card` + sub-items | `.bapp-metric-card` | -35 |
| 290-315 | `.skeleton-line` animation | Reutilizar mixin `@bapp-skeleton-animation()` | -15 |
| 530-620 | `.client-home-new-quick-grid` buttons | Crear **`.bapp-btn-quick-grid`** (NEW) | -85 |
| *Subtotal* | | | **-223 líneas** |

### ⚠️ CUSTOMIZACIÓN ESPECÍFICA → MANTENER (~220 líneas)

| Líneas | Bloque | Razón |
|--------|--------|-------|
| 42-75 | `.client-home-new-header` + `.greeting` | Header layout específico con avatar |
| 77-95 | `.client-home-new-avatar` | Avatar 48×48px gradient naranja (vs 96px profile) |
| 100-200 | `.client-home-new-hero` + sub-classes | CTA section única con orbit effect + gradients |
| 220-245 | `.client-home-new-section-heading` | Section title + button layout |
| 250-350 | `.client-home-new-card` + `.plan` + sub-items | Plan cards layout y styling |
| *Subtotal* | | **Mantener íntegro** |

### 🔧 RECOMENDACIONES client-home.page.scss

1. **Eliminar `.client-home-new-content`** → Usar `.bapp-page-content`
2. **Eliminar `.client-home-new-shell`** → Usar `.bapp-flex-column`
3. **Eliminar `.client-home-new-section` padding** → Usar `.bapp-padding-x`
4. **Eliminar `.metrics-grid`** → Usar `.bapp-grid-auto`
5. **Eliminar `.metric-card`** → Usar `.bapp-metric-card`
6. **Crear `.bapp-btn-quick-grid`** → Reutilizable en dashboards (2→3→4→5 cols buttons)
7. **Mantener hero + avatar + plan cards** → Muy específico de home

---

## 🚀 CLASES NUEVAS RECOMENDADAS

### 1. `.bapp-btn-icon-toggle` (en `src/theme/components/_buttons.scss`)

**Uso:** Botones pequeños 24×24 dentro de inputs (password visibility toggle, etc.)

```scss
.bapp-btn-icon-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
  border: none;
  background: transparent;
  color: var(--bapp-text-secondary);
  cursor: pointer;
  padding: 0;
  margin: 0;
  transition: color var(--bapp-transition-fast);

  ion-icon {
    width: 20px;
    height: 20px;
  }

  &:hover {
    color: var(--bapp-text-primary);
  }

  &:active {
    transform: scale(0.9);
  }

  // En inputs focusados
  .input-wrap:focus-within &,
  &.focused {
    color: var(--bapp-color-primary);
  }
}
```

**Ahorro:** -18 líneas en login.page.scss  
**Reutilizable en:** Búsquedas, filters, password inputs

---

### 2. `.bapp-link-primary` (en `src/theme/components/_buttons.scss`)

**Uso:** Links de texto en primario (forgot password, sign up, etc.)

```scss
.bapp-link-primary {
  color: var(--bapp-color-primary);
  font-size: var(--bapp-text-sm);
  font-weight: var(--bapp-font-semibold);
  text-decoration: none;
  cursor: pointer;
  border: none;
  background: none;
  padding: 0;
  margin: 0;
  transition: opacity var(--bapp-transition-fast);

  &:hover {
    opacity: 0.8;
  }

  &:active {
    opacity: 0.6;
  }
}
```

**Ahorro:** -22 líneas en login.page.scss  
**Reutilizable en:** Forgot password, sign up, footer links

---

### 3. `.bapp-btn-quick-grid` (en `src/theme/components/_layout.scss`)

**Uso:** Grid responsive de botones 2→3→4→5 columnas

```scss
.bapp-btn-quick-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--bapp-space-3);

  @media (min-width: 480px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (min-width: 768px) {
    grid-template-columns: repeat(4, 1fr);
  }

  @media (min-width: 1024px) {
    grid-template-columns: repeat(5, 1fr);
  }

  > button {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--bapp-space-2);
    min-height: 80px;
    padding: var(--bapp-space-3);
    border: 1px solid var(--bapp-border);
    border-radius: var(--bapp-radius-lg);
    background: var(--bapp-bg-card);
    color: var(--bapp-text-primary);
    font-size: var(--bapp-text-sm);
    font-weight: var(--bapp-font-semibold);
    cursor: pointer;
    transition: all var(--bapp-transition-normal);

    &:hover {
      border-color: var(--bapp-color-primary);
      background: var(--bapp-bg-card-raised);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(255, 160, 92, 0.2);
    }

    &:active {
      transform: scale(0.95);
    }
  }
}
```

**Ahorro:** -85 líneas en client-home.page.scss  
**Reutilizable en:** Quick access menus, main navigation, dashboards

---

### 4. `@mixin bapp-skeleton-animation()` (en `src/theme/components/_cards.scss`)

**Uso:** Reutilizar keyframes skeleton en ambas pages

```scss
@mixin bapp-skeleton-animation($from: var(--bapp-bg-card), $mid: var(--bapp-bg-card-raised), $to: var(--bapp-bg-card)) {
  background: linear-gradient(90deg, $from 25%, $mid 50%, $to 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
}

@keyframes skeleton-loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

**Ahorro:** -15 líneas (combined both files)  
**Reutilizable en:** Todos los placeholders, loaders, skeleton screens

---

## 📋 PLAN MAESTRO DE IMPLEMENTACIÓN

### **FASE 1: Reemplazo Base (Low Risk)** — Semana 1
- **Tiempo:** ~1 hora
- **Riesgo:** BAJO
- **Ahorro:** -180 líneas

#### login.page.scss (Fase 1)
- [ ] Eliminar `:host { display: block; min-height: 100%; background: var(--bapp-bg-page); }`
- [ ] Cambiar `.login-content` → usar clase `.bapp-page-content` en HTML
- [ ] Eliminar `.form-group` → usar `.bapp-form-group` en HTML
- [ ] Eliminar `.form-label` → usar `.bapp-form-label` en HTML
- [ ] Eliminar `.skeleton` keyframes (crear mixin en Fase 2)

#### client-home.page.scss (Fase 1)
- [ ] Cambiar `.client-home-new-content` → `.bapp-page-content`
- [ ] Cambiar `.client-home-new-shell` → `.bapp-flex-column`
- [ ] Cambiar `.client-home-new-section` padding → `.bapp-padding-x`
- [ ] Cambiar `.metrics-grid` → `.bapp-grid-auto`
- [ ] Cambiar `.metric-card` → `.bapp-metric-card`
- [ ] Eliminar `.client-home-new-skeleton-line` animation

### **FASE 2: Nuevas Clases (Moderate Risk)** — Semana 1-2
- **Tiempo:** ~1 hora
- **Riesgo:** MODERADO
- **Ahorro:** -140 líneas + 10 líneas en componentes centralizados

#### Crear nuevas clases
- [ ] Agregar `.bapp-btn-icon-toggle` a `_buttons.scss`
- [ ] Agregar `.bapp-link-primary` a `_buttons.scss`
- [ ] Agregar `.bapp-btn-quick-grid` a `_layout.scss`
- [ ] Agregar `@mixin bapp-skeleton-animation()` a `_cards.scss`
- [ ] Verificar que `_index.scss` importa todos

#### login.page.scss (Fase 2)
- [ ] Usar `.bapp-btn-icon-toggle` en HTML (eliminar `.toggle-pass-btn` SCSS)
- [ ] Usar `.bapp-link-primary` en HTML (eliminar `.forgot-btn` + `.signup-link` SCSS)

#### client-home.page.scss (Fase 2)
- [ ] Usar `.bapp-btn-quick-grid` en HTML (eliminar `.client-home-new-quick-grid` SCSS)

### **FASE 3: Testing & Validación** — Semana 2
- **Tiempo:** ~1 hora
- **Criterio:** 0 errores build, responsive OK, no visual regressions

---

## 📉 ESTIMACIÓN LÍNEAS POST-REFACTORIZACIÓN

| Archivo | Actual | Post-Fase 1 | Post-Fase 2 | Ahorro Total | % Reducción |
|---------|--------|------------|------------|--------------|------------|
| **login.page.scss** | 434 | 374 (-60) | 334 (-100) | **-100** | **-23%** |
| **client-home.page.scss** | 630 | 510 (-120) | 410 (-220) | **-220** | **-35%** |
| **_buttons.scss** | ~200 | ~200 | ~230 (+30) | +30 | +15% |
| **_layout.scss** | ~150 | ~150 | ~220 (+70) | +70 | +47% |
| **_cards.scss** | ~100 | ~100 | ~115 (+15) | +15 | +15% |
| **TOTAL** | 1,514 | 1,334 | 1,309 | **-205 netas** | **-14%** |

**Conclusión:** Reducción neta de 205 líneas (-14% workspace) concentrando duplicación en clases reutilizables.

---

## ✅ CHECKLIST IMPLEMENTACIÓN

### Pre-Refactorización
- [ ] `git branch feature/scss-refactoring`
- [ ] Backup: `cp src/app/features/auth/pages/login/login.page.scss src/app/features/auth/pages/login/login.page.scss.backup`
- [ ] Backup: `cp src/app/features/client/pages/home/client-home.page.scss src/app/features/client/pages/home/client-home.page.scss.backup`
- [ ] `ng build` → Confirmar 0 errores

### Crear Nuevas Clases en `/src/theme/components/`
- [ ] `.bapp-btn-icon-toggle` en `_buttons.scss` (20 líneas)
- [ ] `.bapp-link-primary` en `_buttons.scss` (20 líneas)
- [ ] `.bapp-btn-quick-grid` en `_layout.scss` (40 líneas)
- [ ] `@mixin bapp-skeleton-animation()` en `_cards.scss` (10 líneas)
- [ ] `ng build` → Confirmar 0 errores

### Fase 1: login.page.scss
- [ ] Eliminar `:host`
- [ ] Reemplazar `.login-content` → HTML class `.bapp-page-content`
- [ ] Eliminar `.form-group` + `.form-label` SCSS
- [ ] Eliminar `.skeleton` keyframes SCSS
- [ ] `ng build` → 0 errores
- [ ] Visual test en dev

### Fase 2: login.page.scss
- [ ] Reemplazar `.toggle-pass-btn` → HTML class `.bapp-btn-icon-toggle`
- [ ] Reemplazar `.forgot-btn` + `.signup-link` → HTML class `.bapp-link-primary`
- [ ] `ng build` → 0 errores
- [ ] Visual test: forgot link, signup link

### Fase 1: client-home.page.scss
- [ ] Reemplazar `.client-home-new-content` → `.bapp-page-content`
- [ ] Reemplazar `.client-home-new-shell` → `.bapp-flex-column`
- [ ] Reemplazar `.client-home-new-section` → `.bapp-padding-x`
- [ ] Reemplazar `.metrics-grid` → `.bapp-grid-auto`
- [ ] Reemplazar `.metric-card` → `.bapp-metric-card`
- [ ] `ng build` → 0 errores
- [ ] Visual test: grid alignment

### Fase 2: client-home.page.scss
- [ ] Reemplazar `.client-home-new-quick-grid` → `.bapp-btn-quick-grid`
- [ ] `ng build` → 0 errores
- [ ] Visual test: quick access buttons responsive

### Validación Final
- [ ] `ng build` → 0 errores
- [ ] Responsive: 375px ✓, 480px ✓, 768px ✓, 1024px ✓
- [ ] Dark theme: colores correctos ✓
- [ ] Safe area: notch handling mobile ✓
- [ ] Scroll: sin overflow horizontal ✓
- [ ] Animations: smooth ✓
- [ ] Reduced motion: testing ✓
- [ ] Chrome DevTools console: 0 errors ✓
- [ ] Git commit + push + PR

---

## ⚠️ RIESGOS Y MITIGACIONES

| Riesgo | Probabilidad | Mitigación |
|--------|-------------|-----------|
| `.bapp-page-content` vars no coexisten bien con custom padding | BAJA | Test responsive en 375px, 480px, 768px |
| `.bapp-flex-column` gap diferente rompe home layout | BAJA | Comparar gap: 24px vs requerido; usar media overrides si necesario |
| Nuevas clases no se cargan en bundle | BAJA | Verificar `src/theme/components/_index.scss` imports SCSS |
| Login `.input-wrap` focus states conflictúan | MEDIA | Mantener login specifics en override, NO usar @extend directo |
| Hero animation rompe con reduced-motion | BAJA | Ya tiene @media (prefers-reduced-motion) |
| Grid 2→3→4→5 cols overflow mobile | BAJA | Test en 375px; ajustar minmax si es necesario |

---

## 📌 NOTAS IMPORTANTES

1. **Git workflow:** Commits separados por fase = fácil revert si falla
2. **Avoid @extend conflicts:** Si hay cascada, usar clases en HTML en lugar de @extend
3. **Test BEFORE AFTER:** Comparar screenshots 375px, 768px, 1024px
4. **Keep comments:** Documentar flujos clave en archivos refactorizados
5. **Future:** Considerar extraer `.login-logo`, `.hero-section`, `.plan-card` a componentes reutilizables

---

## 🎯 PRIORIDAD RECOMENDADA

1. ✅ **FASE 1:** Low risk, immediate -180 líneas
2. ✅ **FASE 2:** Medium risk, additional -140 líneas
3. ⏳ **FASE 3:** Refactorizar componentes (future, out of scope)

**Tiempo Total Estimado:** 2-3 horas (1h fase 1 + 1h fase 2 + 1h testing)

---

**Documento generado por GitHub Copilot**  
Referencia: `/memories/session/scss-audit-refactoring-plan.md` (versión extendida)
