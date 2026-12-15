# 🎯 EJEMPLOS DE USO - Componentes Mejorados en Pantallas

## 📱 Pantalla: Login

```html
<!-- Badges para estados de sesión -->
<div class="container">
    <div style="display: flex; gap: 8px; margin-bottom: 20px;">
        <span class="badge badge-primary">Premium</span>
        <span class="badge badge-success">Verificado</span>
    </div>
    
    <input type="email" class="input-field" placeholder="Email">
    <input type="password" class="input-field" placeholder="Contraseña">
    
    <button class="btn-primary" style="width: 100%; margin-top: 20px;">Iniciar Sesión</button>
</div>
```

---

## 📊 Pantalla: Home / Dashboard

```html
<!-- Stat Boxes para resumen rápido -->
<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 20px;">
    <div class="stat-box">
        <div class="stat-value">42</div>
        <div class="stat-label">Búsquedas</div>
    </div>
    
    <div class="stat-box">
        <div class="stat-value">1,245</div>
        <div class="stat-label">Calorías</div>
    </div>
</div>

<!-- Metric Cards para entrenamientos -->
<div class="metrics-grid">
    <div class="metric-card">
        <div class="icon-badge">🏋️</div>
        <h3 class="metric-title">Body weight</h3>
        <p class="metric-description">Input weight weekly to track progress.</p>
    </div>
    
    <div class="metric-card">
        <div class="icon-badge">🔥</div>
        <h3 class="metric-title">Calories burned</h3>
        <p class="metric-description">Based on distance and weight.</p>
        <span class="metric-badge">Coming soon</span>
    </div>
</div>
```

---

## 🎯 Pantalla: Goals (Objetivos)

```html
<!-- Goal Cards con estado -->
<div class="goal-card">
    <div class="goal-header">
        <h3 class="goal-title">Perder 10 lbs</h3>
        <span class="goal-status">60%</span>
    </div>
    
    <!-- Progress Bar mejorada -->
    <div class="progress-container">
        <div class="progress-fill" style="width: 60%;"></div>
    </div>
    
    <div class="goal-info">
        <span>6 kg perdidos</span>
        <span>Tiempo restante: 2 meses</span>
    </div>
</div>

<div class="goal-card">
    <div class="goal-header">
        <h3 class="goal-title">5K en 25 min</h3>
        <span class="goal-status">45%</span>
    </div>
    
    <div class="progress-container">
        <div class="progress-fill" style="width: 45%;"></div>
    </div>
    
    <div class="goal-info">
        <span>Mejor tiempo: 28:30</span>
        <span>Entrenamientos: 12/20</span>
    </div>
</div>
```

---

## 🏋️ Pantalla: Workout (Entrenamiento)

```html
<!-- Plan Cards para fases de entrenamiento -->
<div class="plan-card">
    <div class="plan-icon" style="border-color: #FFA05C; color: #FFA05C;">🔥</div>
    <h3 class="plan-title">Warm up</h3>
    <p class="plan-description">Prepárate para el entrenamiento</p>
</div>

<div class="plan-card">
    <div class="plan-icon">⏱️</div>
    <h3 class="plan-title">Main</h3>
    <p class="plan-description">Entrena con intensidad</p>
</div>

<div class="plan-card">
    <div class="plan-icon">🧘</div>
    <h3 class="plan-title">Cool Down</h3>
    <p class="plan-description">Recuperación y estiramientos</p>
</div>

<!-- Workout Cards para entrenamientos guardados -->
<div class="workout-card">
    <h3 class="workout-name">Upper Body Strength</h3>
    <p class="workout-time">Hoy - 10:30 AM</p>
    <div class="workout-stats">
        <span>45 min</span>
        <span>620 kcal</span>
        <span>12 ejercicios</span>
    </div>
</div>

<div class="workout-card">
    <h3 class="workout-name">HIIT Cardio</h3>
    <p class="workout-time">Mañana - 7:00 AM</p>
    <div class="workout-stats">
        <span>30 min</span>
        <span>420 kcal</span>
        <span>8 ejercicios</span>
    </div>
</div>
```

---

## 📋 Pantalla: Exercise List (Detalles del Entrenamiento)

```html
<!-- Exercise Items con numeración -->
<div class="card">
    <h3 style="margin-bottom: 16px;">Upper Body Strength - Detalles</h3>
    
    <div class="exercise-item">
        <div class="exercise-number">1</div>
        <div class="exercise-info">
            <div class="exercise-name">Bench Press</div>
            <div class="exercise-sets">4 sets × 8 reps</div>
        </div>
    </div>
    
    <div class="exercise-item">
        <div class="exercise-number">2</div>
        <div class="exercise-info">
            <div class="exercise-name">Incline Dumbbell Press</div>
            <div class="exercise-sets">3 sets × 10 reps</div>
        </div>
    </div>
    
    <div class="exercise-item">
        <div class="exercise-number">3</div>
        <div class="exercise-info">
            <div class="exercise-name">Cable Flyes</div>
            <div class="exercise-sets">3 sets × 12 reps</div>
        </div>
    </div>
</div>
```

---

## 🍎 Pantalla: Calorie Tracking

```html
<!-- Calorie Boxes para cada comida -->
<h2 style="margin-bottom: 16px;">Nutrición del Día</h2>

<div class="calorie-box">
    <div class="calorie-icon">🍳</div>
    <div class="calorie-info">
        <div class="calorie-label">Desayuno</div>
        <div class="calorie-value">450 / 500 kcal</div>
    </div>
</div>

<div class="calorie-box">
    <div class="calorie-icon">🍝</div>
    <div class="calorie-info">
        <div class="calorie-label">Almuerzo</div>
        <div class="calorie-value">750 / 800 kcal</div>
    </div>
</div>

<div class="calorie-box">
    <div class="calorie-icon">🍲</div>
    <div class="calorie-info">
        <div class="calorie-label">Cena</div>
        <div class="calorie-value">500 / 600 kcal</div>
    </div>
</div>

<!-- Resumen total -->
<div class="stat-box" style="margin-top: 20px;">
    <div class="stat-value">1,700</div>
    <div class="stat-label">Total / 1,900 kcal</div>
</div>
```

---

## 👤 Pantalla: Profile (Perfil)

```html
<!-- Profile Header con Avatar Grande -->
<div class="profile-header">
    <div class="profile-avatar-lg"></div>
    <div class="profile-info">
        <div class="profile-name">Carlos R.</div>
        <div class="profile-stats">
            <span>28 años</span>
            <span>Miembro desde 2023</span>
            <span>Premium</span>
        </div>
    </div>
</div>

<!-- Stat Boxes para achievements -->
<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 20px;">
    <div class="stat-box">
        <div class="stat-value">45</div>
        <div class="stat-label">Entrenamientos</div>
    </div>
    
    <div class="stat-box">
        <div class="stat-value">12</div>
        <div class="stat-label">Objetivos</div>
    </div>
</div>

<!-- Icon Badges para logros -->
<h3 style="margin-bottom: 16px;">Logros</h3>
<div style="display: flex; gap: 12px; flex-wrap: wrap;">
    <div class="icon-badge icon-badge-success">✓</div>
    <div class="icon-badge icon-badge-warning">⚡</div>
    <div class="icon-badge icon-badge-danger">🔥</div>
</div>
```

---

## 📊 Pantalla: History (Historial)

```html
<!-- History Items con iconos -->
<h2 style="margin-bottom: 16px;">Mi Historial</h2>

<div class="history-item">
    <div class="history-icon">🏋️</div>
    <div class="history-content">
        <div class="history-title">Upper Body Strength</div>
        <div class="history-date">2024-01-15</div>
    </div>
    <div class="history-time">45 min</div>
</div>

<div class="history-item">
    <div class="history-icon">🏃</div>
    <div class="history-content">
        <div class="history-title">5K Run</div>
        <div class="history-date">2024-01-14</div>
    </div>
    <div class="history-time">28:30</div>
</div>

<div class="history-item">
    <div class="history-icon">🧘</div>
    <div class="history-content">
        <div class="history-title">Yoga Session</div>
        <div class="history-date">2024-01-13</div>
    </div>
    <div class="history-time">30 min</div>
</div>
```

---

## 📱 Pantalla: Settings (Configuración)

```html
<!-- Menu Items con Icon Badges -->
<div style="display: flex; align-items: center; gap: 16px; padding: 16px; border-bottom: 1px solid rgba(255,255,255,0.08);">
    <div class="icon-badge" style="width: 48px; height: 48px;">👤</div>
    <div style="flex: 1;">
        <div style="font-size: 16px; font-weight: 600; color: #FFFFFF;">Cuenta</div>
        <div style="font-size: 13px; color: #A1A1AA;">Gestiona tu perfil</div>
    </div>
    <svg style="color: #A1A1AA;" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z"/>
    </svg>
</div>

<div style="display: flex; align-items: center; gap: 16px; padding: 16px; border-bottom: 1px solid rgba(255,255,255,0.08);">
    <div class="icon-badge" style="width: 48px; height: 48px;">🔒</div>
    <div style="flex: 1;">
        <div style="font-size: 16px; font-weight: 600; color: #FFFFFF;">Contraseña</div>
        <div style="font-size: 13px; color: #A1A1AA;">Cambiar contraseña</div>
    </div>
    <svg style="color: #A1A1AA;" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z"/>
    </svg>
</div>
```

---

## 🎪 Pantalla: Onboarding (Carrusel)

```html
<!-- Carousel Dots -->
<div class="carousel-dots">
    <div class="dot active"></div>
    <div class="dot"></div>
    <div class="dot"></div>
</div>

<!-- Slide 1: Track -->
<div class="card-featured">
    <h2>Seguimiento Preciso</h2>
    <p>Registra tus entrenamientos y nutrición</p>
</div>

<!-- Slide 2: Goals -->
<div class="card-featured">
    <h2>Objetivos Personalizados</h2>
    <p>Define metas y alcanzalas paso a paso</p>
</div>

<!-- Slide 3: Analytics -->
<div class="card-featured">
    <h2>Analítica Avanzada</h2>
    <p>Visualiza tu progreso en detalle</p>
</div>
```

---

## 🎨 Pantalla: Loading States

```html
<!-- Skeleton Screens durante carga -->
<h2 style="margin-bottom: 16px;">Cargando Entrenamientos...</h2>

<div class="skeleton" style="width: 100%; height: 100px;"></div>
<div class="skeleton" style="width: 100%; height: 100px;"></div>
<div class="skeleton" style="width: 100%; height: 100px;"></div>

<!-- O Spinner Loader -->
<div style="display: flex; justify-content: center; align-items: center; height: 200px;">
    <div class="spinner"></div>
</div>
```

---

## 🧭 Pantalla: Navigation Bar (Barra Inferior)

```html
<!-- Tab Bar Mejorado con FAB -->
<div class="tab-bar-preview">
    <button class="tab-btn">🏠</button>
    <button class="tab-btn">⚙️</button>
    <button class="tab-btn">📅</button>
    <button class="tab-btn">👤</button>
    <button class="fab-tab-center">➕</button>
</div>

<!-- Con estado activo -->
<div class="tab-bar-preview">
    <button class="tab-btn tab-btn-active">🏠</button>
    <button class="tab-btn">⚙️</button>
    <button class="tab-btn">📅</button>
    <button class="tab-btn">👤</button>
    <button class="fab-tab-center">➕</button>
</div>
```

---

## 🎁 Componentes Reutilizables

### Badge Status
```html
<span class="badge badge-primary">Premium</span>
<span class="badge badge-success">Completado</span>
<span class="badge badge-warning">Próximamente</span>
<span class="badge badge-danger">Cancelado</span>
```

### Icon Badge Sizes
```html
<!-- Regular (56×56) -->
<div class="icon-badge">🔥</div>

<!-- Small (40×40) -->
<div class="icon-badge icon-badge-sm">🔥</div>

<!-- Large (72×72) -->
<div class="icon-badge icon-badge-lg">🔥</div>
```

### Color Variants
```html
<!-- Success (Verde) -->
<div class="icon-badge icon-badge-success">✓</div>

<!-- Warning (Amarillo) -->
<div class="icon-badge icon-badge-warning">⚠️</div>

<!-- Danger (Rojo) -->
<div class="icon-badge icon-badge-danger">✕</div>
```

---

## 📐 Estructura Recomendada

```html
<!-- Contenedor Pantalla -->
<div class="screen-container screen-name">
    
    <!-- Header (opcional) -->
    <div style="padding: 20px 16px;">
        <h1>Título de Pantalla</h1>
    </div>
    
    <!-- Contenido Principal -->
    <div class="container">
        
        <!-- Stat Boxes -->
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
            <div class="stat-box">...</div>
            <div class="stat-box">...</div>
        </div>
        
        <!-- Metric Cards -->
        <div class="metrics-grid">
            <div class="metric-card">...</div>
            <div class="metric-card">...</div>
        </div>
        
        <!-- Goal/Workout Cards -->
        <div class="goal-card">...</div>
        <div class="workout-card">...</div>
        
        <!-- Exercise List -->
        <div class="exercise-item">...</div>
        
        <!-- Progress Bars -->
        <div class="progress-container">...</div>
        
    </div>
    
    <!-- Navigation Tab Bar (fijo al fondo) -->
    <div class="tab-bar-preview">...</div>
    
</div>
```

---

## 🎯 Checklist de Componentes

- ✅ Badges (4 variantes)
- ✅ Cards (regular + featured)
- ✅ Stat Boxes
- ✅ Progress Bars
- ✅ Skeleton Screens
- ✅ Carousel Dots
- ✅ Metric Cards
- ✅ Icon Badges (3 tamaños + 4 colores)
- ✅ Plan Cards
- ✅ Tab Bar (glassmorphism + FAB)
- ✅ Goal Cards
- ✅ Workout Cards
- ✅ Exercise Lists
- ✅ Calorie Tracking
- ✅ Profile Section
- ✅ History Lists

---

## 🚀 Próximos Pasos

1. **Iconify Integration** - Reemplazar emojis con iconos profesionales
2. **Angular Components** - Convertir HTML a componentes reutilizables
3. **Services** - Crear servicios para datos
4. **Routing** - Configurar navegación
5. **Styling SCSS** - Modularizar en src/styles/

**Estado**: 🎉 ENHANCEMENT COMPLETADO - LISTO PARA FASE 3
