import { Page } from '@playwright/test';
import { test, expect, ApiClient } from './support/test';
import { seed } from './support/seed';
import type { AccountKey } from './support/accounts';

/**
 * Reservas en la UI autenticada: el cliente ve y cancela sus reservas; el proveedor las acepta o rechaza.
 * Las reservas se crean por API (el cliente solo ve datos reales sembrados en la prueba).
 */

let slot = Math.floor(Math.random() * 200);

async function createBooking(apiAs: (k: AccountKey) => ApiClient, client: AccountKey, provider: AccountKey, description: string) {
  const prov = seed().accounts[provider];
  // El indice unique_booking_datetime impide dos reservas del mismo proveedor en la misma fecha y hora.
  slot += 1;
  const tag = `${description} #${Date.now() % 100000}`;
  const body = {
    provider_id: prov.provider_id,
    service_id: seed().services[2].id,
    service_provider_id: prov.service_provider_ids?.[0],
    scheduled_date: new Date(Date.now() + (3 + slot) * 864e5).toISOString().slice(0, 10),
    scheduled_time: '10:00:00',
    duration: 60,
    total_price: 15000,
    description: tag,
    location_address: 'Av. Libertador Bernardo O Higgins, Santiago',
    service_category: 'Carpinteria',
  };
  const res = await apiAs(client).post('/bookings/', body);
  expect(res.status(), await res.text()).toBe(201);
  return { ...((await res.json()) as { id: number }), tag };
}

const segment = (page: Page, label: string) => page.locator('ion-segment-button', { hasText: label });
const card = (page: Page, text: string) => page.locator('.booking-card', { hasText: text });

test.describe('Reservas del cliente', () => {
  test('RES-001 / C-007 @ui: una reserva pendiente aparece en Proximas y se puede cancelar', async ({ page, signIn, apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-001 reserva a cancelar');
    await signIn('client_premium');
    await page.goto('/client/tabs/bookings');
    const item = card(page, b.tag);
    await expect(item).toBeVisible({ timeout: 15_000 });
    await expect(item.locator('.bk-status-badge')).toHaveText('Pendiente');

    await item.getByRole('button', { name: 'Cancelar' }).click();
    const alert = page.locator('ion-alert');
    await expect(alert).toContainText('¿Estás seguro de que deseas cancelar esta reserva?');
    await alert.getByRole('button', { name: 'Sí, cancelar' }).click();
    await expect(page.locator('ion-toast')).toContainText('Reserva cancelada');

    await expect(item).toHaveCount(0);
    await segment(page, 'Canceladas').click();
    await expect(card(page, b.tag).locator('.bk-status-badge')).toHaveText('Cancelada');
  });

  test('RES-002 @ui: "No" en la confirmacion mantiene la reserva activa', async ({ page, signIn, apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-002 reserva que se conserva');
    await signIn('client_premium');
    await page.goto('/client/tabs/bookings');
    const item = card(page, b.tag);
    await expect(item).toBeVisible({ timeout: 15_000 });
    await item.getByRole('button', { name: 'Cancelar' }).click();
    await page.locator('ion-alert').getByRole('button', { name: 'No' }).click();
    await expect(item.locator('.bk-status-badge')).toHaveText('Pendiente');
  });

  test('RES-003 @ui: un cliente sin reservas ve el estado vacio en cada pestana', async ({ page, signIn }) => {
    await signIn('client_expired');
    await page.goto('/client/tabs/bookings');
    await expect(page.locator('.bk-empty-title')).toHaveText('Sin reservas');
    await segment(page, 'Canceladas').click();
    await expect(page.locator('.bk-empty-sub')).toContainText('canceladas');
  });

  test('RES-004 @ui: un cliente no ve las reservas de otro cliente', async ({ page, signIn, apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-004 reserva ajena');
    await signIn('client_other');
    await page.goto('/client/tabs/bookings');
    await expect(page.locator('.bk-empty, .bk-list').first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(b.tag)).toHaveCount(0);
  });
});

test.describe('Reservas del proveedor', () => {
  test('RES-010 / P-009 @ui: el proveedor acepta una solicitud y pasa a Confirmadas', async ({ page, signIn, apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-010 solicitud a aceptar');
    await signIn('provider_plan');
    await page.goto('/provider/tabs/bookings');
    const item = card(page, b.tag);
    await expect(item).toBeVisible({ timeout: 15_000 });
    await expect(item.locator('.bk-status-badge')).toHaveText('Pendiente');
    await item.getByRole('button', { name: 'Aceptar' }).click();
    await expect(page.locator('ion-toast')).toContainText('Reserva confirmada exitosamente');
    await expect(item).toHaveCount(0);
    await segment(page, 'Confirmadas').click();
    await expect(card(page, b.tag)).toBeVisible();
  });

  // D-16 (corregido): el backend rechaza con reason=PROVIDER_REQUEST (antes un valor fuera del enum devolvia 400).
  test('RES-011 / P-009: rechazar por API (PUT /status) responde 2xx', async ({ apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-011 rechazo por API');
    const res = await apiAs('provider_plan').put(`/bookings/${b.id}/status`, { status: 'rejected' });
    expect(res.status(), await res.text()).toBeLessThan(300);
  });

  test('RES-011 / P-009 @ui: el proveedor rechaza una solicitud y pasa al Historial', async ({ page, signIn, apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-011 solicitud a rechazar');
    await signIn('provider_plan');
    await page.goto('/provider/tabs/bookings');
    const item = card(page, b.tag);
    await expect(item).toBeVisible({ timeout: 15_000 });
    await item.getByRole('button', { name: 'Rechazar' }).click();
    const alert = page.locator('ion-alert');
    await expect(alert).toContainText('¿Estás seguro de que deseas rechazar esta solicitud?');
    await alert.getByRole('button', { name: 'Rechazar' }).click();
    await expect(page.locator('ion-toast')).toContainText('Reserva rechazada');
    await segment(page, 'Historial').click();
    await expect(card(page, b.tag).locator('.bk-status-badge')).toHaveText('Cancelado');
  });

  test('RES-012 @ui: un proveedor sin reservas ve el estado vacio', async ({ page, signIn }) => {
    await signIn('provider_free');
    await page.goto('/provider/tabs/bookings');
    await expect(page.locator('.bk-empty-title')).toHaveText('Sin reservas');
  });

  test('RES-013 @ui: un proveedor no ve reservas dirigidas a otro proveedor', async ({ page, signIn, apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-013 reserva de otro proveedor');
    await signIn('provider_free_full');
    await page.goto('/provider/tabs/bookings');
    await expect(page.locator('.bk-empty, .bk-list').first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(b.tag)).toHaveCount(0);
  });

  test('RES-014 / P-009: completar por API pasa la reserva a COMPLETED', async ({ apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-014 completar por API');
    const confirmed = await apiAs('provider_plan').post(`/bookings/${b.id}/confirm`, {});
    expect(confirmed.status(), await confirmed.text()).toBeLessThan(300);
    const completed = await apiAs('provider_plan').post(`/bookings/${b.id}/complete`, {});
    expect(completed.status(), await completed.text()).toBeLessThan(300);
  });

  test('RES-015 / P-009 @ui: el proveedor completa una reserva confirmada', async ({ page, signIn, apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-015 completar desde UI');
    const confirmed = await apiAs('provider_plan').post(`/bookings/${b.id}/confirm`, {});
    expect(confirmed.status(), await confirmed.text()).toBeLessThan(300);

    await signIn('provider_plan');
    await page.goto('/provider/tabs/bookings');
    await segment(page, 'Confirmadas').click();
    const item = card(page, b.tag);
    await expect(item).toBeVisible({ timeout: 15_000 });
    await item.getByRole('button', { name: 'Completar' }).click();
    await page.locator('ion-alert').getByRole('button', { name: 'Completar' }).click();
    await expect(page.locator('ion-toast')).toContainText('Reserva completada');
    await segment(page, 'Historial').click();
    await expect(card(page, b.tag).locator('.bk-status-badge')).toHaveText('Completado');
  });
});

test.describe('Chat desde una reserva', () => {
  // D-22 (corregido): goToChat navega a /client/chat/:id.
  test('RES-014 / C-008 @ui: el boton Chat de una reserva abre la conversacion', async ({ page, signIn, apiAs }) => {
    const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-014 reserva con chat');
    await signIn('client_premium');
    await page.goto('/client/tabs/bookings');
    await card(page, b.tag).getByRole('button', { name: 'Chat' }).click();
    await expect(page).toHaveURL(/\/client\/chat\/\d+/, { timeout: 10_000 });
  });
});

test.describe('Acceso al perfil del cliente (D-01)', () => {
  test('RES-015 / SEC-004: solo el proveedor con una reserva con ese cliente ve su perfil', async ({ apiAs }) => {
    await createBooking(apiAs, 'client_premium', 'provider_plan', 'RES-015 vinculo proveedor-cliente');
    const clientId = seed().accounts.client_premium.user_id;
    const linked = await apiAs('provider_plan').get(`/clients/${clientId}`);
    expect(linked.status(), await linked.text()).toBe(200);
    const unrelated = await apiAs('provider_free_full').get(`/clients/${clientId}`);
    expect(unrelated.status()).toBe(403);
    const own = await apiAs('client_premium').get(`/clients/${clientId}`);
    expect(own.status()).toBe(200);
  });
});

test('C-009: solo puede reseñar una reserva completada una vez y el proveedor no puede hacerlo', async ({ apiAs }) => {
  const b = await createBooking(apiAs, 'client_premium', 'provider_plan', 'C-009 reseña');
  expect((await apiAs('provider_plan').post(`/bookings/${b.id}/confirm`, {})).status()).toBeLessThan(300);
  expect((await apiAs('provider_plan').post(`/bookings/${b.id}/complete`, {})).status()).toBeLessThan(300);

  const first = await apiAs('client_premium').post('/reviews', {
    booking_id: b.id, rating: 5, comment: 'Buen servicio',
  });
  expect(first.status()).toBeLessThan(300);

  const duplicate = await apiAs('client_premium').post('/reviews', {
    booking_id: b.id, rating: 4, comment: 'Intento duplicado',
  });
  expect([400, 409]).toContain(duplicate.status());

  const asProvider = await apiAs('provider_plan').post('/reviews', {
    booking_id: b.id, rating: 5, comment: 'No corresponde',
  });
  expect(asProvider.status()).toBe(403);
});

test('C-007: listar reservas propias activa el limite 10/min y devuelve 429 al excederlo', async ({ apiAs }) => {
    const api = apiAs('client_free');
    let limited = false;
    for (let i = 0; i < 12; i++) {
      const res = await api.get('/bookings/client/me');
      if (res.status() === 429) limited = true;
    }
    expect(limited).toBe(true);
  });
