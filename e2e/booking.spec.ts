import { test, expect } from './support/test';

/**
 * booking.spec.ts — guards de las rutas de reservas y chat del cliente (rutas reales).
 * Con sesion se cubren en ui-reservas.spec.ts, ui-chat.spec.ts y ui-flujo-busqueda.spec.ts.
 */

const CLIENT_PROTECTED = [
  '/client/tabs/bookings',
  '/client/tabs/chats',
  '/client/tabs/profile',
  '/client/chat/1',
  '/client/edit-profile',
  '/client/settings',
];

test.describe('Reservas y chat del cliente: guards', () => {
  for (const route of CLIENT_PROTECTED) {
    test(`BKG-GUARD ${route} sin sesion redirige a /auth/login conservando returnUrl`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL((url) => url.pathname === '/auth/login' && url.searchParams.get('returnUrl') === route);
      await expect(page.locator('.login-card')).toBeVisible();
    });
  }

  test('BKG-GUARD el detalle de proveedor es publico (invitado) y no redirige', async ({ page }) => {
    await page.goto('/client/provider-info/1');
    await expect(page).toHaveURL(/\/client\/provider-info\/1$/);
  });
});
