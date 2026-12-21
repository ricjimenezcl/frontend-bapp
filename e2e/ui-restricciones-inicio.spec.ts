import { test, expect } from './support/test';
import { seed } from './support/seed';

/**
 * Las restricciones de visitante y plan gratuito se informan al INICIO de cada flujo
 * (al entrar a la pantalla), no al final (al enviar o tras un 4xx del backend).
 * Ninguna prueba muta el estado sembrado: el contador diario se simula en el navegador.
 */

const providerId = () => seed().accounts.provider_plan.provider_id!;
const SEARCH_STATS = /\/users\/me\/search-stats/;

test.describe('Restricciones al inicio del flujo: busqueda del cliente', () => {
  test('RIN-001 @ui: cliente gratuito ve el aviso del plan al entrar a categorias', async ({ page, signIn }) => {
    // El contador real depende de las busquedas que hagan otros specs con client_free: se fija en 0.
    await page.route(SEARCH_STATS, (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ searches_today: 0, daily_limit: 3 }) }),
    );
    await signIn('client_free');
    await page.goto('/client/categories');
    const notice = page.getByTestId('plan-notice');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('Plan gratuito');
    await expect(notice).toContainText('3 servicios por búsqueda');
  });

  test('RIN-002 @ui: cliente premium no ve el aviso del plan gratuito', async ({ page, signIn }) => {
    await signIn('client_premium');
    await page.goto('/client/categories');
    await expect(page.locator('ion-content').first()).toContainText('Buscar servicio');
    await expect(page.getByTestId('plan-notice')).toHaveCount(0);
  });

  test('RIN-003 @ui: con el limite diario agotado el aviso se muestra al entrar, sin buscar', async ({ page, signIn }) => {
    await page.route(SEARCH_STATS, (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ searches_today: 3, daily_limit: 3 }) }),
    );
    await signIn('client_free');
    await page.goto('/client/categories');
    const alert = page.locator('ion-alert');
    await expect(alert).toContainText('Límite diario alcanzado');
    await expect(alert).toContainText('3 búsquedas gratuitas');
    await alert.getByRole('button', { name: 'Más tarde' }).click();
    await expect(page.getByTestId('plan-notice')).toContainText('Ya usaste tus 3 búsquedas gratuitas de hoy');
  });

  test('RIN-004 @ui: con busquedas disponibles no se muestra la alerta de limite', async ({ page, signIn }) => {
    await page.route(SEARCH_STATS, (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ searches_today: 1, daily_limit: 3 }) }),
    );
    await signIn('client_free');
    await page.goto('/client/categories');
    await expect(page.getByTestId('plan-notice')).toContainText('te quedan 2');
    await expect(page.locator('ion-alert')).toHaveCount(0);
  });
});

test.describe('Restricciones al inicio del flujo: perfil del proveedor', () => {
  test('RIN-005 @ui: el visitante ve el aviso de acceso al abrir el perfil, antes de reservar o escribir', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('user_data');
      localStorage.setItem('bapp_user_role', 'client');
      localStorage.setItem('bapp_welcome_seen', '1');
    });
    await page.goto(`/client/provider-info/${providerId()}`);
    const notice = page.getByTestId('access-notice');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('Como visitante no puedes reservar');
    await expect(notice.getByRole('button', { name: 'Crear cuenta' })).toBeVisible();
  });

  test('RIN-006 @ui: el cliente gratuito ve el aviso de contacto oculto al abrir el perfil', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto(`/client/provider-info/${providerId()}`);
    const notice = page.getByTestId('access-notice');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('plan gratuito');
    await expect(notice.getByRole('button', { name: 'Crear cuenta' })).toHaveCount(0);
  });

  test('RIN-007 @ui: el cliente premium no ve aviso de restriccion en el perfil', async ({ page, signIn }) => {
    await signIn('client_premium');
    await page.goto(`/client/provider-info/${providerId()}`);
    await expect(page.locator('ion-content').first()).toContainText('Carpinteria Proveedor Con Plan');
    await expect(page.getByTestId('access-notice')).toHaveCount(0);
  });
});
