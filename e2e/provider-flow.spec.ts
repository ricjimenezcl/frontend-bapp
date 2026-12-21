import { test, expect } from './support/test';

/**
 * provider-flow.spec.ts — guards de las rutas del proveedor (rutas reales de app.routes.ts).
 * Con sesion se cubren en ui-roles.spec.ts, ui-reservas.spec.ts, ui-chat.spec.ts y ui-cuenta-y-utilidades.spec.ts.
 */

const PROVIDER_PROTECTED = [
  '/provider/tabs/home',
  '/provider/tabs/bookings',
  '/provider/tabs/inbox',
  '/provider/tabs/profile',
  '/provider/tabs/service-details',
  '/provider/add-service',
  '/provider/edit-service/1',
  '/provider/service-details/1',
  '/provider/account-info',
  '/provider/working-hours',
  '/provider/chat/1',
  '/notifications',
  '/transactions',
];

test.describe('Proveedor: guards sin sesion', () => {
  for (const route of PROVIDER_PROTECTED) {
    test(`PRV-GUARD ${route} redirige a /auth/login conservando returnUrl`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL((url) => url.pathname === '/auth/login' && url.searchParams.get('returnUrl') === route);
      await expect(page.locator('.login-card')).toBeVisible();
    });
  }
});

test.describe('Proveedor: guard de rol', () => {
  test('PRV-ROLE un cliente autenticado no accede al area del proveedor', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto('/provider/working-hours');
    await expect(page).not.toHaveURL(/\/provider\/working-hours/);
  });

  test('PRV-ROLE un proveedor autenticado no accede a las reservas del cliente', async ({ page, signIn }) => {
    await signIn('provider_plan');
    await page.goto('/client/tabs/bookings');
    await expect(page).not.toHaveURL(/\/client\/tabs\/bookings/);
  });
});
