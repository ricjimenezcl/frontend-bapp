import { Locator, Page, Request } from '@playwright/test';
import { expect, test } from './support/test';

// Los datos de contacto están deliberadamente presentes en las respuestas para
// comprobar que la interfaz no los expone, no solo que el backend los omite.
const providerId = 941;
const categoryId = 31;
const subcategoryId = 32;
const serviceId = 41;
const providerName = 'Carpintería Visitante E2E';
const otherService = 'Restauración Visitante E2E';
const reviewText = 'Trabajo excelente para la prueba visitante';
const contact = {
  phone: '+56987654321',
  email: 'privado.visitante@example.test',
  address: 'Calle Privada Visitante 1234',
};
const service = {
  id: 551,
  service_provider_id: 551,
  provider_id: providerId,
  service_id: serviceId,
  business_name: providerName,
  description: 'Servicios de carpintería para la prueba',
  hourly_rate: 15000,
  latitude: -33.4489,
  longitude: -70.6693,
  ...contact,
};
const detailedProvider = {
  id: providerId,
  user_id: 942,
  email: contact.email,
  rating_avg: 5,
  total_reviews: 1,
  services: [service, { ...service, id: 552, service_provider_id: 552, business_name: otherService }],
};
const reviews = [{ id: 1, client_name: 'Cliente E2E', rating: 5, comment: reviewText, created_at: '2026-01-01T12:00:00Z' }];

function isCreationRequest(request: Request): boolean {
  if (request.method() !== 'POST') return false;
  const path = new URL(request.url()).pathname;
  return /\/api\/v1\/(?:chat|chats|conversations|bookings)(?:\/|$)/i.test(path);
}

async function prepareGuest(page: Page): Promise<{ creations: string[]; hits: string[] }> {
  const creations: string[] = [];
  const hits: string[] = [];
  page.on('request', request => {
    if (isCreationRequest(request)) creations.push(`${request.method()} ${request.url()}`);
  });
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('bapp_user_role', 'client');
    localStorage.setItem('bapp_welcome_seen', '1');
    sessionStorage.setItem('bapp_tab_onboarding_seen', '1');
  });
  await page.route('**/api/v1/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/\/$/, '');
    if (isCreationRequest(request)) {
      // Evita mutaciones incluso si aparece una regresión; el listener la registra.
      await route.fulfill({ status: 403, json: { detail: 'Creación bloqueada por la prueba' } });
      return;
    }
    if (request.method() !== 'GET') return route.fulfill({ status: 403, json: { detail: 'Petición no simulada' } });

    let body: unknown;
    if (path === '/api/v1/categories/main-categories') {
      body = [{ id: categoryId, name: 'Hogar Visitante E2E', is_active: true }];
    } else if (path === `/api/v1/categories/main-categories/${categoryId}/subcategories`) {
      body = [{ id: subcategoryId, name: 'Reparaciones Visitante E2E', main_category_id: categoryId }];
    } else if (path === `/api/v1/categories/subcategories/${subcategoryId}/services`) {
      body = [{ id: serviceId, service_category_id: serviceId, name: 'Carpintería Visitante E2E' }];
    } else if (path === '/api/v1/categories/services') {
      body = [{ id: serviceId, name: 'Carpintería Visitante E2E', main_category_id: categoryId }];
    } else if (path === '/api/v1/providers/nearby/services') {
      body = [service];
    } else if (path === `/api/v1/providers/${providerId}/detailed`) {
      body = detailedProvider;
    } else if (path === `/api/v1/reviews/providers/${providerId}/reviews`) {
      body = reviews;
    } else if (path === `/api/v1/working-hours/provider/${providerId}` ||
               path === `/api/v1/providers/${providerId}/services/551/schedules`) {
      body = [];
    } else {
      return route.fulfill({ status: 404, json: { detail: 'Petición no simulada' } });
    }
    hits.push(path);
    await route.fulfill({ json: body });
  });
  return { creations, hits };
}

async function expectPrivateContactHidden(surface: Locator): Promise<void> {
  for (const value of Object.values(contact)) await expect(surface).not.toContainText(value);
  const phoneDigits = contact.phone.replace(/\D/g, '').split('').join('[\\s().-]*');
  await expect(surface).not.toContainText(new RegExp(phoneDigits));
  await expect(surface.locator('a[href^="tel:" i], a[href^="mailto:" i], a[href*="wa.me" i], a[href*="whatsapp" i]')).toHaveCount(0);
}

async function expectRegistrationAndClose(page: Page, originalUrl: string, surface: Locator): Promise<void> {
  const modal = page.locator('ion-modal.access-auth-modal.show-modal');
  await expect(modal).toHaveCount(1);
  await expect(modal.locator('.bm-provider-name')).toHaveText('Registra tu perfil cliente');
  await expect(modal.locator('ion-input').first()).toBeVisible();
  await expect(page).toHaveURL(originalUrl);
  await expectPrivateContactHidden(surface);
  await modal.locator('ion-buttons ion-button').click();
  await expect(modal).toHaveCount(0);
  await expect(page).toHaveURL(originalUrl);
}

async function openSearchSheet(page: Page): Promise<Locator> {
  await page.context().grantPermissions(['geolocation']);
  await page.context().setGeolocation({ latitude: -33.4489, longitude: -70.6693 });
  await page.goto('/client/categories');
  await page.locator('.category-card', { hasText: 'Hogar Visitante E2E' }).click();
  await page.locator('.category-card', { hasText: 'Reparaciones Visitante E2E' }).click();
  await page.locator('.service-item', { hasText: 'Carpintería Visitante E2E' }).click();
  await page.locator('.btn-search').click();
  await expect(page).toHaveURL(/\/client\/tabs\/service-search/);
  const card = page.locator('.provider-card', { hasText: providerName });
  await expect(card).toBeVisible();
  await expectPrivateContactHidden(card);
  await card.click();
  const sheet = page.locator('ion-modal.provider-profile-modal.show-modal');
  await expect(sheet.locator('.pas-name')).toHaveText(providerName);
  return sheet;
}

const actions = ['Reservar', 'Mensaje', 'Contacto'] as const;

for (const action of actions) {
  test(`@ui visitante en ruta de proveedor: ${action} abre registro sin perder reseñas`, async ({ page }) => {
    const { creations, hits } = await prepareGuest(page);
    await page.goto(`/client/provider-info/${providerId}`);
    const surface = page.locator('app-provider-info');
    await expect(surface.locator('.salon-info-screen')).toContainText(providerName);
    await expect(surface.locator('.service-card', { hasText: otherService })).toBeVisible();
    await expectPrivateContactHidden(surface);
    await surface.locator('ion-segment-button[value="reviews"]').click();
    await expect(surface.locator('.review-comment')).toHaveText(reviewText);
    const originalUrl = page.url();
    const navigations: string[] = [];
    page.on('framenavigated', frame => { if (frame === page.mainFrame()) navigations.push(frame.url()); });
    if (action === 'Contacto') {
      await surface.locator('ion-segment-button[value="contact"]').click();
    } else {
      await surface.locator('.bottom-content .content', { hasText: action }).click();
    }
    await expectRegistrationAndClose(page, originalUrl, surface);
    expect(navigations).toEqual([]);
    await expect(surface.locator('.review-comment')).toHaveText(reviewText);
    await expect(surface.locator('.review-comment')).toBeVisible();
    await expectPrivateContactHidden(surface);
    await surface.locator('ion-segment-button[value="profile"]').click();
    await expect(surface.locator('.service-card', { hasText: otherService })).toBeVisible();
    await expectPrivateContactHidden(surface);
    expect(hits).toContain(`/api/v1/providers/${providerId}/detailed`);
    expect(hits).toContain(`/api/v1/reviews/providers/${providerId}/reviews`);
    expect(creations).toEqual([]);
  });

  test(`@ui visitante desde búsqueda: ${action} abre registro y conserva el sheet y reseñas`, async ({ page }) => {
    const { creations, hits } = await prepareGuest(page);
    const sheet = await openSearchSheet(page);
    const surface = sheet.locator('app-provider-action-sheet');
    await expect(surface.locator('.pas-service-card', { hasText: otherService })).toBeVisible();
    await expectPrivateContactHidden(surface);
    await surface.locator('.pas-pill', { hasText: 'Reseñas' }).click();
    await expect(surface.locator('.pas-review-text')).toHaveText(reviewText);
    const originalUrl = page.url();
    const navigations: string[] = [];
    page.on('framenavigated', frame => { if (frame === page.mainFrame()) navigations.push(frame.url()); });
    if (action === 'Contacto') {
      await surface.locator('.pas-pill', { hasText: 'Contacto' }).click();
    } else {
      await surface.locator('.pas-action-bar button', { hasText: action }).click();
    }
    await expectRegistrationAndClose(page, originalUrl, surface);
    expect(navigations).toEqual([]);
    await expect(sheet).toBeVisible();
    await expect(surface.locator('.pas-name')).toHaveText(providerName);
    await expect(surface.locator('.pas-review-text')).toHaveText(reviewText);
    await expect(surface.locator('.pas-review-text')).toBeVisible();
    await expectPrivateContactHidden(surface);
    await surface.locator('.pas-pill', { hasText: 'Perfil y servicios' }).click();
    await expect(surface.locator('.pas-service-card', { hasText: otherService })).toBeVisible();
    await expectPrivateContactHidden(surface);
    expect(hits).toContain('/api/v1/providers/nearby/services');
    expect(hits).toContain(`/api/v1/providers/${providerId}/detailed`);
    expect(hits).toContain(`/api/v1/reviews/providers/${providerId}/reviews`);
    expect(creations).toEqual([]);
  });
}