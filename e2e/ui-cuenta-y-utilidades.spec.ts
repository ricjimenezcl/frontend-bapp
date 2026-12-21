import { test, expect, ApiClient } from './support/test';
import { seed } from './support/seed';
import type { AccountKey } from './support/accounts';

/**
 * Cuenta y utilidades en la UI autenticada: perfil del cliente (editar, ajustes, cerrar sesion, eliminar),
 * notificaciones y horarios de atencion del proveedor.
 */

test.describe('Perfil y ajustes del cliente', () => {
  test('CTA-001 / C-001 @ui: el formulario de perfil parte bloqueado y el email nunca es editable', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto('/client/edit-profile');
    const inputs = page.locator('.ep-field-group ion-input');
    await expect(inputs.first()).toBeVisible({ timeout: 15_000 });
    await expect(inputs.nth(0)).toHaveAttribute('disabled', /.*/);
    await expect(page.locator('.ep-btn-primary', { hasText: 'Editar perfil' })).toBeVisible();
    await page.locator('.ep-btn-primary', { hasText: 'Editar perfil' }).click();
    await expect(inputs.nth(0)).not.toHaveAttribute('disabled', /.*/);
    await expect(inputs.nth(2)).toHaveAttribute('disabled', /.*/);
    await expect(page.locator('.ep-field-group').filter({ hasText: 'Email' }).locator('input')).toHaveValue(seed().accounts.client_free.email);
  });

  test('CTA-002 / C-001 @ui: editar el nombre y confirmar guarda el cambio en el servidor', async ({ page, signIn, apiAs }) => {
    await signIn('client_activate');
    await page.goto('/client/edit-profile');
    await page.locator('.ep-btn-primary', { hasText: 'Editar perfil' }).click();
    const nameInput = page.locator('.ep-field-group').filter({ hasText: 'Nombre Completo' }).locator('input');
    await expect(nameInput).toBeEnabled();
    await nameInput.fill('Cliente Activacion Editado');
    await page.locator('.ep-btn-primary', { hasText: 'Guardar Cambios' }).click();
    const alert = page.locator('ion-alert');
    await expect(alert).toContainText('¿Confirmas los cambios en tu perfil?');
    await alert.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.locator('ion-toast')).toContainText('Perfil actualizado correctamente');
    await expect(page).toHaveURL(/\/client\/tabs\/profile/);
    const me = await (await apiAs('client_activate').get('/users/me')).json();
    expect(me.profile.full_name).toBe('Cliente Activacion Editado');
  });

  test('CTA-003 / C-001 @ui: sin nombre no se puede guardar el perfil', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto('/client/edit-profile');
    await page.locator('.ep-btn-primary', { hasText: 'Editar perfil' }).click();
    const nameInput = page.locator('.ep-field-group').filter({ hasText: 'Nombre Completo' }).locator('input');
    await nameInput.fill('');
    await nameInput.blur();
    await expect(page.locator('.ep-btn-primary', { hasText: 'Guardar Cambios' })).toBeDisabled();
  });

  test('CTA-004 @ui: descartar cambios restaura el valor original', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto('/client/edit-profile');
    await page.locator('.ep-btn-primary', { hasText: 'Editar perfil' }).click();
    const nameInput = page.locator('.ep-field-group').filter({ hasText: 'Nombre Completo' }).locator('input');
    const original = await nameInput.inputValue();
    await nameInput.fill('Nombre temporal');
    await page.locator('.ep-btn-ghost', { hasText: 'Cancelar' }).click();
    await page.locator('ion-alert').getByRole('button', { name: 'Descartar' }).click();
    await expect(nameInput).toHaveValue(original);
    await expect(page.locator('.ep-btn-primary', { hasText: 'Editar perfil' })).toBeVisible();
  });

  test('CTA-005 / C-012 @ui: Configuracion abre los ajustes y Ayuda lleva a la ayuda', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto('/client/tabs/profile');
    await page.locator('.pf-item', { hasText: 'Configuración' }).click();
    await expect(page).toHaveURL(/\/client\/settings$/);
    await page.locator('.pf-item', { hasText: 'Ayuda' }).click();
    await expect(page).toHaveURL(/\/client\/settings\/help/);
  });

  // D-19 (corregido): Ajustes en español, Notificaciones y Cerrar sesion con accion; se retiraron Feedback/Report Bugs (sin destino).
  test('CTA-006 @ui: Ajustes abre Notificaciones y cierra la sesion con confirmacion', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto('/client/settings');
    await expect(page.locator('.pf-item', { hasText: /Feedback|Report Bugs/ })).toHaveCount(0);
    await page.locator('.pf-item', { hasText: 'Notificaciones' }).click();
    await expect(page).toHaveURL(/\/notifications/);
    await page.goto('/client/settings');
    await page.locator('.pf-item', { hasText: 'Cerrar sesión' }).click();
    await page.locator('ion-alert').getByRole('button', { name: 'Sí, salir' }).click();
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 5_000 });
  });

  test('CTA-007 @ui: cerrar sesion desde el perfil pide confirmacion y limpia la sesion', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto('/client/tabs/profile');
    await page.locator('.pf-item', { hasText: 'Cerrar sesión' }).click();
    const alert = page.locator('ion-alert');
    await expect(alert).toContainText('¿Estás seguro de que deseas cerrar sesión?');
    await alert.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page).toHaveURL(/\/client\/tabs\/profile/);

    await page.locator('.pf-item', { hasText: 'Cerrar sesión' }).click();
    await page.locator('ion-alert').getByRole('button', { name: 'Sí, salir' }).click();
    await expect(page).toHaveURL(/\/auth\/login/);
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();
  });

  test('CTA-008 / C-013 @ui: eliminar la cuenta pide confirmacion y deja de permitir el acceso', async ({ page, signIn, anonApi }) => {
    await signIn('client_delete');
    await page.goto('/client/tabs/profile');
    await page.locator('.pf-item', { hasText: 'Eliminar cuenta' }).click();
    const alert = page.locator('ion-alert');
    await expect(alert).toContainText('Esta acción es permanente');
    await alert.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page).toHaveURL(/\/client\/tabs\/profile/);

    await page.locator('.pf-item', { hasText: 'Eliminar cuenta' }).click();
    await page.locator('ion-alert').getByRole('button', { name: 'Eliminar mi cuenta' }).click();
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 15_000 });

    const email = seed().accounts.client_delete.email;
    const login = await anonApi.post('/auth/login', { username: email, password: 'E2e-Passw0rd!', role: 'CLIENT' });
    expect(login.status(), 'la cuenta eliminada no debe poder iniciar sesion').toBeGreaterThanOrEqual(400);
  });

  test('CTA-007 / C-012 @ui: cambia el idioma y persiste la preferencia', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto('/client/settings/languages');
    await page.getByText('English').click();
    await expect(page.getByText('Language updated')).toBeVisible();
    const language = await page.evaluate(() => localStorage.getItem('language'));
    expect(language).toBe('en');
  });
});

test.describe('Notificaciones', () => {
  test('NOT-001 / C-010 @ui: sin notificaciones se muestra el estado vacio', async ({ page, signIn }) => {
    await signIn('client_expired');
    await page.goto('/notifications');
    await expect(page.locator('.empty-state')).toContainText('No tienes notificaciones');
  });

  // Las notificaciones de reserva las encola un worker que el E2E no levanta: client_other las trae sembradas.
  test('NOT-002 / C-010 @ui: las notificaciones aparecen sin leer y al abrirlas se marcan como leidas', async ({ page, signIn, apiAs }) => {
    await signIn('client_other');
    await page.goto('/notifications');
    const confirmed = page.locator('ion-item.unread', { hasText: 'Reserva confirmada E2E' });
    await expect(confirmed).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('ion-item.unread', { hasText: 'Plan activado E2E' })).toBeVisible();
    await confirmed.click();
    await expect(page.locator('ion-item.unread', { hasText: 'Reserva confirmada E2E' })).toHaveCount(0);
    await expect.poll(async () => {
      const list = (await (await apiAs('client_other').get('/notifications/')).json()) as { title: string; is_read: boolean }[];
      return list.find((n) => n.title === 'Reserva confirmada E2E')?.is_read;
    }, { timeout: 10_000 }).toBe(true);
  });
});

test.describe('Horarios de atencion del proveedor', () => {
  test('HOR-001 / P-008: el backend acepta HH:MM y rechaza HH:MM:SS (contrato)', async ({ apiAs }) => {
    const api = apiAs('provider_plan');
    const bad = await api.post('/working-hours/me', { day_of_week: 2, start_time: '09:00:00', end_time: '18:00:00', is_active: true });
    expect(bad.status()).toBe(422);
    const ok = await api.post('/working-hours/me', { day_of_week: 2, start_time: '09:00', end_time: '18:00', is_active: true });
    expect(ok.status(), await ok.text()).toBeLessThan(300);
    const hours = (await (await api.get('/working-hours/me')).json()) as { day_of_week: number; is_active: boolean }[];
    expect(hours.find((h) => h.day_of_week === 2)?.is_active).toBe(true);
  });

  // D-20 (corregido): la UI envia "HH:MM" (el backend rechaza "HH:MM:SS") y saveAll() informa los errores.
  test('HOR-002 / P-008 @ui: activar un dia y guardar persiste el horario', async ({ page, signIn, apiAs }) => {
    await signIn('provider_free_full');
    await page.goto('/provider/working-hours');
    const monday = page.locator('.day-card', { hasText: 'Lunes' });
    await expect(monday).toBeVisible({ timeout: 15_000 });
    await monday.locator('ion-toggle').click();
    await page.getByRole('button', { name: 'Guardar todos' }).click();
    await expect(page.locator('ion-toast')).toContainText('Horarios guardados');
    const hours = (await (await apiAs('provider_free_full').get('/working-hours/me')).json()) as { day_of_week: number; is_active: boolean }[];
    expect(hours.find((h) => h.day_of_week === 0)?.is_active).toBe(true);
  });

  test('HOR-003 / P-008 @ui: si el guardado falla no se informa exito', async ({ page, signIn }) => {
    await signIn('provider_free');
    await page.route(/\/working-hours\/me$/, (route) =>
      route.request().method() === 'POST' ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"detail":"fallo"}' }) : route.fallback(),
    );
    await page.goto('/provider/working-hours');
    await expect(page.locator('.day-card').first()).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: 'Guardar todos' }).click();
    await expect(page.locator('ion-toast')).not.toContainText('Horarios guardados');
  });

  test('HOR-004 / P-008: bulk actualiza varios dias y delete elimina un dia propio', async ({ apiAs }) => {
    const api = apiAs('provider_plan');
    const bulk = await api.post('/working-hours/bulk', [
      { day_of_week: 3, start_time: '08:30', end_time: '17:30', is_active: true },
      { day_of_week: 4, start_time: '09:00', end_time: '18:00', is_active: true },
    ]);
    expect(bulk.status(), await bulk.text()).toBeLessThan(300);

    const listed = (await (await api.get('/working-hours/me')).json()) as { day_of_week: number; is_active: boolean }[];
    expect(listed.find((h) => h.day_of_week === 3)?.is_active).toBe(true);
    expect(listed.find((h) => h.day_of_week === 4)?.is_active).toBe(true);

    const deleted = await api.delete('/working-hours/me/3');
    expect(deleted.status(), await deleted.text()).toBeLessThan(300);
    const after = (await (await api.get('/working-hours/me')).json()) as { day_of_week: number }[];
    expect(after.find((h) => h.day_of_week === 3)).toBeUndefined();
  });
});
