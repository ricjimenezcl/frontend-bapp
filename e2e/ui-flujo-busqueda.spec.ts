import { Page } from '@playwright/test';
import { test, expect } from './support/test';
import { seed } from './support/seed';

/**
 * Flujo de busqueda del cliente en la UI (categoria -> subcategoria -> servicios -> resultados -> perfil).
 * Cada ejecucion consume busquedas diarias del cliente: reseembre antes de repetir (npm run e2e:infra:up).
 */

async function openServicesOfSeedCategory(page: Page) {
  await page.goto('/client/categories');
  await page.locator('.category-card', { hasText: 'Hogar E2E' }).click();
  await page.locator('.category-card', { hasText: 'Reparaciones E2E' }).click();
  await expect(page.locator('.service-item').first()).toBeVisible();
}

const service = (page: Page, name: string) => page.locator('.service-item', { hasText: name });

test.describe('Busqueda del cliente: seleccion de servicios', () => {
  test('BUS-001 @ui: categoria, subcategoria y servicios se pueden recorrer y el boton Buscar exige seleccion', async ({ page, signIn }) => {
    await signIn('client_ui');
    await openServicesOfSeedCategory(page);
    const search = page.locator('.btn-search');
    await expect(search).toBeDisabled();
    await service(page, 'Carpinteria').click();
    await expect(service(page, 'Carpinteria')).toHaveAttribute('aria-pressed', 'true');
    await expect(search).toBeEnabled();
    await service(page, 'Carpinteria').click();
    await expect(search).toBeDisabled();
  });

  test('BUS-002 / C-002 @ui: el cliente gratuito puede elegir 3 servicios y el cuarto muestra el limite', async ({ page, signIn }) => {
    await signIn('client_ui');
    await openServicesOfSeedCategory(page);
    for (const name of ['Gasfiteria', 'Electricidad', 'Carpinteria']) await service(page, name).click();
    await expect(page.locator('.selection-summary')).toContainText('3 servicios seleccionados');
    await service(page, 'Pintura').click();
    const alert = page.locator('ion-alert');
    await expect(alert).toContainText('Límite de selección gratuita');
    await expect(alert).toContainText('hasta 3 servicios');
    await alert.getByRole('button', { name: 'Más tarde' }).click();
    await expect(page.locator('.selection-summary')).toContainText('3 servicios seleccionados');
    await expect(service(page, 'Pintura')).toHaveAttribute('aria-pressed', 'false');
  });

  test('BUS-003 / C-002 @ui: el cliente premium puede elegir mas de 3 servicios sin alerta', async ({ page, signIn }) => {
    await signIn('client_premium');
    await openServicesOfSeedCategory(page);
    for (const name of ['Gasfiteria', 'Electricidad', 'Carpinteria', 'Pintura']) await service(page, name).click();
    await expect(page.locator('.selection-summary')).toContainText('4 servicios seleccionados');
    await expect(page.locator('ion-alert')).toHaveCount(0);
  });
});

test.describe('Busqueda del cliente: resultados y perfil', () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -33.4489, longitude: -70.6693 });
  });

  test('BUS-004 @ui: buscar un servicio lista proveedores sin telefono ni correo y abre su perfil', async ({ page, signIn }) => {
    await signIn('client_free');
    await openServicesOfSeedCategory(page);
    await service(page, 'Carpinteria').click();
    await page.locator('.btn-search').click();
    await expect(page).toHaveURL(/\/client\/tabs\/service-search/);
    const card = page.locator('.provider-card').first();
    await expect(card).toBeVisible({ timeout: 15_000 });
    await expect(card).toContainText('Carpinteria');
    await expect(page.locator('ion-content').first()).not.toContainText(seed().accounts.provider_plan.phone!);
    await expect(page.locator('ion-content').first()).not.toContainText(/@bapp-e2e\.dev/);
  });

  test('BUS-005 @ui: sin resultados para el servicio la lista muestra un estado vacio y no una pantalla en blanco', async ({ page, signIn }) => {
    await signIn('client_other');
    await openServicesOfSeedCategory(page);
    await service(page, 'Mudanzas').click();
    await page.locator('.btn-search').click();
    await expect(page).toHaveURL(/\/client\/tabs\/service-search/);
    await expect(page.locator('ion-content').first()).toContainText(/No encontramos|Sin resultados|sin proveedores|No hay proveedores/i, { timeout: 15_000 });
  });
});
