# PHASE 6: Prioridad 2 — Roadmap

## Overview

Después de completar exitosamente **Prioridad 1** con 65% de cobertura (48/74 componentes), iniciamos **Prioridad 2** enfocándose en componentes de presentación de datos y interacción avanzada.

**Estimado:** 2-3 días  
**Componentes nuevos:** ~15-18 clases principales  
**Cobertura esperada:** 80-85%

---

## 1. Modals & Sheets (`_modals.scss`) — 4/4 componentes

### `.bapp-modal-overlay`
```scss
position: fixed;
background: rgba(0,0,0,0.5);
backdrop-filter: blur(4px);
animation: fade-in 300ms ease-out;
```

**Features:**
- Semi-transparent dark overlay
- Backdrop blur effect
- Fade-in animation
- Click to close

### `.bapp-modal`
```html
<div class="bapp-modal-overlay">
  <div class="bapp-modal">
    <div class="bapp-modal-header">
      <h2>Confirm Action</h2>
      <button class="bapp-modal-close">
        <iconify-icon icon="mdi:close"></iconify-icon>
      </button>
    </div>
    <div class="bapp-modal-body">
      <p>Are you sure you want to proceed?</p>
    </div>
    <div class="bapp-modal-footer">
      <button class="bapp-btn-secondary">Cancel</button>
      <button class="bapp-btn-primary">Confirm</button>
    </div>
  </div>
</div>
```

**Features:**
- Centered on screen
- Rounded corners (lg)
- Box shadow with primary color
- Smooth fade-in scale (0.9 → 1)
- Responsive max-width (90vw mobile, 500px desktop)

### `.bapp-sheet-bottom`
```html
<div class="bapp-modal-overlay">
  <div class="bapp-sheet-bottom">
    <div class="bapp-sheet-handle"></div>
    <div class="bapp-sheet-header">
      <h2>Filter Options</h2>
    </div>
    <div class="bapp-sheet-body">
      <!-- Content -->
    </div>
    <div class="bapp-sheet-footer">
      <button class="bapp-btn-primary btn-block">Apply</button>
    </div>
  </div>
</div>
```

**Features:**
- Bottom sheet animation (slideUp)
- Handle indicator (small bar top-center)
- Responsive height (max 90vh)
- Snap to position on drag
- Safe area padding (bottom)

### `.bapp-alert-dialog`
```html
<div class="bapp-modal-overlay">
  <div class="bapp-alert-dialog">
    <iconify-icon class="bapp-alert-icon" icon="mdi:alert-circle"></iconify-icon>
    <h2 class="bapp-alert-title">Warning</h2>
    <p class="bapp-alert-message">This action cannot be undone.</p>
    <div class="bapp-alert-actions">
      <button class="bapp-btn-secondary">Cancel</button>
      <button class="bapp-btn-danger">Delete</button>
    </div>
  </div>
</div>
```

**Features:**
- Smaller than modal (max 400px)
- Icon at top (warning/error/success colors)
- Centered text alignment
- 2-column action buttons

---

## 2. Progress Bars (`_progress.scss`) — 4/4 componentes

### `.bapp-progress-linear`
```html
<div class="bapp-progress-linear">
  <div class="bapp-progress-bar" style="width: 65%"></div>
</div>
```

**Features:**
- Rounded pill-style bar
- 8px height
- Primary gradient
- Animated width change (500ms)
- Optional label overlay

### `.bapp-progress-linear-labels`
```html
<div class="bapp-progress-linear">
  <div class="bapp-progress-bar" style="width: 65%">65%</div>
</div>
```

**Features:**
- Text label inside bar
- White text, right-aligned
- Visible at 30%+ width

### `.bapp-progress-circular`
```html
<div class="bapp-progress-circular" style="--progress: 75;">
  <svg viewBox="0 0 100 100">
    <circle class="bapp-progress-bg"></circle>
    <circle class="bapp-progress-track" style="stroke-dashoffset: calc(282.74 * (1 - var(--progress)/100))"></circle>
  </svg>
  <div class="bapp-progress-label">75%</div>
</div>
```

**Features:**
- Circular SVG-based progress
- 56x56px default (variants: sm/lg/xl)
- Animated stroke-dasharray
- Center label
- Gradient stroke color

### `.bapp-progress-steps`
```html
<div class="bapp-progress-steps">
  <div class="bapp-step-dot completed">1</div>
  <div class="bapp-step-line completed"></div>
  <div class="bapp-step-dot active">2</div>
  <div class="bapp-step-line"></div>
  <div class="bapp-step-dot">3</div>
</div>
```

**Features:**
- Multi-step progress indicator
- Connected dots with lines
- Color change on completed/active
- Flexible for N steps

---

## 3. Skeleton Loaders (`_skeleton.scss`) — Mejorado

### `.bapp-skeleton-line`
```html
<div class="bapp-skeleton-line"></div>
<div class="bapp-skeleton-line" style="width: 80%"></div>
```

**Features:**
- Text skeleton (120px default)
- Shimmer animation
- Responsive width

### `.bapp-skeleton-avatar`
```html
<div class="bapp-skeleton-avatar"><!-- 48x48px --></div>
<div class="bapp-skeleton-avatar lg"><!-- 80x80px --></div>
```

**Features:**
- Circular skeleton
- Size variants (sm/md/lg/xl)
- Same shimmer as line

### `.bapp-skeleton-card`
```html
<div class="bapp-skeleton-card">
  <div class="bapp-skeleton-avatar"></div>
  <div class="bapp-skeleton-line"></div>
  <div class="bapp-skeleton-line" style="width: 60%"></div>
</div>
```

**Features:**
- Pre-composed card structure
- 100% width, responsive height
- Multiple lines pattern

### `.bapp-skeleton-image`
```html
<div class="bapp-skeleton-image"><!-- 100% x 200px --></div>
```

**Features:**
- Full-width image placeholder
- 16:9 aspect ratio
- Shimmer animation

---

## 4. Avatar Variants (`_avatar.scss`) — Extendido

### `.bapp-avatar-status`
```html
<div class="bapp-avatar-status">
  <img src="user.png" alt="User" class="bapp-avatar lg">
  <span class="bapp-status-dot online"></span>
</div>
```

**Features:**
- Dot indicator (top-right)
- Status colors: online (green), away (yellow), offline (gray)
- 10x10px dot default

### `.bapp-avatar-badge`
```html
<div class="bapp-avatar-badge">
  <img src="user.png" alt="User" class="bapp-avatar md">
  <span class="bapp-avatar-badge-icon">
    <iconify-icon icon="mdi:check"></iconify-icon>
  </span>
</div>
```

**Features:**
- Circular badge bottom-right
- 24x24px badge with icon
- Verified/premium indicators

### `.bapp-avatar-group`
```html
<div class="bapp-avatar-group">
  <img src="user1.png" class="bapp-avatar md">
  <img src="user2.png" class="bapp-avatar md">
  <img src="user3.png" class="bapp-avatar md">
  <span class="bapp-avatar-more">+5</span>
</div>
```

**Features:**
- Overlapping layout (-8px margin)
- Max 3 visible, "+N" for rest
- Hover: expand tooltip

### `.bapp-avatar-initials`
```html
<div class="bapp-avatar-initials">
  <span>JD</span>
</div>
```

**Features:**
- Fallback when no image
- Colored background (hash of initials)
- Typography centered

---

## 5. Additional Components

### Rating/Stars (`_rating.scss`)
```html
<div class="bapp-rating">
  <iconify-icon icon="mdi:star" class="active"></iconify-icon>
  <iconify-icon icon="mdi:star" class="active"></iconify-icon>
  <iconify-icon icon="mdi:star" class="active"></iconify-icon>
  <iconify-icon icon="mdi:star-half"></iconify-icon>
  <iconify-icon icon="mdi:star-outline"></iconify-icon>
  <span class="bapp-rating-value">3.5 (128)</span>
</div>
```

### Carousel (`_carousel.scss`)
```html
<div class="bapp-carousel">
  <div class="bapp-carousel-track">
    <div class="bapp-carousel-slide">Item 1</div>
    <div class="bapp-carousel-slide">Item 2</div>
  </div>
  <button class="bapp-carousel-btn prev"></button>
  <button class="bapp-carousel-btn next"></button>
  <div class="bapp-carousel-dots">
    <button class="bapp-dot active"></button>
    <button class="bapp-dot"></button>
  </div>
</div>
```

---

## Implementation Schedule

| Día | Componente | Líneas | Clases |
|-----|-----------|--------|--------|
| 1 | Modals & Sheets | 180 | 8 |
| 1 | Progress Bars | 150 | 6 |
| 2 | Skeletons (mejorado) | 100 | 5 |
| 2 | Avatar Variants | 120 | 6 |
| 3 | Rating/Stars | 80 | 3 |
| 3 | Carousel | 140 | 5 |
| **Total** | **~6 archivos** | **~770** | **~33** |

---

## Expected Coverage After Phase 6

| Categoría | Prioridad 1 | Prioridad 2 | Total |
|-----------|------------|-----------|-------|
| Buttons | 100% | — | 100% |
| Cards | 100% | — | 100% |
| Forms | 100% | — | 100% |
| Layout | 100% | — | 100% |
| Navigation | 100% | — | 100% |
| Menu | 100% | — | 100% |
| Modals | 25% | **+75%** | **100%** |
| Avatar | 40% | **+30%** | **70%** |
| Progress | 0% | **+100%** | **100%** |
| Rating | 0% | **+100%** | **100%** |
| Carousel | 0% | **+100%** | **100%** |
| Other | <10% | +10% | ~20% |
| **TOTAL** | **65%** | **+20%** | **85%** |

---

## Key Design Decisions

1. **Modals:** Overlay + fade-in for modals, slideUp for sheets (iOS-style)
2. **Progress:** SVG for circular (smooth curves), div for linear (simpler)
3. **Skeletons:** Shimmer animation consistent with existing pattern
4. **Avatars:** Group layout with negative margin overlap
5. **Rating:** Iconify stars (mdi:star, mdi:star-half, mdi:star-outline)

---

## Dependencies

**To start Prioridad 2:**
- ✅ Prioridad 1 completed (all 48 components)
- ✅ Compilation verified (0 errors)
- ✅ Variables system stable
- ✅ Iconify MDI library ready

---

## Prioridad 3 (Beyond Phase 6)

- Advanced form components (file upload, date picker)
- Carousels/Swiper with touch gestures
- Animations library (entrance, exit, attention)
- Responsive utilities (containers, grids)
- Dark mode refinements

**Est. coverage:** 95%

---

**Next Phase Start:** When Phase 5 delivery is confirmed ready  
**Status:** 🎯 Ready for Implementation  
**Owner:** Design System Team
