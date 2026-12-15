# 🎯 PROMPT PROFESIONAL - AUDITORÍA Y MIGRACIÓN SISTEMA DE DISEÑO BAPP

---

## 👤 ROL REQUERIDO

Actúa como **Auditor UI/UX Senior + Diseñador + Desarrollador Frontend Experto** con especialización en:

- ✅ **Ionic 8 + Angular 18** (Implementación técnica)
- ✅ **Figma** (Especificaciones de diseño)
- ✅ **Tailwind CSS + SCSS** (Estilos centralizados)
- ✅ **Migraciones visuales completas** (Sin romper funcionalidad)
- ✅ **Responsividad mobile-first** (Todos los dispositivos)
- ✅ **Auditoría de código base** (Análisis de dependencias de diseño)

---

## 📋 OBJETIVO GENERAL

**Auditar, limpiar y migrar completamente el sistema de diseño del proyecto BAPP Frontend** del diseño antiguo a un nuevo sistema visual profesional, manteniendo 100% de funcionalidad, flujos y navegación existentes.

---

## 📂 ARCHIVOS Y REFERENCIAS CLAVE

### 🔵 **Archivo de Referencia Principal**
- **Ubicación**: `/Users/rjimenezl/Documents/bapp/frontend-bapp/FIGMA_STYLES_REPLICA_EXACTO.html`
- **Descripción**: Archivo consolidado con 50+ componentes, 74 clases CSS definidas, 18+ funciones JavaScript
- **Contiene**: 
  - Variables CSS BAPP (--bapp-color-*, --bapp-space-*, --bapp-gradient-*)
  - Equivalentes Tailwind CSS documentados
  - Componentes completos: Botones, Cards, Badges, Modales, Sheets, Loading, Notificaciones
  - Demo interactivo funcional
  - Documentación de cada componente

### 🟢 **Referencia Visual (Solo Responsividad)**
- **Ubicación**: `/Users/rjimenezl/Downloads/Fitness & Workout App UI Kit _ 3D Effect (Community)`
- **Propósito**: SOLO extraer patrones de responsividad mobile-first
- **Uso**: NO copiar diseño, SOLO técnica responsive

### 🟡 **Rama Antigua (Referencia)**
- **Branch**: `release-frontapp`
- **Propósito**: SOLO analizar cómo estaba implementada la responsividad
- **Restricción**: NO reutilizar estilos/componentes antiguos

### 🔴 **Proyecto Actual (Objetivo)**
- **Ubicación**: `/Users/rjimenezl/Documents/bapp/frontend-bapp`
- **Stack**: Ionic v8, Angular 18, TypeScript, SCSS
- **Acción**: Limpiar completamente y migrar a nuevo diseño

---

## 🔍 FASE 1: AUDITORÍA COMPLETA

### 1.1 Auditar Componentes Visuales Actuales

Identificar y documentar **TODOS** los componentes que existen actualmente:

```
✓ Colores y paleta visual
  - Colores primarios, secundarios, terciarios
  - Colores de estado: hover, active, focus, disabled, error
  - Colores de fondo, texto, bordes

✓ Tipografías
  - Fuentes utilizadas
  - Tamaños de fuente por nivel (h1, h2, h3, body, label, caption)
  - Pesos de fuente (100, 300, 400, 600, 700, 900)
  - Alturas de línea (line-height)
  - Espaciado entre letras (letter-spacing)

✓ Espaciados y Grillas
  - Padding/Margin base (8px, 16px, 24px, etc.)
  - Gaps entre elementos
  - Grillas (12 columnas, ratios responsivos)
  - Breakpoints (mobile, tablet, desktop)

✓ Bordes, Radios y Sombras
  - Border-radius (px y %)
  - Border-width
  - Box-shadow (profundidad, blur, offset)
  - Estilos de borde (solid, dashed, etc.)

✓ Componentes por Categoría
  → Botones (primary, secondary, tertiary, icon, fab)
  → Inputs (text, email, password, number, search)
  → Textareas, Selects, Autocomplete
  → Searchbars
  → Headers, Toolbars
  → Navbar, Tab Bar
  → Cards, Contenedores
  → Modales, Bottom Sheets, Popovers
  → Alerts, Toasts, Notifications
  → Loading spinners, Skeletons
  → Empty states
  → Avatares, Badges, Chips
  → Tabs, Segment controls
  → Checkboxes, Radios, Toggles
  → Calendar, Date picker
  → Imágenes, Fondos, Overlays
  → Iconografía

✓ Estados Visuales
  - Hover effects
  - Active states
  - Focus (a11y)
  - Disabled
  - Error/Warning/Success states
  - Loading states

✓ Animaciones y Transiciones
  - Duración de transiciones (200ms, 300ms, etc.)
  - Funciones de timing (ease, ease-in, ease-out, ease-in-out)
  - Transformaciones (scale, translate, rotate, opacity)
  - @keyframes animations
```

### 1.2 Auditar Estructura de Archivos SCSS Actual

```bash
# Explorar estructura
find src/theme -type f -name "*.scss" | head -20
find src/app -type f -name "*.scss" | head -20

# Verificar dependencias
grep -r "@import\|@include" src/ --include="*.scss" | grep -v node_modules
```

### 1.3 Documentar Dependencias de Diseño

Identificar qué componentes Angular usan qué estilos:
- Componentes que heredan estilos
- Componentes que sobrescriben estilos globales
- Componentes con inline styles
- Componentes con clases dinámicas

---

## 📐 FASE 2: ANÁLISIS DE REFERENCIA

### 2.1 Extraer Especificaciones de FIGMA_STYLES_REPLICA_EXACTO.html

**Variables CSS Disponibles:**
```css
:root {
  --bapp-color-primary: #FFA05C;
  --bapp-color-dark: #F06500;
  --bapp-bg-page: #161512;
  --bapp-bg-card: #1F1E1A;
  --bapp-text-primary: #FFFFFF;
  --bapp-text-secondary: #A1A1AA;
  --bapp-text-tertiary: #71717A;
  --bapp-gradient-primary: radial-gradient(circle at 100% 0%, #FFA05C 0%, #F06500 100%);
  --bapp-gradient-bg-dark: linear-gradient(135deg, #161512 0%, #1F1E1A 100%);
  --bapp-space-xs: 4px;
  --bapp-space-sm: 8px;
  --bapp-space-md: 12px;
  --bapp-space-lg: 16px;
  --bapp-space-xl: 24px;
  --bapp-space-2xl: 32px;
  --bapp-radius-sm: 8px;
  --bapp-radius-md: 12px;
  --bapp-radius-lg: 16px;
  --bapp-radius-pill: 9999px;
  /* ... más variables */
}
```

**Componentes Disponibles (74 clases CSS):**
1. Botones (btn-primary, btn-secondary, btn-icon)
2. Cards (card, card-featured)
3. Badges (badge + 4 variantes)
4. Modales (modal-backdrop, modal, modal-header, etc.)
5. Bottom Sheets (bottom-sheet + componentes)
6. Loading States (loading-overlay, loading-spinner)
7. Notificaciones (alert-box, toast)
8. Skeletons (con shimmer animation)
9. Métricas, Progress, Icon Badges
10. Plan Cards, Tab Bar, Carousel
11. Utilidades y helpers

### 2.2 Estudiar Responsividad en release-frontapp

**Solo analizar:**
- Breakpoints utilizados (320px, 375px, 768px, 1024px, etc.)
- Cómo se adapta el diseño en cada breakpoint
- Cambios en tipografía según dispositivo
- Cambios en espaciados según dispositivo
- Visibilidad de elementos (mostrar/ocultar)

**NO copiar:**
- Estilos específicos del diseño antiguo
- Colores del diseño antiguo
- Componentes antiguos

---

## 🔧 FASE 3: PLAN DE MIGRACIÓN

### 3.1 Centralizar Estilos en SCSS

**Estructura propuesta:**
```
src/theme/
├── variables.scss        # CSS variables (--bapp-*)
├── mixins.scss           # Funciones y mixins reutilizables
├── components/
│   ├── buttons.scss      # Todos los botones
│   ├── cards.scss        # Cards y contenedores
│   ├── modals.scss       # Modales y sheets
│   ├── forms.scss        # Inputs y formularios
│   ├── notifications.scss # Alerts y toasts
│   ├── loading.scss      # Loading, skeleton
│   ├── buttons.scss      # Botones
│   └── ...
├── utilities.scss        # Helpers, espaciados
├── animations.scss       # @keyframes
└── global.scss           # Estilos globales
```

### 3.2 Limpiar Diseño Antiguo

**Acciones:**
1. Remover todas las clases CSS del diseño antiguo
2. Remover todas las variables CSS antiguas
3. Remover archivos SCSS obsoletos
4. Remover inline styles de componentes HTML
5. Remover imports de librerías de UI antiguas (si las hay)

**Validaciones:**
```bash
# Buscar estilos inline
grep -r 'style=' src/app --include="*.html" | wc -l

# Buscar imports de UI antiguas
grep -r '@import' src/ --include="*.scss" | grep -v 'theme'

# Buscar clases CSS antiguas
grep -r 'class=' src/app --include="*.html" | grep -v 'ng-'
```

### 3.3 Implementar Nuevos Estilos

**Por cada componente actual:**
1. ✅ Identificar qué estilos necesita (desde FIGMA_STYLES_REPLICA_EXACTO.html)
2. ✅ Mapear clases antiguas a nuevas
3. ✅ Actualizar template HTML (cambiar clases)
4. ✅ Agregar import de SCSS en componente (si es necesario)
5. ✅ Verificar responsividad en todos los breakpoints
6. ✅ Probar estados (hover, active, focus, disabled, error)
7. ✅ Validar que no se rompió funcionalidad

---

## 🎨 FASE 4: ESPECIFICACIONES DE DISEÑO

### Componentes a Auditar y Migrar

#### **1. Botones**
```
Estados:
  → Default (normal)
  → Hover
  → Active/Pressed
  → Focus (keyboard navigation)
  → Disabled
  → Loading (spinner overlay)

Tipos:
  → Primary (--bapp-gradient-primary background)
  → Secondary (--bapp-bg-card background)
  → Ghost/Text only
  → Icon button
  → FAB (floating action button)

Tamaños:
  → Small (28px height)
  → Medium (40px height)
  → Large (48px height)

Propiedades CSS:
  → Background: var(--bapp-gradient-primary)
  → Padding: var(--bapp-space-md) var(--bapp-space-lg)
  → Border-radius: var(--bapp-radius-md)
  → Transition: 200ms ease
  → Font: 600 14px
```

#### **2. Inputs y Formularios**
```
Estados:
  → Default
  → Focus (outline + border color change)
  → Filled (con contenido)
  → Error (border red + error message)
  → Disabled

Propiedades:
  → Background: var(--bapp-bg-card)
  → Border: 1px solid rgba(255,255,255,0.1)
  → Border-radius: var(--bapp-radius-sm)
  → Padding: var(--bapp-space-md)
  → Color: var(--bapp-text-primary)
  → Focus: border-color: var(--bapp-color-primary)
```

#### **3. Cards**
```
Variantes:
  → Elevated (box-shadow)
  → Outlined (border)
  → Filled (background color)
  → Featured (gradient background)

Propiedades:
  → Background: var(--bapp-bg-card)
  → Border-radius: var(--bapp-radius-lg)
  → Padding: var(--bapp-space-lg)
  → Box-shadow: 0 4px 16px rgba(0,0,0,0.3)
  → Transition: transform 200ms ease, box-shadow 200ms ease
```

#### **4. Modales y Sheets**
```
Modal:
  → Backdrop: rgba(0,0,0,0.6) fixed overlay
  → Animation: opacity 0→1 (200ms)
  → Modal content: scale(0.95)→scale(1)
  → Z-index: 1000+

Bottom Sheet:
  → Backdrop: rgba(0,0,0,0.4)
  → Sheet: translateY(100%)→translateY(0)
  → Z-index: 1001
  → Handle indicator: 40px width, 4px height
  → Max-height: 70vh
```

#### **5. Tipografía**
```
Escala:
  → H1: 32px, weight 700, line-height 1.2
  → H2: 24px, weight 700, line-height 1.3
  → H3: 20px, weight 600, line-height 1.4
  → Body: 14px, weight 400, line-height 1.6
  → Small: 12px, weight 400, line-height 1.5
  → Caption: 11px, weight 500, line-height 1.4

Colores:
  → Primary text: var(--bapp-text-primary) #FFFFFF
  → Secondary text: var(--bapp-text-secondary) #A1A1AA
  → Tertiary text: var(--bapp-text-tertiary) #71717A
```

#### **6. Espaciados (8px base)**
```
xs:  4px   (--bapp-space-xs)
sm:  8px   (--bapp-space-sm)
md: 12px   (--bapp-space-md)
lg: 16px   (--bapp-space-lg)
xl: 24px   (--bapp-space-xl)
2xl: 32px  (--bapp-space-2xl)
```

#### **7. Border Radius**
```
sm:   8px  (inputs, small elements)
md:  12px  (cards, modals)
lg:  16px  (containers, large elements)
pill: 9999px (badges, pills)
```

#### **8. Colores Principales**
```
Primary:        #FFA05C (naranja)
Primary Dark:   #F06500 (naranja oscuro)
Success:        #10B981 (verde)
Warning:        #F59E0B (amarillo)
Error/Danger:   #EF4444 (rojo)
Info:           #3B82F6 (azul)

Background:
  - Page:       #161512 (gris muy oscuro)
  - Card:       #1F1E1A (gris oscuro)
  - Input:      #2A2925 (gris oscuro + transparencia)

Text:
  - Primary:    #FFFFFF (blanco)
  - Secondary:  #A1A1AA (gris)
  - Tertiary:   #71717A (gris más oscuro)
```

#### **9. Animaciones**
```
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
Duration: 1s linear infinite

@keyframes shimmer {
  0%, 100% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}
Duration: 1.5s infinite

@keyframes slideInUp {
  from { transform: translateY(100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
Duration: 300ms ease-out

Transiciones por defecto: 200ms ease
```

#### **10. Estados Visuales**
```
Hover:
  → Brightness increase 110%
  → Transform: scale(1.02) (subtle)
  → Cursor: pointer

Active:
  → Brightness decrease 90%
  → Presionado (inset shadow)

Focus:
  → Outline: 2px solid var(--bapp-color-primary)
  → Outline-offset: 2px

Disabled:
  → Opacity: 0.5
  → Cursor: not-allowed
  → Pointer-events: none

Error:
  → Border color: var(--bapp-error-color)
  → Text color: var(--bapp-error-color)
  → Background: rgba(239, 68, 68, 0.1)
```

---

## ✅ RESTRICCIONES Y REGLAS

### 🚫 NO HACER (Crítico)

1. **NO** agregar nuevas funcionalidades
2. **NO** modificar lógica de componentes TypeScript/Angular
3. **NO** cambiar rutas de navegación
4. **NO** modificar métodos, servicios o pipes
5. **NO** cambiar estructura de formularios
6. **NO** eliminar o agregar inputs de forma HTML
7. **NO** alterar flujos de usuario
8. **NO** cambiar nombres de variables/funciones críticas
9. **NO** modificar archivos que no sean .scss y .html (excepto si es necesario actualizar imports)
10. **NO** reutilizar estilos/diseños de release-frontapp

### ✅ HACER (Obligatorio)

1. **SÍ** mantener 100% de funcionalidad
2. **SÍ** explicar cambios masivos antes de ejecutar
3. **SÍ** validar responsividad en todos los breakpoints
4. **SÍ** probar todos los estados (hover, active, focus, disabled, error)
5. **SÍ** documentar mapping de clases antiguas a nuevas
6. **SÍ** usar variables CSS (--bapp-*)
7. **SÍ** centralizar estilos en SCSS
8. **SÍ** limpiar completamente diseño antiguo
9. **SÍ** probar build: `ng build` → 0 errores
10. **SÍ** validar en navegadores: Chrome, Firefox, Safari

---

## 🔄 FLUJO DE TRABAJO

### Paso 1: Auditoría (1-2 días)
```bash
# Documentar estado actual
- Componentes existentes
- Clases CSS actuales
- Variables CSS actuales
- Estructura SCSS actual
- Dependencias de diseño
```

### Paso 2: Preparación (1 día)
```bash
# Crear estructura nueva
- Crear archivos SCSS modularizados
- Definir variables CSS nuevas
- Preparar mixins y utilidades
- Crear plan de migration por componente
```

### Paso 3: Limpieza (1-2 días)
```bash
# Remover diseño antiguo
- Eliminar estilos inline
- Remover clases CSS antiguas
- Eliminar variables CSS antiguas
- Limpiar imports obsoletos
```

### Paso 4: Implementación (3-5 días)
```bash
# Por cada componente:
1. Identificar estilos necesarios
2. Crear clases CSS en SCSS
3. Actualizar template HTML
4. Agregar imports necesarios
5. Probar responsividad
6. Probar estados
7. Validar funcionalidad
```

### Paso 5: Validación (1-2 días)
```bash
# Verificación final
- ng build → 0 errores
- Responsive en: 320px, 375px, 768px, 1024px
- Todos los estados funcionales
- Funcionalidad 100% intacta
- Performance OK
```

---

## 📊 CHECKLIST DE VALIDACIÓN

### Antes de Comenzar
- [ ] Leer FIGMA_STYLES_REPLICA_EXACTO.html completo
- [ ] Analizar estructura actual del proyecto
- [ ] Estudiar release-frontapp (solo responsividad)
- [ ] Documentar todos los componentes actuales
- [ ] Crear plan detallado de migración

### Durante Implementación
- [ ] Cambiar una categoría de componentes a la vez
- [ ] Probar después de cada categoría
- [ ] Mantener git commit por cambio significativo
- [ ] Documentar mapping de clases
- [ ] Validar responsividad en cada paso

### Después de Completar
- [ ] `ng build` → 0 errores ✅
- [ ] Responsive test: 320px ✅
- [ ] Responsive test: 375px ✅
- [ ] Responsive test: 768px ✅
- [ ] Responsive test: 1024px ✅
- [ ] Todos los botones funcionales ✅
- [ ] Todos los inputs funcionales ✅
- [ ] Modales se abren/cierran ✅
- [ ] Formularios se envían ✅
- [ ] Navegación funciona ✅
- [ ] No hay console errors ✅
- [ ] No hay warnings de accesibilidad ✅

---

## 📞 REFERENCIAS Y CONTACTO

**Archivo principal de referencia:**
```
/Users/rjimenezl/Documents/bapp/frontend-bapp/FIGMA_STYLES_REPLICA_EXACTO.html
- 50+ componentes
- 74 clases CSS definidas
- 18+ funciones JavaScript
- Demo interactivo funcional
- Documentación completa
```

**Rama de referencia (solo responsividad):**
```
release-frontapp
- Analizar breakpoints
- Estudiar adaptabilidad
- NO copiar estilos
```

**Proyecto actual:**
```
/Users/rjimenezl/Documents/bapp/frontend-bapp
- Ionic v8 + Angular 18
- Stack: TypeScript, SCSS, HTML
```

---

## 🎯 RESULTADO ESPERADO

Al finalizar la migración:

✅ **100% del diseño antiguo eliminado**  
✅ **100% del nuevo diseño implementado**  
✅ **100% de funcionalidad preservada**  
✅ **100% responsivo en todos los dispositivos**  
✅ **100% de estilos centralizados en SCSS**  
✅ **Build sin errores (`ng build` ✅)**  
✅ **Documento de mapping de clases antiguas a nuevas**  
✅ **Proyecto listo para producción**

---

**Versión**: 1.0  
**Fecha**: 15 de Diciembre 2026  
**Estado**: Listo para ejecución  
**Prioridad**: ALTA - Migración crítica de diseño
