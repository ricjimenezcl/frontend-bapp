import { expect, Page, test } from '@playwright/test';

const categoryId = 31;
const subcategoryId = 32;
const serviceId = 41;
const providerId = 941;
const serviceName = 'Carpintería Avatar E2E';
const providerName = 'Proveedor Avatar E2E';
const defaultAvatar = 'https://res.cloudinary.com/dghwotofx/image/upload/v1769918403/default-avatar_e2c4t0.png';
const urlAvatar = 'https://images.example.test/provider-avatar.png';
// PNG de un píxel, utilizado tanto en las respuestas de imágenes como en base64.
const pixelBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';
const pixel = Buffer.from(pixelBase64, 'base64');

type AvatarCase = { label: string; avatar?: string | null; expected: string };
const cases: AvatarCase[] = [
  { label: 'null', avatar: null, expected: defaultAvatar },
  { label: 'vacío', avatar: '', expected: defaultAvatar },
  { label: 'omitido', expected: defaultAvatar },
  { label: 'solo espacios', avatar: ' \t\n ', expected: defaultAvatar },
  { label: 'URL válida', avatar: urlAvatar, expected: urlAvatar },
  { label: 'base64 crudo', avatar: pixelBase64, expected: `data:image/jpeg;base64,${pixelBase64}` },
  { label: 'data URL', avatar: `data:image/png;base64,${pixelBase64}`, expected: `data:image/png;base64,${pixelBase64}` },
];

function makeProvider(id: number, name: string, avatar: AvatarCase): Record<string, unknown> {
  return {
    id,
    service_provider_id: id,
    provider_id: id,
    service_id: serviceId,
    business_name: name,
    description: 'Servicio de prueba aislado',
    hourly_rate: 15000,
    latitude: -33.4489,
    longitude: -70.6693,
    ...(Object.prototype.hasOwnProperty.call(avatar, 'avatar') ? { avatar: avatar.avatar } : {}),
  };
}

async function prepare(page: Page, providers: Record<string, unknown>[], authenticated = false) {
  const searchUrls: string[] = [];
  const imageUrls: string[] = [];
  await page.context().grantPermissions(['geolocation']);
  await page.context().setGeolocation({ latitude: -33.4489, longitude: -70.6693 });
  await page.addInitScript(({ authenticated }) => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('bapp_user_role', 'client');
    localStorage.setItem('bapp_welcome_seen', '1');
    sessionStorage.setItem('bapp_tab_onboarding_seen', '1');
    if (authenticated) {
      localStorage.setItem('token', 'token-simulado');
      localStorage.setItem('user_data', JSON.stringify({ id: 1, user_id: 1, client_id: 1, email: 'cliente@example.test', role: 'CLIENT', access_token: 'token-simulado', terms_accepted: true }));
    }
  }, { authenticated });

  // Solo se permite la app local; ninguna API, imagen o recurso externo sale a la red.
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/\/$/, '');
    if (path.startsWith('/api/v1/')) {
      if (request.method() !== 'GET') return route.fulfill({ status: 403, json: { detail: 'Método no simulado' } });
      let body: unknown;
      if (path === '/api/v1/categories/main-categories') {
        body = [{ id: categoryId, name: 'Hogar Avatar E2E', icon: 'home', is_active: true }];
      } else if (path === `/api/v1/categories/main-categories/${categoryId}/subcategories`) {
        body = [{ id: subcategoryId, name: 'Reparaciones Avatar E2E', icon: 'construct', main_category_id: categoryId }];
      } else if (path === `/api/v1/categories/subcategories/${subcategoryId}/services`) {
        body = [{ id: serviceId, service_category_id: serviceId, name: serviceName }];
      } else if (path === '/api/v1/categories/services') {
        body = [{ id: serviceId, name: serviceName, main_category_id: categoryId }];
      } else if (path === '/api/v1/providers/nearby/services') {
        searchUrls.push(request.url());
        body = providers;
      } else if (path === '/api/v1/transactions/me') {
        body = [];
      } else if (path === '/api/v1/users/me/search-stats') {
        body = { searches_today: 0, daily_limit: 3 };
      } else if (path === `/api/v1/providers/${providerId}/detailed`) {
        body = { id: providerId, services: [providers[0]] };
      } else if (path === `/api/v1/reviews/providers/${providerId}/reviews` || path === `/api/v1/working-hours/provider/${providerId}`) {
        body = [];
      } else {
        return route.fulfill({ status: 404, json: { detail: 'API no simulada' } });
      }
      return route.fulfill({ json: body });
    }
    if (request.resourceType() === 'image') {
      imageUrls.push(request.url());
      return route.fulfill({ status: 200, contentType: 'image/png', body: pixel });
    }
    const baseOrigin = new URL(test.info().project.use.baseURL as string).origin;
    if (url.origin === baseOrigin) return route.continue();
    return route.abort();
  });
  return { searchUrls, imageUrls };
}

async function search(page: Page, searchUrls: string[]) {
  await page.goto('/client/categories');
  await page.locator('.category-card', { hasText: 'Hogar Avatar E2E' }).click();
  await page.locator('.category-card', { hasText: 'Reparaciones Avatar E2E' }).click();
  const selected = page.locator('.service-item', { hasText: serviceName });
  await expect(selected).toHaveAttribute('aria-pressed', 'false');
  await selected.click();
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.selection-summary')).toContainText('1 servicio seleccionado');
  await page.locator('.btn-search').click();
  await expect(page).toHaveURL(/\/client\/tabs\/service-search/);
  await expect.poll(() => searchUrls.length).toBeGreaterThan(0);
  expect(new URL(searchUrls[0]).searchParams.get('service_ids')).toBe(String(serviceId));
}

for (const avatarCase of cases) {
  test(`@ui lista búsqueda: avatar ${avatarCase.label}`, async ({ page }) => {
    const { searchUrls, imageUrls } = await prepare(page, [makeProvider(providerId, providerName, avatarCase)]);
    await search(page, searchUrls);
    const card = page.locator('.provider-card', { hasText: providerName });
    await expect(card).toBeVisible();
    await expect(card).not.toHaveClass(/provider-locked/);
    await expect(card.locator('.service-tag')).toHaveText(serviceName);
    await expect(card.locator('.provider-desc')).toHaveText('Servicio de prueba aislado');
    const image = card.locator('img.provider-avatar');
    await expect(image).toHaveAttribute('src', avatarCase.expected);
    await expect(image).toHaveAttribute('alt', providerName);
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    if (avatarCase.expected.startsWith('http')) expect(imageUrls).toContain(avatarCase.expected);

    const listUrl = page.url();
    await card.click();
    const sheet = page.locator('ion-modal.provider-profile-modal.show-modal');
    await expect(sheet.locator('.pas-name')).toHaveText(providerName);
    await expect(page).toHaveURL(listUrl);
    await expect(card).toHaveCount(1);
    await sheet.locator('.pas-back-btn').click();
    await expect(sheet).toHaveCount(0);
    await expect(page).toHaveURL(listUrl);
    await expect(card).toBeVisible();
    await expect(image).toHaveAttribute('src', avatarCase.expected);
  });
}

test('@ui lista búsqueda: proveedor bloqueado oculta su avatar y conserva el acceso premium', async ({ page }) => {
  const providers = Array.from({ length: 5 }, (_, index) =>
    makeProvider(providerId + index, `Proveedor libre ${index + 1}`, { label: 'sin avatar', avatar: null, expected: defaultAvatar }),
  );
  providers.push(makeProvider(providerId + 5, 'Proveedor privado bloqueado', { label: 'privado', avatar: urlAvatar, expected: urlAvatar }));
  const { searchUrls, imageUrls } = await prepare(page, providers, true);
  await search(page, searchUrls);
  const cards = page.locator('.provider-card');
  await expect(cards).toHaveCount(6);
  await expect(cards.nth(4)).not.toHaveClass(/provider-locked/);
  const locked = cards.nth(5);
  await expect(locked).toHaveClass(/provider-locked/);
  await expect(locked.locator('.provider-name')).toHaveText('Proveedor Premium');
  await expect(locked.locator('.lock-overlay')).toBeVisible();
  await expect(locked).not.toContainText('Proveedor privado bloqueado');
  await expect(locked.locator('.provider-avatar')).toHaveAttribute('src', 'assets/images/default-avatar.png');
  await expect(locked.locator('.provider-avatar')).toHaveAttribute('alt', 'Proveedor Premium');
  await expect.poll(() => locked.locator('.provider-avatar').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  expect(imageUrls).not.toContain(urlAvatar);
  const listUrl = page.url();
  await locked.click();
  await expect(page.locator('ion-alert')).toContainText('Acceso premium');
  await expect(page).toHaveURL(listUrl);
  await expect(locked).toHaveCount(1);
  expect(imageUrls).not.toContain(urlAvatar);
});