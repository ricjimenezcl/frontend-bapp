import { test, expect } from './support/test';

/**
 * password-reset.spec.ts — pantalla real /auth/reset-password (la ruta /auth/forgot-password no existe).
 */

test.describe('Recuperar contrasena', () => {
  test('PWD-001: la pantalla carga con su formulario y el boton bloqueado', async ({ page }) => {
    await page.goto('/auth/reset-password');
    await expect(page).toHaveURL(/\/auth\/reset-password$/);
    await expect(page.getByText('Restablecer contraseña')).toBeVisible();
    await expect(page.locator('ion-input[type="email"]')).toBeVisible();
    await expect(page.locator('ion-button.submit-btn')).toHaveClass(/button-disabled/);
  });

  test('PWD-002: un correo invalido muestra el error y no habilita el envio', async ({ page }) => {
    await page.goto('/auth/reset-password');
    const input = page.locator('ion-input[type="email"] input').first();
    await input.fill('correo-invalido');
    await input.blur();
    await expect(page.getByText('Ingresa un correo válido')).toBeVisible();
    await expect(page.locator('ion-button.submit-btn')).toHaveClass(/button-disabled/);
  });

  // D-21 (corregido): el backend responde de forma neutra para correos desconocidos (sin enumeracion de usuarios).
  test('PWD-003: un correo desconocido recibe la respuesta neutra', async ({ page }) => {
    await page.goto('/auth/reset-password');
    await page.locator('ion-input[type="email"] input').first().fill('nadie.e2e@bapp-e2e.dev');
    await page.locator('ion-button.submit-btn').click();
    await expect(page.locator('.success-alert')).toContainText('Si el correo existe, recibirás instrucciones');
  });

  test('PWD-004: "Volver al inicio de sesion" lleva al login', async ({ page }) => {
    await page.goto('/auth/reset-password');
    await page.locator('.back-link-btn').click();
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('G-005: el backend limita a 3 solicitudes por correo y devuelve 429', async ({ anonApi }) => {
    const email = 'reset-rate@bapp-e2e.dev';
    let limited = false;
    for (let i = 0; i < 5; i++) {
      const res = await anonApi.post('/auth/reset-password', { email });
      if (res.status() === 429) limited = true;
    }
    expect(limited).toBe(true);
  });
});
