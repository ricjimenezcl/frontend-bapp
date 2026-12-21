import { Page } from '@playwright/test';
import { expect, test } from './support/test';

async function openGuestHome(page: Page, role: 'client' | 'provider'): Promise<string> {
  await page.addInitScript((guestRole) => localStorage.setItem('bapp_user_role', guestRole), role);
  const url = `/${role}/tabs/home`;
  await page.goto(url);
  return url;
}

async function expectRegistrationAndClose(page: Page, role: 'client' | 'provider', url: string): Promise<void> {
  const modal = page.locator('ion-modal.show-modal');
  await expect(modal).toHaveCount(1);
  await expect(modal.locator('.bm-provider-name')).toHaveText(
    role === 'client' ? 'Registra tu perfil cliente' : 'Registra tu perfil proveedor'
  );
  await expect(modal.locator('ion-input').first()).toBeVisible();
  await modal.locator('ion-buttons ion-button').click();
  await expect(modal).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`${url}$`));
}

test('bienvenida abre y cierra el acceso', async ({ page }) => {
  await page.goto('/welcome');
  await page.getByRole('button', { name: 'Ya tengo cuenta' }).click();
  const modal = page.locator('ion-modal.show-modal');
  await expect(modal).toHaveCount(1);
  await expect(modal.locator('.bm-provider-name')).toHaveText('Accede para continuar');
  await modal.locator('ion-buttons ion-button').click();
  await expect(modal).toHaveCount(0);
  await expect(page).toHaveURL(/\/welcome$/);
});

for (const role of ['client', 'provider'] as const) {
  test(`home invitado ${role}: abrir, cerrar y volver a abrir`, async ({ page }) => {
    const url = await openGuestHome(page, role);
    const button = page.locator(role === 'client' ? '.ch-guest-card button' : '.ph-guest-card button');
    for (let attempt = 0; attempt < 2; attempt++) {
      await button.click();
      await expectRegistrationAndClose(page, role, url);
    }
  });

  test(`pestaña protegida ${role} muestra registro sin navegar`, async ({ page }) => {
    const url = await openGuestHome(page, role);
    await page.locator('.app-tab-bar ion-tab-button').nth(2).click();
    await expectRegistrationAndClose(page, role, url);
  });

  test(`etiquetas de ${role} mantienen su estilo sobre los campos`, async ({ page }) => {
    await openGuestHome(page, role);
    await page.locator(role === 'client' ? '.ch-guest-card button' : '.ph-guest-card button').click();
    const modal = page.locator('ion-modal.show-modal');
    await expect(modal.locator('.bm-label').first()).toBeVisible();
    const labels = await modal.locator('.bm-section').evaluateAll((sections) => sections
      .filter((section) => section.querySelector('.bm-label') && section.querySelector('.bm-item'))
      .map((section) => {
        const label = section.querySelector('.bm-label')!;
        const input = section.querySelector('.bm-item')!;
        const style = getComputedStyle(label);
        const probe = document.createElement('span');
        probe.style.color = 'var(--bapp-text-secondary)';
        label.appendChild(probe);
        const expectedColor = getComputedStyle(probe).color;
        probe.remove();
        return {
          gap: input.getBoundingClientRect().top - label.getBoundingClientRect().bottom,
          background: style.backgroundColor,
          size: style.fontSize,
          weight: style.fontWeight,
          color: style.color,
          expectedColor,
        };
      }));
    expect(labels).toHaveLength(role === 'client' ? 5 : 6);
    for (const label of labels) {
      expect(label.gap).toBeGreaterThanOrEqual(0);
      expect(label.gap).toBeLessThanOrEqual(5);
      expect(label.background).toBe('rgba(0, 0, 0, 0)');
      expect(label.size).toBe('12px');
      expect(label.weight).toBe('400');
      expect(label.color).toBe(label.expectedColor);
    }
  });

  test(`registro ${role} tiene una acción principal y permite iniciar sesión`, async ({ page }) => {
    const url = await openGuestHome(page, role);
    await page.locator(role === 'client' ? '.ch-guest-card button' : '.ph-guest-card button').click();
    const modal = page.locator('ion-modal.show-modal');
    const primary = modal.locator('.bm-primary-btn');
    await expect(primary).toHaveCount(1);
    await expect(primary).toContainText(role === 'client' ? 'Crear cuenta' : 'Siguiente');
    await primary.click();
    await expect(modal.locator('.access-auth-error')).toContainText('El nombre completo es obligatorio.');
    await modal.getByRole('button', { name: 'Ya tengo cuenta' }).click();
    await expect(modal.locator('.bm-provider-name')).toHaveText('Accede para continuar');
    await expect(modal.locator('.access-auth-error')).toHaveCount(0);
    await expect(primary).toHaveCount(1);
    await expect(primary).toContainText('Iniciar sesión');
    await expect(page).toHaveURL(new RegExp(`${url}$`));
    expect(await modal.locator('app-access-auth-modal').evaluate((element) => (window as any).ng.getComponent(element).role)).toBe(role);
  });

  test(`guard ${role} muestra registro sin navegar`, async ({ page }) => {
    await page.goto('/welcome');
    await page.locator('app-welcome').waitFor();
    for (let attempt = 0; attempt < 2; attempt++) {
      await page.evaluate((guestRole) => {
        localStorage.setItem('bapp_user_role', guestRole);
        const welcome = (window as any).ng.getComponent(document.querySelector('app-welcome'));
        void welcome.router.navigateByUrl(guestRole === 'client' ? '/client/tabs/bookings' : '/provider/account-info');
      }, role);
      await expectRegistrationAndClose(page, role, '/welcome');
    }
  });
}

test('el backdrop cierra el modal dinámico sin dejar overlays bloqueantes', async ({ page }) => {
  await openGuestHome(page, 'provider');
  await page.locator('.ph-guest-card button').click();
  const modal = page.locator('ion-modal.show-modal');
  await expect(modal.locator('.bm-provider-name')).toBeVisible();
  await modal.evaluate((element: HTMLIonModalElement) => element.dismiss(undefined, 'backdrop'));
  await expect(modal).toHaveCount(0);
  await expect(page.locator('.ph-guest-card button')).toBeVisible();
});

test('proveedor conserva el segundo paso y su única acción principal', async ({ page }) => {
  await openGuestHome(page, 'provider');
  await page.locator('.ph-guest-card button').click();
  const modal = page.locator('ion-modal.show-modal');
  await expect(modal.locator('.bm-primary-btn')).toContainText('Siguiente');
  await modal.locator('app-access-auth-modal').evaluate((element) => {
    const component = (window as any).ng.getComponent(element);
    component.registerFullName = 'Usuario Prueba';
    component.registerEmail = 'prueba@example.com';
    component.registerPhone = '+56 9 1234 5678';
    component.registerRun = '11.111.111-0';
    component.registerPassword = 'Prueba123!';
    component.registerConfirmPassword = 'Prueba123!';
    component.registerTermsAccepted = true;
    component.validateForbiddenText = async () => null;
    (window as any).ng.applyChanges(component);
  });
  await modal.locator('.bm-primary-btn').click();
  await expect(modal.locator('.bm-primary-btn')).toHaveCount(1);
  await expect(modal.locator('.bm-primary-btn')).toContainText('Crear cuenta');
  await modal.getByRole('button', { name: 'Ya tengo cuenta' }).click();
  await expect(modal.locator('.bm-provider-name')).toHaveText('Accede para continuar');
});
