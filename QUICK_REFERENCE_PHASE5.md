# Quick Reference — Phase 5 New Components

## 🧭 Navigation Components

### Tab Bar (Bottom Fixed Navigation)
```html
<div class="bapp-tab-bar">
  <button class="bapp-tab-btn bapp-tab-btn-active">
    <iconify-icon icon="mdi:home"></iconify-icon>
    <span>Home</span>
  </button>
  <button class="bapp-tab-btn">
    <iconify-icon icon="mdi:search"></iconify-icon>
    <span>Search</span>
  </button>
  <button class="bapp-fab-center">
    <iconify-icon icon="mdi:plus"></iconify-icon>
  </button>
</div>
```

**CSS Classes:**
- `.bapp-tab-bar` — Container (fixed bottom)
- `.bapp-tab-btn` — Tab button (56x56px)
- `.bapp-tab-btn-active` — Active state with 3px underline
- `.bapp-fab-center` — Floating action button (64x64px, gradient)

**Responsive:** Mobile safe-area aware, 80px height

---

### Navigation Pills
```html
<div class="bapp-nav-pills">
  <button class="bapp-nav-pill active">All</button>
  <button class="bapp-nav-pill">Favorites</button>
  <button class="bapp-nav-pill">Recent</button>
</div>
```

**Features:**
- Horizontal scrollable
- Non-fixed positioning
- Pill-shaped border-radius
- Active state: primary background

---

### Breadcrumb
```html
<nav class="bapp-breadcrumb">
  <span class="bapp-breadcrumb-item"><a href="#">Home</a></span>
  <span class="bapp-breadcrumb-item"><a href="#">Products</a></span>
  <span class="bapp-breadcrumb-item active">Details</span>
</nav>
```

**Style:** `/` separator between items, active item primary color

---

### Step Indicator
```html
<div class="bapp-step-indicator">
  <div class="bapp-step completed">
    <div class="bapp-step-circle">1</div>
    <span class="bapp-step-label">Account</span>
  </div>
  <div class="bapp-step active">
    <div class="bapp-step-circle">2</div>
    <span class="bapp-step-label">Details</span>
  </div>
  <div class="bapp-step">
    <div class="bapp-step-circle">3</div>
    <span class="bapp-step-label">Confirm</span>
  </div>
</div>
```

**States:** `.completed`, `.active`, (default: pending)

---

## 🎨 Card Variants

### Plan Card (Warm-up/Main/Cool-down)
```html
<div class="bapp-plan-card">
  <div class="bapp-plan-icon">
    <iconify-icon icon="mdi:fire"></iconify-icon>
  </div>
  <h3 class="bapp-plan-title">Warm-up</h3>
  <p class="bapp-plan-description">5 minutes preparation</p>
</div>
```

**Features:**
- Flexbox column centered
- Hover: -2px translateY + primary border
- Icon: 56x56px circular with 10% opacity background
- Selectable/clickable

---

### Featured Card (With Gradient)
```html
<div class="bapp-featured-card">
  <h2>Premium Membership</h2>
  <p>Get exclusive benefits</p>
  <button class="bapp-btn-primary">Upgrade Now</button>
</div>
```

**Features:**
- Radial gradient background
- Pseudo-element glow effect (top-right)
- Higher shadow (0.3 alpha)
- Hover: -4px translateY

---

### Metric Card Grid
```html
<div class="bapp-metrics-grid">
  <div class="bapp-metric-card-new">
    <iconify-icon class="bapp-icon-badge">mdi:fire</iconify-icon>
    <h4 class="bapp-metric-title">Calories</h4>
    <p class="bapp-metric-description">250 kcal burned</p>
    <span class="bapp-metric-badge">NEW</span>
  </div>
  <!-- ... more cards ... -->
</div>
```

**Features:**
- Responsive auto-fit grid
- Min 100px mobile → 140px desktop
- Icon badge (56x56px)
- Text ellipsis at 2 lines

---

## 🔘 Button Variants

### Icon-Only Button
```html
<button class="bapp-btn-primary btn-icon">
  <iconify-icon icon="mdi:close"></iconify-icon>
</button>

<button class="bapp-btn-secondary btn-icon">
  <iconify-icon icon="mdi:menu"></iconify-icon>
</button>
```

**Classes:** `.btn-icon` modifier on primary/secondary/ghost

---

### Icon + Text Button
```html
<button class="bapp-btn-primary">
  <span class="btn-icon-left">
    <iconify-icon icon="mdi:download"></iconify-icon>
    Download
  </span>
</button>

<button class="bapp-btn-secondary">
  <span class="btn-icon-right">
    Continue
    <iconify-icon icon="mdi:arrow-right"></iconify-icon>
  </span>
</button>
```

**Wrappers:**
- `.btn-icon-left` — icon before text (order: -1)
- `.btn-icon-right` — icon after text (order: 1)

---

## 🎛️ Form Components

### Toggle Switch
```html
<label class="bapp-toggle">
  <div class="bapp-toggle-box" id="toggleNotif">
    <span class="bapp-toggle-circle"></span>
  </div>
  <span class="bapp-toggle-label">Notifications</span>
</label>
```

**Sizing:** 44px × 24px  
**States:** Click to toggle, `.active` class added  
**Animation:** Smooth translate on toggle

---

### Custom Checkbox
```html
<label class="bapp-checkbox">
  <input type="checkbox" id="terms">
  <div class="checkbox-box">
    <iconify-icon icon="mdi:check"></iconify-icon>
  </div>
  <span class="checkbox-label">I agree to terms</span>
</label>
```

**Features:**
- Hidden input + visible overlay
- Iconify checkmark (mdi:check)
- Focus ring: 3px rgba(255,160,92,0.2)
- Disabled: 48% opacity

---

### Custom Radio Button
```html
<label class="bapp-radio">
  <input type="radio" name="option" value="1">
  <div class="radio-box"></div>
  <span class="radio-label">Option 1</span>
</label>
```

**Features:**
- Circular styling (border-radius: 50%)
- Inner dot appears on checked (10x10px)
- Same focus/disabled states as checkbox

---

## 📐 Layout Components

### Grid 3 Columns
```html
<div class="bapp-grid-3">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
  <div>Item 4</div>
</div>
```

**Responsive:**
- Mobile: auto-fit 100px min
- Desktop: 4 columns

---

### Grid 4 Columns
```html
<div class="bapp-grid-4">
  <div>1</div>
  <div>2</div>
  <div>3</div>
  <div>4</div>
</div>
```

**Responsive:**
- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 4 columns

---

### Masonry Layout
```html
<div class="bapp-grid-masonry">
  <div>Short</div>
  <div>Tall item (2x height)</div>
  <div>Medium</div>
</div>
```

**Features:**
- Pinterest-style auto-fill
- 200px min × 200px auto-rows
- 2-row spans on even children

---

## 🎨 Usage Tips

### Iconify Icons (MDI Library)
```html
<!-- Navigation -->
<iconify-icon icon="mdi:home"></iconify-icon>
<iconify-icon icon="mdi:search"></iconify-icon>
<iconify-icon icon="mdi:plus"></iconify-icon>

<!-- Plans -->
<iconify-icon icon="mdi:fire"></iconify-icon>
<iconify-icon icon="mdi:dumbbell"></iconify-icon>
<iconify-icon icon="mdi:cool"></iconify-icon>

<!-- Actions -->
<iconify-icon icon="mdi:check"></iconify-icon>
<iconify-icon icon="mdi:close"></iconify-icon>
<iconify-icon icon="mdi:arrow-right"></iconify-icon>
```

### Color Variables
```scss
background: var(--bapp-bg-card);
color: var(--bapp-text-primary);
border: 1px solid var(--bapp-border);
background: var(--bapp-gradient-primary-radial);
```

### Spacing
```scss
gap: var(--bapp-space-1); // 4px
gap: var(--bapp-space-2); // 8px
gap: var(--bapp-space-3); // 12px
gap: var(--bapp-space-4); // 16px
```

### Transitions
```scss
transition: all var(--bapp-transition-fast);  // 150ms
transition: all var(--bapp-transition-normal); // 300ms
```

---

## 📋 HTML Template Example

```html
<ion-content class="ion-padding">
  <!-- Page Content (above tab bar) -->
  <div class="bapp-page-content">
    <!-- Breadcrumb Navigation -->
    <nav class="bapp-breadcrumb">
      <span class="bapp-breadcrumb-item"><a href="#">Home</a></span>
      <span class="bapp-breadcrumb-item active">Workouts</span>
    </nav>

    <!-- Plan Cards Grid -->
    <div class="bapp-grid-3">
      <div class="bapp-plan-card">
        <div class="bapp-plan-icon">
          <iconify-icon icon="mdi:fire"></iconify-icon>
        </div>
        <h3 class="bapp-plan-title">Warm-up</h3>
        <p class="bapp-plan-description">5 minutes</p>
      </div>
      <!-- ... more cards ... -->
    </div>

    <!-- Metric Cards -->
    <div class="bapp-metrics-grid">
      <div class="bapp-metric-card-new">
        <div class="bapp-icon-badge">
          <iconify-icon icon="mdi:flame"></iconify-icon>
        </div>
        <h4 class="bapp-metric-title">Calories</h4>
        <p class="bapp-metric-description">250 kcal</p>
      </div>
    </div>

    <!-- Toggle Switch -->
    <label class="bapp-toggle">
      <div class="bapp-toggle-box">
        <span class="bapp-toggle-circle"></span>
      </div>
      <span class="bapp-toggle-label">Auto-start next</span>
    </label>
  </div>

  <!-- Tab Bar (fixed bottom) -->
  <div class="bapp-tab-bar">
    <button class="bapp-tab-btn bapp-tab-btn-active">
      <iconify-icon icon="mdi:home"></iconify-icon>
      <span>Home</span>
    </button>
    <button class="bapp-tab-btn">
      <iconify-icon icon="mdi:search"></iconify-icon>
      <span>Search</span>
    </button>
    <button class="bapp-fab-center">
      <iconify-icon icon="mdi:plus"></iconify-icon>
    </button>
  </div>
</ion-content>
```

---

**Version:** 1.0  
**Last Updated:** Phase 5 Completion  
**Status:** ✅ Production Ready  
**Next Reference:** Prioridad 2 Components (Modals, Progress, Skeletons)
