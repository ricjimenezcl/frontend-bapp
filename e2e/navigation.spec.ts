import { test, expect } from './support/test';

/**
 * navigation.spec.ts — rutas reales de app.routes.ts.
 * Las rutas protegidas deben terminar exactamente en /auth/login (no basta con "no fallar":
 * la ruta comodin ** tambien redirige a login y ocultaria una ruta mal escrita).
 */

test.describe('Navegacion sin sesion', () => {
  test('NAV-001: la raiz muestra la bienvenida y la app arranca', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/welcome$/);
    await expect(page.locator('ion-app')).toBeVisible({ timeout: 10_000 });
  });

  test('NAV-002: una ruta inexistente cae en el login por la ruta comodin', async ({ page }) => {
    await page.goto('/ruta/que-no-existe');
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(page.locator('.login-card')).toBeVisible();
  });

  test('NAV-003: las rutas publicas del cliente cargan sin sesion', async ({ page }) => {
    await page.goto('/client/categories');
    await expect(page).toHaveURL(/\/client\/categories$/);
    await page.goto('/client/tabs/home');
    await expect(page).toHaveURL(/\/client\/tabs\/home$/);
    await page.goto('/client/tabs/service-search');
    await expect(page).toHaveURL(/\/client\/tabs\/service-search$/);
  });

  test('NAV-004: la ruta con nombre antiguo /client/tabs/categories no existe y cae en el login', async ({ page }) => {
    await page.goto('/client/tabs/categories');
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('NAV-005: las paginas legales son publicas', async ({ page }) => {
    for (const route of ['/terms', '/privacy']) {
      await page.goto(route);
      await expect(page, route).toHaveURL(new RegExp(`${route}$`));
      await expect(page.locator('ion-content')).toBeVisible();
    }
  });

  test('NAV-006: no hay errores de JavaScript en el arranque', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/');
    await expect(page).toHaveURL(/\/welcome$/);
    await page.goto('/auth/login');
    await expect(page.locator('.login-card')).toBeVisible();
    expect(errors.filter((e) => !/service.?worker|ngsw|favicon/i.test(e))).toEqual([]);
  });
});
