# 🔍 Referencia Rápida — Bloques Específicos (NO Consolidar)

## login.page.scss — Mantener Estos Bloques

### 1. `.login-wrap` (Líneas 32-70)
**Razón:** Layout centered column específico del login  
**Patrón:** Flex centered, variable padding responsive, min-height desktop
```scss
.login-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--bapp-space-6);
  padding: var(--bapp-space-4);  // ← Mobile
  @media (min-width: 768px) {
    padding: 0;  // ← Desktop centered (no padding)
    min-height: calc(100vh - 128px);
  }
}
```
**NO CONSOLIDAR:** No existe `.bapp-centered-column` que sea 100% idéntico

---

### 2. `.login-logo` + `.titulo-fallback` (Líneas 73-110)
**Razón:** Branding específico login (logo, título gradient naranja)  
**Patrón:** Logo container 56×56, título fallback con gradiente
```scss
.logo-container {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
}

.titulo-fallback {
  display: none;
  font-size: var(--bapp-font-2xl);
  font-weight: var(--bapp-font-bold);
  background: linear-gradient(135deg, #FFA05C 0%, #F06500 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```
**NO CONSOLIDAR:** Es 100% específico del logo/branding login

---

### 3. `.login-card` + `.login-card-title` (Líneas 112-145)
**Razón:** Card styling específico login (box-shadow, padding, gradient title)  
**Patrón:** Card 400px max-width, padding 6-8, shadow, gradient title
```scss
.login-card {
  width: 100%;
  max-width: 400px;
  padding: var(--bapp-space-6);  // ← Login uses space-6/8
  background: var(--bapp-bg-card);
  border: 1px solid var(--bapp-border);
  border-radius: var(--bapp-radius-lg);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);  // ← Specific shadow
}

.login-card-title {
  margin: 0 0 var(--bapp-space-6) 0;
  color: var(--bapp-text-primary);
  font-size: var(--bapp-font-2xl);
  font-weight: var(--bapp-font-bold);
  background: linear-gradient(135deg, #FFA05C 0%, #F06500 100%);  // ← Gradient
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```
**NO CONSOLIDAR:** `.bapp-card` es más genérico (padding space-4). Título gradient es específico.

---

### 4. `.input-wrap` CUSTOM STATES (Líneas 172-205)
**Razón:** Input styling específico login (border, focus shadow, error state)  
**Patrón:** 48px min-height, border focus naranja, shadow rgba(255,160,92,0.15)
```scss
.input-wrap {
  display: flex;
  align-items: center;
  gap: var(--bapp-space-2);
  padding: 0 var(--bapp-space-3);
  border: 1px solid var(--bapp-border);
  border-radius: var(--bapp-radius-md);
  background: var(--bapp-bg-input);
  transition: all var(--bapp-transition-fast);
  min-height: 48px;  // ← Login específico

  &:focus-within {
    border-color: var(--bapp-color-primary);
    box-shadow: 0 0 0 3px rgba(255, 160, 92, 0.15);  // ← Naranja shadow
  }

  &.input-wrap-error {
    border-color: var(--bapp-color-danger);
    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
  }
}
```
**PARCIAL CONSOLIDAR:** Base estructura → `.bapp-input-wrap`, pero MANTENER focus/error states en login

---

### 5. `.checkbox-wrap` (Líneas 262-280)
**Razón:** Custom checkbox ion-component styling  
**Patrón:** Flex gap, ion-checkbox custom size/colors
```scss
.checkbox-wrap {
  display: flex;
  align-items: center;
  gap: var(--bapp-space-2);
  margin-top: var(--bapp-space-3);

  ion-checkbox {
    --size: 20px;
    --checkbox-background: var(--bapp-bg-card-raised);
    --checkbox-background-checked: var(--bapp-color-primary);
    --checkbox-border-color: var(--bapp-border);
    --checkbox-border-radius: var(--bapp-radius-sm);
  }

  label {
    color: var(--bapp-text-secondary);
    font-size: var(--bapp-text-sm);
    cursor: pointer;
    margin: 0;
  }
}
```
**NO CONSOLIDAR:** Es customización ion-component específica

---

### 6. `.divider-wrap` (Líneas 297-315)
**Razón:** Patrón único login (líneas horizontales con texto)  
**Patrón:** Flex gap, ::before/::after pseudo-elements líneas
```scss
.divider-wrap {
  display: flex;
  align-items: center;
  gap: var(--bapp-space-3);
  margin: var(--bapp-space-4) 0;
  color: var(--bapp-text-tertiary);
  font-size: var(--bapp-text-sm);

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--bapp-border);
  }
}
```
**NO CONSOLIDAR:** Patrón único divider con pseudo-elements

---

### 7. `.social-buttons` + `.social-btn` (Líneas 320-345)
**Razón:** Social buttons layout específico login  
**Patrón:** Flex column gap, border outline buttons con icon
```scss
.social-buttons {
  display: flex;
  flex-direction: column;
  gap: var(--bapp-space-3);
  margin-top: var(--bapp-space-4);
}

.social-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--bapp-space-2);
  width: 100%;
  min-height: 48px;
  padding: var(--bapp-space-3) var(--bapp-space-4);
  border: 1px solid var(--bapp-border);  // ← Outline
  border-radius: var(--bapp-radius-md);
  background: var(--bapp-bg-card-raised);
  color: var(--bapp-text-primary);
  font-size: var(--bapp-text-sm);
  font-weight: var(--bapp-font-medium);
  cursor: pointer;
  transition: all var(--bapp-transition-fast);

  &:hover {
    background: var(--bapp-bg-input);
    border-color: var(--bapp-border-medium);
  }
}
```
**NO CONSOLIDAR:** Es layout específico social buttons (outline border, full-width)

---

### 8. `.signup-wrap` + `.signup-link` (Líneas 348-365)
**Razón:** Footer link section específico login  
**Patrón:** Flex centered, inline links con color primary
```scss
.signup-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--bapp-space-1);
  margin-top: var(--bapp-space-4);
  text-align: center;
  font-size: var(--bapp-text-sm);
  color: var(--bapp-text-secondary);
}

.signup-link {
  color: var(--bapp-color-primary);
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
}
```
**CONSOLIDAR PARCIAL:** `.signup-link` → nueva clase `.bapp-link-primary`, pero MANTENER `.signup-wrap` layout

---

## client-home.page.scss — Mantener Estos Bloques

### 1. `.client-home-new-header` + `.greeting` (Líneas 42-75)
**Razón:** Header layout específico home (space-between, greeting flex)  
**Patrón:** Flex space-between, greeting flex-col con gaps
```scss
.client-home-new-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;  // ← Específico
  gap: var(--bapp-space-4);
  padding: 0 var(--bapp-space-4);
  @media (min-width: 768px) {
    padding: 0;
  }
}

.client-home-new-greeting {
  display: flex;
  flex-direction: column;
  gap: var(--bapp-space-1);
  flex: 1;
  min-width: 0;

  > h1 {
    margin: 0;
    color: var(--bapp-text-primary);
    font-size: var(--bapp-font-2xl);
    font-weight: var(--bapp-font-bold);
    line-height: 1.2;
    word-break: break-word;
  }
}
```
**NO CONSOLIDAR:** Layout específico greeting header

---

### 2. `.client-home-new-avatar` (Líneas 77-95)
**Razón:** Avatar button 48×48px gradient naranja (distinto de profile 96px)  
**Patrón:** 48×48 flex, border 2px, gradient linear, shadow naranja
```scss
.client-home-new-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  border: 2px solid var(--bapp-border-primary);
  border-radius: var(--bapp-radius-full);
  background: linear-gradient(135deg, #FFA05C 0%, #F06500 100%);
  color: #FFFFFF;
  font-size: var(--bapp-font-lg);
  font-weight: var(--bapp-font-bold);
  cursor: pointer;
  transition: all var(--bapp-transition-normal);
  box-shadow: 0 4px 16px rgba(255, 160, 92, 0.3);
}
```
**NO CONSOLIDAR:** 48px específico home (profile usa 96px). Gradient + shadow únicos.

---

### 3. `.client-home-new-hero` + SUB-CLASES (Líneas 100-200)
**Razón:** CTA section única home con orbit effect, gradients, animations  
**Patrón:** Relative, background gradient, orbit ::after pseudo-element
```scss
.client-home-new-hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: calc(100% - var(--bapp-space-8));
  min-height: 72px;
  margin-left: var(--bapp-space-4);
  margin-right: var(--bapp-space-4);
  padding: var(--bapp-space-4);
  border: 1px solid var(--bapp-border);
  border-radius: var(--bapp-radius-lg);
  background: linear-gradient(135deg, rgba(255, 160, 92, 0.08) 0%, rgba(30, 214, 255, 0.08) 100%);
  color: var(--bapp-text-primary);
  cursor: pointer;
  transition: all var(--bapp-transition-normal);
  gap: var(--bapp-space-3);
  overflow: hidden;

  &:hover {
    border-color: var(--bapp-color-primary);
    background: linear-gradient(135deg, rgba(255, 160, 92, 0.12) 0%, rgba(30, 214, 255, 0.12) 100%);
    transform: translateY(-2px);
  }
}

.client-home-new-hero-orbit {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: radial-gradient(circle at center, rgba(30, 214, 255, 0.15) 0%, transparent 70%);
  pointer-events: none;
}
```
**NO CONSOLIDAR:** Hero section única con orbit effect + animaciones. 100% específica home.

---

### 4. `.client-home-new-section` + `.section-heading` (Líneas 221-245)
**Razón:** Section title + button layout específico  
**Patrón:** Flex space-between, section label uppercase, button primary outline
```scss
.client-home-new-section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;  // ← Específico
  gap: var(--bapp-space-3);

  > div {
    display: flex;
    flex-direction: column;
    gap: var(--bapp-space-1);
    flex: 1;

    > span {
      display: block;
      color: var(--bapp-text-secondary);
      font-size: var(--bapp-text-sm);
      font-weight: var(--bapp-font-semibold);
      text-transform: uppercase;  // ← Section label
      letter-spacing: 0.5px;
    }

    > h2 {
      margin: 0;
      color: var(--bapp-text-primary);
      font-size: var(--bapp-font-xl);
      font-weight: var(--bapp-font-bold);
    }
  }

  > button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: var(--bapp-space-2) var(--bapp-space-3);
    border: 1px solid var(--bapp-border);
    border-radius: var(--bapp-radius-md);
    background: transparent;
    color: var(--bapp-color-primary);
    font-size: var(--bapp-text-sm);
    font-weight: var(--bapp-font-semibold);
    cursor: pointer;
    transition: all var(--bapp-transition-fast);
    white-space: nowrap;

    &:hover {
      background: rgba(255, 160, 92, 0.1);
      border-color: var(--bapp-color-primary);
    }
  }
}
```
**NO CONSOLIDAR:** Section heading + button layout específico home

---

### 5. `.client-home-new-card` + `.client-home-new-plan` (Líneas 250-350)
**Razón:** Card styling específico home (info/plan cards, plan details)  
**Patrón:** Card con gap 3, padding 4, border + shadow, hover transform
```scss
.client-home-new-card {
  display: flex;
  flex-direction: column;
  gap: var(--bapp-space-3);
  padding: var(--bapp-space-4);
  border: 1px solid var(--bapp-border);
  border-radius: var(--bapp-radius-lg);
  background: var(--bapp-bg-card);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);

  h2 {
    margin: 0;
    color: var(--bapp-text-primary);
    font-size: var(--bapp-font-lg);
    font-weight: var(--bapp-font-semibold);
  }

  p {
    margin: 0;
    color: var(--bapp-text-secondary);
    font-size: var(--bapp-text-sm);
    line-height: 1.5;
  }
}

.client-home-new-plan {
  display: flex;
  flex-direction: column;
  gap: var(--bapp-space-3);
  padding: var(--bapp-space-4);
  border: 1px solid var(--bapp-border);
  border-radius: var(--bapp-radius-lg);
  background: var(--bapp-bg-card);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  transition: all var(--bapp-transition-normal);

  &:hover {
    border-color: var(--bapp-color-primary);
    box-shadow: 0 4px 12px rgba(255, 160, 92, 0.2);
  }
}

.client-home-new-plan-title {
  display: flex;
  align-items: flex-start;
  gap: var(--bapp-space-3);
  /* ... sub-styling ... */
}

.client-home-new-plan-detail {
  display: flex;
  align-items: center;
  gap: var(--bapp-space-2);
  color: var(--bapp-text-secondary);
  font-size: var(--bapp-text-sm);

  ion-icon {
    width: 18px;
    height: 18px;
    flex: 0 0 18px;
    color: var(--bapp-color-primary);
  }
}
```
**PARCIAL CONSOLIDAR:** Card base → `.bapp-card`, pero MANTENER plan-specific sub-classes (plan-title, plan-detail, plan-actions)

---

### 6. `.client-home-new-quick-grid` BUTTONS (Líneas 530-620)
**Razón:** Grid responsive buttons 2→3→4→5 cols layout  
**Patrón:** Grid responsive, button flex-col, 80px min-height, icon + label
```scss
.client-home-new-quick-grid {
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
    text-align: center;

    &:hover {
      border-color: var(--bapp-color-primary);
      background: var(--bapp-bg-card-raised);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(255, 160, 92, 0.2);
    }

    &:active {
      transform: scale(0.95);
    }

    > span {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: var(--bapp-radius-md);
      background: rgba(255, 160, 92, 0.15);
      color: var(--bapp-color-primary);

      ion-icon {
        width: 20px;
        height: 20px;
      }
    }

    > strong {
      display: block;
      color: var(--bapp-text-primary);
      font-size: var(--bapp-text-sm);
      font-weight: var(--bapp-font-semibold);
      line-height: 1.3;
    }
  }
}
```
**CONSOLIDAR:** Crear nueva clase `.bapp-btn-quick-grid` y usar en HTML

---

## 📌 RESUMEN CONSOLIDACIÓN POR ARCHIVO

### login.page.scss — MANTENER:
- `.login-wrap` (centered column layout)
- `.login-logo` + `.titulo-fallback` (branding)
- `.login-card` + `.login-card-title` (card styling + gradient)
- `.input-wrap` CUSTOM STATES (focus/error naranja)
- `.checkbox-wrap` (ion-checkbox customization)
- `.divider-wrap` (pseudo-element lines)
- `.social-buttons` + `.social-btn` (social button layout)
- `.signup-wrap` (keep) + `.signup-link` (consolidate to `.bapp-link-primary`)

**Total MANTENER:** ~167 líneas  
**Total CONSOLIDAR:** ~100 líneas (new classes) + 60 líneas (extend existing)

---

### client-home.page.scss — MANTENER:
- `.client-home-new-header` + `.greeting` (header layout)
- `.client-home-new-avatar` (48×48 gradient)
- `.client-home-new-hero` + `.orbit` (CTA section unique)
- `.client-home-new-section-heading` (title + button)
- `.client-home-new-card` + `.client-home-new-plan` (card styling + plan details)
- `.metric-card` SUB-CLASSES (keep plan-specific, metric goes to `.bapp-metric-card`)

**Total MANTENER:** ~220 líneas  
**Total CONSOLIDAR:** `.bapp-btn-quick-grid` (new 90 líneas) + extend existing (~180 líneas)

---

**Referencia para implementación:** Consultar `AUDITORIA_REFACTORIZACION_SCSS.md` para plan completo.
