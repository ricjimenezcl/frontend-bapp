# 🎯 Referencia de Código — Cambios Línea por Línea

## login.page.scss — Cambios Específicos

### ELIMINAR (Líneas 1-10): :host y ion-content variables

```scss
// ❌ ELIMINAR ESTO (20 líneas)
:host {
  display: block;
  min-height: 100%;
  background: var(--bapp-bg-page);
}

.login-content {
  --background: var(--bapp-bg-page);
  --color: var(--bapp-text-primary);
  --padding-top: 32px;
  --padding-bottom: 32px;
  --padding-start: var(--bapp-space-4);
  --padding-end: var(--bapp-space-4);

  @media (min-width: 768px) {
    --padding-top: 64px;
    --padding-bottom: 64px;
    --padding-start: var(--bapp-space-8);
    --padding-end: var(--bapp-space-8);
  }
}
```

**Reemplazo en HTML:** Agregar clase `.bapp-page-content` al elemento `ion-content`

```html
<!-- ANTES -->
<ion-content class="login-content">

<!-- DESPUÉS -->
<ion-content class="bapp-page-content">
```

---

### ELIMINAR (Líneas 148-170): .form-group y .form-label

```scss
// ❌ ELIMINAR ESTO (22 líneas)
.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--bapp-space-2);
}

.form-label {
  color: var(--bapp-text-primary);
  font-size: var(--bapp-text-sm);
  font-weight: var(--bapp-font-semibold);
  margin: 0;
}
```

**Reemplazo en HTML:** Usar clases centralizadas

```html
<!-- ANTES -->
<div class="form-group">
  <label class="form-label">Email</label>
  <div class="input-wrap">...</div>
</div>

<!-- DESPUÉS -->
<div class="bapp-form-group">
  <label class="bapp-form-label">Email</label>
  <div class="input-wrap">...</div>
</div>
```

---

### REEMPLAZAR (Líneas 213-230): .toggle-pass-btn → NEW CLASS

```scss
// ❌ ELIMINAR ESTO (18 líneas)
.toggle-pass-btn {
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
}

.input-wrap:focus-within .toggle-pass-btn {
  color: var(--bapp-color-primary);
}
```

**Reemplazo en HTML:** Usar clase `.bapp-btn-icon-toggle`

```html
<!-- ANTES -->
<button class="toggle-pass-btn">
  <ion-icon name="eye"></ion-icon>
</button>

<!-- DESPUÉS -->
<button class="bapp-btn-icon-toggle">
  <ion-icon name="eye"></ion-icon>
</button>
```

**Nota:** La clase `.bapp-btn-icon-toggle` debe ser creada en `_buttons.scss` (ver plan)

---

### REEMPLAZAR (Líneas 240-260): .forgot-btn y .signup-link → NEW CLASS

```scss
// ❌ ELIMINAR ESTO (22 líneas)
.forgot-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: calc(var(--bapp-space-3) * -1);
}

.forgot-btn {
  color: var(--bapp-color-primary);
  font-size: var(--bapp-text-sm);
  font-weight: var(--bapp-font-medium);
  background: none;
  border: none;
  cursor: pointer;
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

// En .signup-wrap:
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

  &:active {
    opacity: 0.6;
  }
}
```

**Reemplazo en HTML:** Usar clase `.bapp-link-primary`

```html
<!-- ANTES -->
<div class="forgot-wrap">
  <button class="forgot-btn">Olvidé mi contraseña</button>
</div>

<div class="signup-wrap">
  Texto <a class="signup-link" href="/signup">Regístrate</a>
</div>

<!-- DESPUÉS -->
<div>
  <button class="bapp-link-primary">Olvidé mi contraseña</button>
</div>

<div class="signup-wrap">
  Texto <a class="bapp-link-primary" href="/signup">Regístrate</a>
</div>
```

**Nota:** La clase `.bapp-link-primary` debe ser creada en `_buttons.scss` (ver plan)

---

### ELIMINAR (Líneas 283-295): .skeleton keyframes

```scss
// ❌ ELIMINAR ESTO (15 líneas)
.skeleton {
  background: linear-gradient(
    90deg,
    var(--bapp-bg-card) 25%,
    var(--bapp-bg-card-raised) 50%,
    var(--bapp-bg-card) 75%
  );
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
}

@keyframes skeleton-loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
```

**Reemplazo en SCSS:** Usar mixin centralizado

```scss
// ANTES
.skeleton {
  background: linear-gradient(...);
  animation: skeleton-loading 1.5s infinite;
}
@keyframes skeleton-loading { ... }

// DESPUÉS
.skeleton {
  @include bapp-skeleton-animation();
}
```

**Nota:** El mixin `@mixin bapp-skeleton-animation()` debe ser creado en `_cards.scss` (ver plan)

---

### MANTENER (67 líneas intactas):
- `.login-wrap` (Líneas 32-70)
- `.login-logo` + `.titulo-fallback` (Líneas 73-110)
- `.login-card` + `.login-card-title` (Líneas 112-145)
- `.input-wrap` CUSTOM STATES (Líneas 172-205)
- `.checkbox-wrap` (Líneas 262-280)
- `.divider-wrap` (Líneas 297-315)
- `.social-buttons` + `.social-btn` (Líneas 320-345)
- `.signup-wrap` LAYOUT (Líneas 348-365)
- `@media (prefers-reduced-motion)` (Líneas 368-374)

---

## client-home.page.scss — Cambios Específicos

### REEMPLAZAR (Líneas 1-30): :host y .client-home-new-content

```scss
// ❌ ELIMINAR ESTO (25 líneas)
:host {
  display: block;
  min-height: 100%;
  background: var(--bapp-bg-page);
}

.client-home-new-content {
  --background: var(--bapp-bg-page);
  --color: var(--bapp-text-primary);
  --padding-top: 12px;
  --padding-bottom: calc(96px + env(safe-area-inset-bottom));
  --padding-start: var(--bapp-space-4);
  --padding-end: var(--bapp-space-4);

  @media (min-width: 768px) {
    --padding-start: var(--bapp-space-8);
    --padding-end: var(--bapp-space-8);
  }
}
```

**Reemplazo en HTML:**

```html
<!-- ANTES -->
<ion-content class="client-home-new-content">

<!-- DESPUÉS -->
<ion-content class="bapp-page-content">
```

**Nota:** Si necesita custom bottom padding, agregar clase adicional

```html
<ion-content class="bapp-page-content client-home-custom-bottom">
  ...
</ion-content>
```

```scss
// En client-home.page.scss (nuevo)
.client-home-custom-bottom {
  --padding-bottom: calc(96px + env(safe-area-inset-bottom));
}
```

---

### REEMPLAZAR (Líneas 35-40): .client-home-new-shell

```scss
// ❌ ELIMINAR ESTO (8 líneas)
.client-home-new-shell {
  display: flex;
  flex-direction: column;
  gap: var(--bapp-space-6);
  padding: var(--bapp-space-4) 0;
  min-height: 100%;

  @media (min-width: 1024px) {
    max-width: 900px;
    margin-left: auto;
    margin-right: auto;
  }
}
```

**Reemplazo en HTML:** Usar clase `.bapp-flex-column`

```html
<!-- ANTES -->
<div class="client-home-new-shell">

<!-- DESPUÉS -->
<div class="bapp-flex-column">
```

**Nota:** Si necesita max-width desktop, agregar `.bapp-container-max`

```html
<div class="bapp-flex-column bapp-container-max">
```

---

### REEMPLAZAR (Líneas 90-130): .client-home-new-section

```scss
// ❌ ELIMINAR ESTO (35 líneas)
.client-home-new-section {
  display: flex;
  flex-direction: column;
  gap: var(--bapp-space-4);
  padding: 0 var(--bapp-space-4);

  @media (min-width: 480px) {
    padding: 0 var(--bapp-space-6);
  }

  @media (min-width: 768px) {
    padding: 0;
  }
}
```

**Reemplazo en HTML:** Usar clase `.bapp-padding-x`

```html
<!-- ANTES -->
<section class="client-home-new-section">

<!-- DESPUÉS -->
<section class="bapp-padding-x bapp-flex-column">
```

---

### REEMPLAZAR (Líneas 320-345): .metrics-grid

```scss
// ❌ ELIMINAR ESTO (20 líneas)
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: var(--bapp-space-3);

  @media (min-width: 480px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (min-width: 768px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (min-width: 1024px) {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

**Reemplazo en HTML:** Usar clase `.bapp-grid-auto`

```html
<!-- ANTES -->
<div class="metrics-grid">

<!-- DESPUÉS -->
<div class="bapp-grid-auto">
```

---

### REEMPLAZAR (Líneas 365-410): .metric-card + sub-classes

```scss
// ❌ ELIMINAR ESTO (35 líneas)
.metric-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--bapp-space-2);
  min-height: 100px;
  padding: var(--bapp-space-3);
  border: 1px solid var(--bapp-border);
  border-radius: var(--bapp-radius-lg);
  background: var(--bapp-bg-card);
  color: var(--bapp-text-primary);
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

  &.skeleton {
    border: none;
    background: linear-gradient(...);
    animation: skeleton-loading 1.5s infinite;
    cursor: not-allowed;
  }
}

.metric-icon { ... }
.metric-title { ... }
.metric-description { ... }
```

**Reemplazo en HTML:** Usar clase `.bapp-metric-card`

```html
<!-- ANTES -->
<div class="metric-card">
  <span class="metric-icon">...</span>
  <h3 class="metric-title">...</h3>
  <p class="metric-description">...</p>
</div>

<!-- DESPUÉS -->
<div class="bapp-metric-card">
  <span class="metric-icon">...</span>
  <h3 class="metric-title">...</h3>
  <p class="metric-description">...</p>
</div>
```

**Nota:** Las clases `.metric-icon`, `.metric-title`, `.metric-description` están en `.bapp-metric-card`

---

### REEMPLAZAR (Líneas 530-620): .client-home-new-quick-grid → NEW CLASS

```scss
// ❌ ELIMINAR ESTO (90 líneas)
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

**Reemplazo en HTML:** Usar clase `.bapp-btn-quick-grid`

```html
<!-- ANTES -->
<div class="client-home-new-quick-grid">
  <button>
    <span><ion-icon></ion-icon></span>
    <strong>Acción</strong>
  </button>
</div>

<!-- DESPUÉS -->
<div class="bapp-btn-quick-grid">
  <button>
    <span><ion-icon></ion-icon></span>
    <strong>Acción</strong>
  </button>
</div>
```

**Nota:** La clase `.bapp-btn-quick-grid` debe ser creada en `_layout.scss` (ver plan)

---

### REEMPLAZAR (Líneas 290-315): .client-home-new-skeleton-line

```scss
// ❌ ELIMINAR ESTO (15 líneas)
.client-home-new-skeleton-line {
  display: block;
  height: 16px;
  margin-bottom: var(--bapp-space-3);
  border-radius: var(--bapp-radius-sm);
  background: linear-gradient(
    90deg,
    var(--bapp-bg-card-raised) 25%,
    var(--bapp-bg-input) 50%,
    var(--bapp-bg-card-raised) 75%
  );
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;

  &:last-child {
    margin-bottom: 0;
  }
}
```

**Reemplazo en SCSS:** Usar mixin centralizado

```scss
// ANTES
.client-home-new-skeleton-line {
  background: linear-gradient(...);
  animation: skeleton-loading 1.5s infinite;
}

// DESPUÉS
.client-home-new-skeleton-line {
  @include bapp-skeleton-animation();
}
```

**Nota:** El mixin `@mixin bapp-skeleton-animation()` debe ser creado en `_cards.scss` (ver plan)

---

### MANTENER (220 líneas intactas):
- `.client-home-new-header` + `.greeting` (Líneas 42-75)
- `.client-home-new-avatar` (Líneas 77-95)
- `.client-home-new-hero` + `.orbit` + sub-classes (Líneas 100-200)
- `.client-home-new-section-heading` + button (Líneas 221-245)
- `.client-home-new-card` + `.client-home-new-plan` + sub-classes (Líneas 250-350)
- `.client-home-new-plan-actions` (Líneas 350-355)
- `@media (prefers-reduced-motion)` (Líneas 630-640)

---

## Resumen de Cambios

| Archivo | Eliminar | Reemplazar | Mantener | Ahorro |
|---------|----------|-----------|----------|--------|
| **login.page.scss** | 72 líneas | 60 líneas | 167 líneas | -100 |
| **client-home.page.scss** | 100 líneas | 180 líneas | 220 líneas | -220 |
| **TOTAL PAGES** | 172 líneas | 240 líneas | 387 líneas | **-320** |
| **+ Clases nuevas** | — | — | — | +110 |
| **NETO** | — | — | — | **-210** |

**Referencia:** Ver [AUDITORIA_REFACTORIZACION_SCSS.md](AUDITORIA_REFACTORIZACION_SCSS.md) para plan completo
