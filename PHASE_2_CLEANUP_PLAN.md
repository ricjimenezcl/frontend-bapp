# PLAN EJECUCIÓN FASE 2 — Reemplazo Total Design Sistema

## Objetivo
Eliminar completamente residuos del diseño antiguo reemplazando:
1. Hardcoded colors (#000, #fff, etc.)
2. Gradientes antiguos en 10+ archivos
3. Templates HTML para usar nuevas clases `.bapp-*`
4. Colores rgba(253,215,53) → rgba(255,160,92)

---

## FASE 2A: Reemplazar Hardcoded Colors (Críticos)

### PRIORIDAD 1 - MÁXIMA (3 archivos, ~45 cambios)

**1. provider-info.page.scss** (28+ colores)
```scss
// Buscar y reemplazar:
color: #fff           → color: var(--bapp-text-primary);
background: #fff      → background: var(--bapp-bg-card);
color: #000           → color: var(--bapp-text-primary);
background: #000      → background: var(--bapp-bg-page);
```

**2. chat.page.scss** (5-8 colores)
```scss
color: #000;          → color: var(--bapp-text-primary);
```

**3. service-map.page.scss** (12+ colores + gradientes)
```scss
// Cambiar gradiente amarillo viejo
linear-gradient(135deg, rgba(253,215,53,0.2)...) 
  → var(--bapp-gradient-primary-radial);

// Cambiar colores
--background-checked: linear-gradient(135deg, #FDE68A...) 
  → --background-checked: var(--bapp-gradient-primary);
```

### PRIORIDAD 2 - ALTO (25+ archivos, ~84 cambios)

**Archivos por procesar:**
1. client-chats.page.scss (8 colores)
2. client-chats-chatbee.scss (5+ colores)
3. bookings.page.scss (1 color)
4. client-inbox.page.scss (4 colores)
5. client-home.page.scss (2 colores)
6. edit-profile.page.scss (3 colores)
7. tabs.page.scss (4 colores)
8. document-verification.page.scss (6 colores)
9. email-verification.page.scss (2 colores)
10. terms-acceptance.page.scss (2 colores)
11. register-provider.page.scss (2 colores)
12. reset-password.page.scss (2 colores)
13. change-avatar.page.scss (4 colores)
14. change-password.page.scss (4 colores)
15. provider-account-info.page.scss (2 colores)
16. provider-add-service.page.scss (4 colores)
17. provider-modal-service.page.scss (8+ colores)
18. complete-profile-modal.component.scss (8 colores)
19. review-modal.component.scss (2 colores)
20. selfie-capture.component.scss (3 colores)
21. document-upload.component.scss (4 colores)
22. access-auth-modal.component.scss (3 colores)
23. bappie-chatbot.component.scss (8 colores)
24. chat.component.scss (6 colores)
25. notifications.page.scss (4 colores)

---

## FASE 2B: Actualizar Templates HTML (1-2 horas)

### Templates a Actualizar

**1. client-profile.page.html**
```html
<!-- Cambios: 12+ líneas -->
<button class="btn-premium">              → <button class="bapp-btn-primary">
<button class="btn-premium btn-premium--secondary"> → <button class="bapp-btn-secondary">
<article class="stat-card">               → <article class="bapp-stat-card">
<button class="menu-item">                → <button class="bapp-menu-item">
<ion-icon class="menu-item-icon">         → <ion-icon class="bapp-menu-icon">
<span class="menu-item-label">            → <span class="bapp-menu-label">
<button class="btn-logout">               → <button class="bapp-btn-logout">
```

**2. provider-profile.page.html**
```html
<!-- Cambios: Idénticos a client-profile (~12 líneas) -->
```

**3. client-inbox.page.html**
```html
<article class="stat-card">               → <article class="bapp-stat-card">
<article class="stat-card highlight">     → <article class="bapp-stat-card highlight">
```

**4. service-search.page.html**
```html
<!-- Buscar .card-main, .card-footer, .card-chevron
     Probablemente no tienen equivalentes en tema nuevo
     Necesita análisis especial -->
```

**5. Otros componentes** (20+ archivos)
- Buscar patrones `.btn-premium`, `.menu-item`, `.stat-card`
- Reemplazar con equivalentes `.bapp-*`

---

## Estrategia de Reemplazo (Grep-based)

### Script de búsqueda

```bash
# Encontrar TODOS los hardcoded colors
grep -r "color: #" src/app --include="*.scss" | grep -v "bapp-" | wc -l
grep -r "background: #" src/app --include="*.scss" | grep -v "bapp-" | wc -l
grep -r "rgb(" src/app --include="*.scss" | grep -v "var(" | wc -l

# Encontrar gradientes antiguos
grep -r "linear-gradient.*#FDE68A\|#F0A500" src/app --include="*.scss" | wc -l
grep -r "rgba(253,215,53\|rgba(240,165,0" src/app --include="*.scss" | wc -l

# Encontrar clases antiguas en templates
grep -r "class=\"btn-premium\|class=\"stat-card\|class=\"menu-item" src/app --include="*.html" | wc -l
```

---

## Orden de Ejecución Recomendado

### DÍA 1: Críticos (45 cambios, ~1 hora)
1. ✅ provider-info.page.scss (28 colores)
2. ✅ chat.page.scss (5 colores)
3. ✅ service-map.page.scss (12 colores)
4. Validar compilación

### DÍA 2: Alto impacto (84 cambios, ~2.5 horas)
1. client-chats.page.scss (8 colores)
2. provider-modal-service.page.scss (8 colores)
3. components modales (8+ colores c/u)
4. 20+ otros archivos (1-4 colores c/u)
5. Validar compilación

### DÍA 3: Templates HTML (40+ cambios, ~1.5 horas)
1. client-profile.page.html (12 cambios)
2. provider-profile.page.html (12 cambios)
3. client-inbox.page.html (3 cambios)
4. 20+ otros templates (~1-2 cambios c/u)
5. Validar compilación + tests

---

## Validación Post-Cambios

```bash
# 1. Compilación sin errores
ng build --configuration development
# Resultado esperado: ✔ Build successful, 0 errors

# 2. Ver uso de colores hardcodeados restantes
grep -r "color: #" src/app --include="*.scss" | grep -v "bapp-" | head -20

# 3. Ver use de colores rgb sin variables
grep -r "rgb(" src/app --include="*.scss" | grep -v "var(" | head -20

# 4. Buscar clases antiguas no reemplazadas
grep -r "\.btn-premium\|\.stat-card\|\.menu-item" src/app --include="*.html" | head -20
```

---

## Checklist Fase 2

### Hardcoded Colors
- [ ] provider-info.page.scss
- [ ] chat.page.scss
- [ ] service-map.page.scss
- [ ] client-chats pages
- [ ] Componentes modales
- [ ] 20+ otros archivos

### Templates HTML
- [ ] client-profile.page.html
- [ ] provider-profile.page.html
- [ ] client-inbox.page.html
- [ ] 20+ otros templates

### Validación Final
- [ ] Compilación: 0 errores
- [ ] Gradientes: Todos actualizados
- [ ] Clases: .bapp-* en uso
- [ ] Hardcoded colors: Reemplazados o removidos
- [ ] Tests: Pasan

---

## Expected Outcome

```
Después de Fase 2:
├─ ✅ 0 hardcoded colors #000, #fff
├─ ✅ 0 gradientes amarillo/naranja antiguo
├─ ✅ 100% clases .bapp-* en HTML
├─ ✅ 0 duplicados de componentes
├─ ✅ Compilación: 0 errores
├─ ✅ Build size: Mismo (5.1 MB)
└─ ✅ Responsividad: Preservada
```

---

## Duración Estimada

| Fase | Horas |
|------|-------|
| 2A: Hardcoded colors | 3-4 |
| 2B: Templates HTML | 1.5-2 |
| Validación + Compile | 0.5-1 |
| **Total** | **5-7 horas** |

---

## Status Actual

✅ **Phase 1 Complete:** Duplicados removidos + Gradientes actualizados (1 hora)  
⏳ **Phase 2 Ready:** Plan definido, archivos identificados  
🎯 **Final Goal:** Cero residuos diseño antiguo, 100% nuevo sistema

---

**Próximo:** Ejecutar Fase 2A con reemplazos de hardcoded colors
