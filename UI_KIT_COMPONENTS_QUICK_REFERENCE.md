# 🎨 Matriz de Componentes UI Kit - Referencia Rápida

## 🎯 Componentes por Uso Frecuente

| Prioridad | Componente | Uso | Variantes | Complejidad | Archivo SVG |
|-----------|-----------|-----|-----------|------------|------------|
| 🔴 MVP | Button | CTA, Form Submit, Actions | 5 | Baja | Todos |
| 🔴 MVP | Input | Form, Search, Data Entry | 6 | Baja | login.svg, Create plan.svg |
| 🔴 MVP | Card | Container, List Item | 5 | Baja | Homeage.svg, goals.svg |
| 🔴 MVP | Badge | Status, Achievement | 4 | Baja | goals.svg, workout complete.svg |
| 🔴 MVP | Toggle | Settings, Feature Control | 2 | Baja | Settings.svg |
| 🟡 V1 | Avatar | User ID, Profile | 4 | Baja | profile.svg |
| 🟡 V1 | Modal | Dialog, Confirmation | 5 | Media | workout complete.svg |
| 🟡 V1 | Header | Page Title, Navigation | 5 | Media | Todos |
| 🟡 V1 | Progress Bar | Progress, Status | 3 | Media | goals.svg, Calorie tracking.svg |
| 🟡 V1 | Bottom Nav | Primary Navigation | 1 | Media | Homeage.svg |
| 🟢 V2 | Stepper | Multi-step Form | 3 | Media | Create plan.svg |
| 🟢 V2 | Settings Item | Settings Menu | 1 | Media | Settings.svg |
| 🟢 V2 | Timer | Workout Timer | 1 | Alta | workout.svg |
| 🟢 V2 | Stat Display | Metrics | 3 | Media | goals.svg, profile.svg |
| 🟢 V2 | Achievement Badge | Unlocks | 1 | Alta | workout complete.svg |

**Legenda:**
- 🔴 MVP (Producto Mínimo Viable) - Implementar primero
- 🟡 V1 (Versión 1.0) - Implementar segundo
- 🟢 V2 (Versión 2.0) - Implementar después

---

## 🎨 Paleta Visual Rápida

### Colores por Función

```
┌─ BRANDING (Naranja)
│  ├─ #CD5B0A ◼ Primary (13 uses)
│  ├─ #F06500 ◼ Hover (20 uses)
│  ├─ #FFA05C ◼ Light (22 uses)
│  └─ #EA8945 ◼ Medium (16 uses)
│
├─ ACENTO (Cyan/Púrpura)
│  ├─ #1ED6FF ◼ Cyan (2 uses)
│  └─ #5F5FFF ◼ Purple (2 uses)
│
├─ FONDOS (Dark)
│  ├─ #121416 ◼ Primary (23 uses)
│  ├─ #17191C ◼ Secondary (8 uses)
│  └─ #1A1D23 ◼ Tertiary (0 uses)
│
├─ BORDES (Gris)
│  ├─ #353A40 ◼ Primary (23 uses)
│  ├─ #32383E ◼ Secondary (8 uses)
│  └─ #505962 ◼ Tertiary (15 uses)
│
├─ TEXTO (Escala)
│  ├─ #E4E4E7 ◼ Primario (3 uses)
│  ├─ #A1A1AA ◼ Secundario (20 uses)
│  └─ #71717A ◼ Deshabilitado (9 uses)
│
└─ SEMÁNTICO
   ├─ #52C76C ◼ Success (1 use)
   ├─ #F12B10 ◼ Danger (1 use)
   └─ #D7A422 ◼ Warning (1 use)
```

---

## 📐 Tabla de Dimensiones Estándar

| Elemento | Dimensión | Uso |
|----------|-----------|-----|
| **Altura Mínima Touch** | 48px | Buttons, Inputs, Tab Items |
| **Altura Tab** | 56px | Navigation, Settings Item |
| **Altura Header Simple** | 44-56px | Page Headers |
| **Altura Header Hero** | 120px+ | Profile, Dashboard |
| **Ancho Teléfono** | 375px | Base Design |
| **Avatar Small** | 32px | Comments, Lists |
| **Avatar Medium** | 48px | Standard |
| **Avatar Large** | 64px | Hero |
| **Avatar XL** | 96px | Profile Header |
| **Card Min Height** | 80px | Minimal Card |
| **Card Typical** | 120-160px | Standard Card |
| **Padding Estándar** | 16px | Cards, Sections |
| **Padding Amplio** | 24px | Major Sections |

---

## 🏗️ Jerarquía de Componentes

```
┌─────────────────────────────────────────────────────┐
│                   APP LAYOUT                        │
├─────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────┐ │
│  │            HEADER / NAV (BappHeader)           │ │
│  └────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────┐ │
│  │          PAGE CONTENT (Scrollable)             │ │
│  │  ┌──────────────────────────────────────────┐  │ │
│  │  │ SECTION / CARD (BappCard)                │  │ │
│  │  │ ┌────────────────────────────────────┐   │  │ │
│  │  │ │ Row: Avatar + Text + Badge         │   │  │ │
│  │  │ │ ┌──────────────────────────────┐   │   │  │ │
│  │  │ │ │ BappAvatar (32-96px)         │   │   │  │ │
│  │  │ │ ├──────────────────────────────┤   │   │  │ │
│  │  │ │ │ Stat (Icon + Number + Label) │   │   │  │ │
│  │  │ │ └──────────────────────────────┘   │   │  │ │
│  │  │ └────────────────────────────────────┘   │  │ │
│  │  │                                            │  │ │
│  │  │ Row: Progress Bar + Label                 │  │ │
│  │  │ Row: Toggle + Label (BappToggle)          │  │ │
│  │  │ Row: Input + Label (BappInput)            │  │ │
│  │  └──────────────────────────────────────────┘  │ │
│  │                                                 │ │
│  │  ┌──────────────────────────────────────────┐  │ │
│  │  │ BUTTONS ROW                              │  │ │
│  │  │ [BappButton Primary] [BappButton Outline] │  │ │
│  │  └──────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────┐ │
│  │       BOTTOM NAVIGATION (BappBottomNav)        │ │
│  └────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

---

## 🔄 Flujo de Componentes en Páginas

### Login Flow
```
┌─ BappHeader (con logo)
├─ BappInput (email)
├─ BappInput (password)
├─ BappButton (Sign In)
├─ Divider
├─ BappButton (Google)
├─ BappButton (Apple)
└─ Text Link (Recovery / Sign Up)
```

### Profile Flow
```
┌─ BappHeader (Hero with Avatar + Background)
│  ├─ BappAvatar (96px)
│  └─ Gradient Overlay
├─ BappCard (Profile Info)
│  ├─ BappStat (Workouts)
│  ├─ BappStat (Calories)
│  └─ BappStat (Duration)
├─ BappCard (Achievements)
│  ├─ BappAchievementBadge
│  └─ BappBadge
├─ BappButton (Edit Profile)
└─ BappButton (Settings)
```

### Settings Flow
```
┌─ BappHeader (simple)
└─ Repeating:
   ├─ BappSettingsItem
   │  ├─ Icon
   │  ├─ Label
   │  └─ BappToggle
   └─ Divider
```

### Workout Flow
```
┌─ BappHeader (Exercise name)
├─ BappCard (Exercise Detail)
│  ├─ Image
│  ├─ Instructions
│  └─ BappButton (Start)
└─ Floating:
   ├─ BappTimer (MM:SS)
   ├─ BappProgressBar (reps/sets)
   ├─ BappButton (Play)
   ├─ BappButton (Pause)
   └─ BappButton (Next)
```

### Workout Complete Flow
```
┌─ Full Screen Modal (BappModal)
│  ├─ BappAchievementBadge (animated)
│  ├─ BappStat (Duration)
│  ├─ BappStat (Calories)
│  ├─ BappStat (Reps)
│  ├─ BappButton (Share)
│  └─ BappButton (Done)
```

---

## 📦 Dependencias de Componentes

```
BappButton
  ├─ Usada en: Todos los componentes que necesitan CTA
  └─ Depende de: Ninguno

BappInput
  ├─ Usada en: Formularios, búsqueda
  └─ Depende de: FormControl (Angular)

BappCard
  ├─ Usada en: Listas, grillas, contenedores
  └─ Depende de: BappBadge (opcional)

BappBadge
  ├─ Usada en: BappCard, BappStat, Badges standalone
  └─ Depende de: Ninguno

BappToggle
  ├─ Usada en: Settings, Feature flags
  └─ Depende de: ngModel o FormControl

BappAvatar
  ├─ Usada en: BappHeader, BappCard, Profile
  └─ Depende de: Ninguno

BappModal
  ├─ Usada en: Confirmaciones, popups, Workout complete
  └─ Depende de: BappButton, otro contenido

BappHeader
  ├─ Usada en: Todas las páginas
  └─ Depende de: Ninguno (pero contiene BappButton)

BappProgressBar
  ├─ Usada en: Goals, Workout, Tracking
  └─ Depende de: Ninguno

BappBottomNav
  ├─ Usada en: Home, ubication app-wide
  └─ Depende de: Routing

BappStepper
  ├─ Usada en: Create plan, Multi-step forms
  └─ Depende de: Ninguno

BappSettingsItem
  ├─ Usada en: Settings página
  └─ Depende de: BappToggle, Icon

BappTimer
  ├─ Usada en: Workout, Workout complete
  └─ Depende de: Ninguno

BappStat
  ├─ Usada en: Dashboard, Profile, Goals
  └─ Depende de: Icon

BappAchievementBadge
  ├─ Usada en: Workout complete, Goals
  └─ Depende de: Ninguno
```

---

## 🎪 Variantes Visuales por Componente

### BappButton
```
Primary (Orange)       │ [Sign Up] ◀─ #CD5B0A
Primary Hover (Darker) │ [Sign Up] ◀─ #F06500
Secondary             │ [Cancel]  ◀─ #353A40
Outline               │ [Help]    ◀─ Border #353A40
Danger                │ [Delete]  ◀─ #F12B10
Ghost                 │ [Learn]   ◀─ No background
Disabled              │ [×Send]   ◀─ Grayed out
Loading               │ [..Save]  ◀─ Spinner animation
```

### BappCard
```
Basic         │ ┌─────────────┐
              │ │ Title       │ ◀─ #17191C bg
              │ │ Description │
              │ └─────────────┘

Activity      │ ┌─────────────┐
              │ │ [◯] Title   │ ◀─ With icon
              │ │ 2 hours ago │
              │ └─────────────┘

Goal          │ ┌─────────────┐
              │ │ Goal        │ ◀─ With progress
              │ │ [████░░░] 60%│
              │ └─────────────┘

Achievement   │ ┌─────────────┐
              │ │ ★ Unlocked  │ ◀─ With badge
              │ │ Level 10    │
              │ └─────────────┘
```

### BappInput
```
Text    ┌─────────────────┐    Default
        │ Email...        │
        └─────────────────┘

Focus   ┌─────────────────┐    Cyan border
        │ user@email.com  │ ◀─ #1ED6FF
        └─────────────────┘

Error   ┌─────────────────┐    Red border
        │ ✗ Invalid email │ ◀─ #F12B10
        └─────────────────┘

Disabled┌─────────────────┐    Grayed
        │ ⊘ Inactive...   │
        └─────────────────┘
```

---

## 🎯 Mapa de Colores por Componente

| Componente | Fondo | Texto | Border | Acento |
|-----------|-------|-------|--------|--------|
| BappButton Primary | #CD5B0A | #E4E4E7 | — | — |
| BappButton Secondary | #353A40 | #A1A1AA | — | — |
| BappInput | #121416 | #A1A1AA | #353A40 | #1ED6FF |
| BappCard | #17191C | #E4E4E7 | #353A40 | — |
| BappToggle On | #1ED6FF | — | — | — |
| BappToggle Off | #505962 | — | — | — |
| BappBadge Success | #52C76C | #121416 | — | — |
| BappBadge Danger | #F12B10 | #E4E4E7 | — | — |
| BappAvatar | #353A40 | — | — | — |
| BappModal | #121416 | #A1A1AA | #353A40 | — |
| BappHeader | #121416 | #E4E4E7 | #353A40 | — |
| BappProgressBar | #353A40 | — | — | #1ED6FF |
| BappBottomNav | #121416 | #A1A1AA | #353A40 | #1ED6FF |
| BappSettingsItem | — | #A1A1AA | #353A40 | — |

---

## ⚡ Código Rápido para SCSS Variables

```scss
// BAPP Color System - Copiar a src/theme/variables.scss

// Primary Branding (Orange)
--bapp-primary: #CD5B0A;
--bapp-primary-hover: #F06500;
--bapp-primary-light: #FFA05C;
--bapp-primary-medium: #EA8945;

// Secondary (Cyan/Purple)
--bapp-secondary: #1ED6FF;
--bapp-accent: #5F5FFF;

// Backgrounds (Dark)
--bapp-bg-primary: #121416;
--bapp-bg-secondary: #17191C;
--bapp-bg-tertiary: #1A1D23;

// Borders
--bapp-border-primary: #353A40;
--bapp-border-secondary: #32383E;
--bapp-border-tertiary: #505962;

// Text
--bapp-text-primary: #E4E4E7;
--bapp-text-secondary: #A1A1AA;
--bapp-text-disabled: #71717A;

// Semantic
--bapp-success: #52C76C;
--bapp-danger: #F12B10;
--bapp-warning: #D7A422;
--bapp-info: #1ED6FF;

// Spacing
--bapp-spacing-xs: 4px;
--bapp-spacing-sm: 8px;
--bapp-spacing-md: 12px;
--bapp-spacing-lg: 16px;
--bapp-spacing-xl: 20px;
--bapp-spacing-2xl: 24px;
--bapp-spacing-3xl: 32px;

// Border Radius
--bapp-radius-sm: 4px;
--bapp-radius-md: 8px;
--bapp-radius-lg: 12px;
--bapp-radius-xl: 16px;
--bapp-radius-full: 50%;

// Shadows
--bapp-shadow-sm: 0 2px 4px rgba(0,0,0,0.1);
--bapp-shadow-md: 0 4px 12px rgba(0,0,0,0.3);
--bapp-shadow-lg: 0 8px 24px rgba(0,0,0,0.4);
--bapp-shadow-xl: 0 12px 32px rgba(0,0,0,0.5);
```

---

## 📋 Template Angular para Componente MVP

### BappButton Básico
```typescript
// bapp-button.component.ts
@Component({
  selector: 'app-bapp-button',
  template: `
    <button 
      class="bapp-button" 
      [ngClass]="[
        'bapp-button--' + variant,
        'bapp-button--' + size,
        { 'bapp-button--disabled': disabled },
        { 'bapp-button--loading': loading }
      ]"
      [disabled]="disabled || loading"
      (click)="onClick.emit($event)"
    >
      <span *ngIf="!loading">{{ label }}</span>
      <span *ngIf="loading" class="bapp-button__spinner"></span>
    </button>
  `,
  styleUrls: ['./bapp-button.component.scss']
})
export class BappButtonComponent {
  @Input() label: string;
  @Input() variant: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' = 'primary';
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
  @Output() onClick = new EventEmitter<MouseEvent>();
}
```

---

## 🚀 Próximos Pasos Priorizados

### HITO 1: MVP (1 semana)
1. ✅ Completar análisis (DONE)
2. 📝 Crear archivo `UI_KIT_ANALYSIS_COMPLETE.json` (DONE)
3. 📝 Crear documento de referencia (DONE)
4. 🎨 Configurar variables SCSS
5. 🔧 Implementar BappButton
6. 🔧 Implementar BappInput
7. 📱 Integrar en Login page

### HITO 2: V1.0 (2-3 semanas)
1. 🔧 Implementar BappCard, BappBadge, BappToggle
2. 🔧 Implementar BappAvatar, BappModal, BappHeader
3. 📱 Integrar en Profile, Settings, Goals
4. 🧪 Testing básico

### HITO 3: V2.0 (3-4 semanas)
1. 🔧 Implementar componentes especializados
2. 🎬 Agregar animaciones
3. 📱 Integrar en Workout, Dashboard
4. 🧪 Testing completo + Accesibilidad

---

**Documento Reference:** `UI_KIT_ANALYSIS_SUMMARY.md`  
**Archivo Completo:** `UI_KIT_ANALYSIS_COMPLETE.json`  
**Creado:** 15 Diciembre 2026
