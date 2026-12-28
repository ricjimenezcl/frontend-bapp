import { expect, Page, test } from '@playwright/test';

const categoryId = 71;
const subcategoryId = 72;
const serviceId = 73;
const addressResult = {
  text: 'Av. Providencia',
  address: '123',
  place_name: 'Av. Providencia 123, Providencia, Santiago, Chile',
  center: [-70.61, -33.42],
  place_type: ['address'],
};

async function prepareGuestProvider(page: Page, role: 'provider' | 'client' = 'provider') {
  const requests: string[] = [];
  await page.addInitScript(guestRole => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('bapp_user_role', guestRole);
    localStorage.setItem('bapp_welcome_seen', '1');
    sessionStorage.setItem('bapp_tab_onboarding_seen', '1');
  }, role);

  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/\/$/, '');
    if (url.hostname === 'nominatim.openstreetmap.org' && path === '/reverse') {
      return route.fulfill({ json: { display_name: addressResult.place_name, address: { road: 'Av. Providencia', house_number: '123', municipality: 'Providencia', city: 'Santiago' } } });
    }
    if (url.hostname === 'photon.komoot.io') {
      return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { features: [{ properties: { name: 'Av. Providencia', city: 'Providencia', country: 'Chile' }, geometry: { coordinates: [-70.61, -33.42] } }] } });
    }
    if (path.startsWith('/api/v1/')) {
      const cors = { 'access-control-allow-origin': request.headers()['origin'] || '*', 'access-control-allow-credentials': 'true', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': request.headers()['access-control-request-headers'] || '*' };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      requests.push(`${request.method()} ${path}`);
      if (request.method() === 'POST' && path === '/api/v1/providers/services') {
        return route.fulfill({ status: 403, json: { detail: 'La prueba no permite crear servicios' } });
      }
      if (request.method() === 'POST' && path === '/api/v1/content-filter/validate') {
        return route.fulfill({ json: { blocked: false, flagged: false } });
      }
      if (request.method() !== 'GET') return route.fulfill({ status: 403, json: { detail: 'Método no simulado' } });
      if (path === `/api/v1/categories/main-categories/${categoryId}/subcategories`) {
        return route.fulfill({ json: [{ id: subcategoryId, name: 'Reparaciones', main_category_id: categoryId }] });
      }
      if (path === `/api/v1/categories/subcategories/${subcategoryId}/services`) {
        return route.fulfill({ json: [{ id: serviceId, service_category_id: serviceId, name: 'Gasfitería' }] });
      }
      if (path === '/api/v1/categories/main-categories') {
        return route.fulfill({ json: [{ id: categoryId, name: 'Hogar', is_active: true }] });
      }
      if (path === '/api/v1/categories/services' || path === '/api/v1/providers/nearby/services') {
        return route.fulfill({ json: [] });
      }
      if (path === '/api/v1/providers/geocoding/search') {
        return route.fulfill({ headers: cors, json: { results: [addressResult] } });
      }
      return route.fulfill({ status: 404, json: { detail: 'API no simulada' } });
    }
    if (url.origin === new URL(test.info().project.use.baseURL as string).origin) return route.continue();
    return route.abort();
  });
  return requests;
}

test('@ui invitado proveedor: panel accesible y alta protegida solo al guardar', async ({ page }) => {
  const requests = await prepareGuestProvider(page);
  await page.goto('/provider/tabs/home');
  await expect(page.locator('.ph-guest-card')).toContainText('Regístrate para ofrecer tus servicios');
  await page.locator('.ph-guest-card').getByRole('button', { name: 'Probar agregar un servicio' }).click();

  const addModal = page.locator('ion-modal.provider-add-service-modal.show-modal');
  await expect(addModal).toBeVisible();
  await expect(addModal.locator('.as-topbar-title')).toHaveText('Agregar servicio');
  await expect(addModal.locator('.as-gate')).toHaveCount(0);

  await addModal.locator('ion-select[formControlName="servicio"]').click();
  await page.getByRole('button', { name: 'Hogar' }).click();
  await addModal.locator('ion-select[formControlName="subcategoria"]').click();
  await page.getByRole('button', { name: 'Reparaciones' }).click();
  await addModal.locator('ion-select[formControlName="categoria"]').click();
  await page.getByRole('button', { name: 'Gasfitería' }).click();
  await expect(page.locator('ion-action-sheet')).toHaveCount(0);

  await addModal.locator('ion-input[formControlName="nombre_prestador"] input').fill('Gasfitería de prueba');
  await addModal.locator('ion-input[formControlName="fono"] input').fill('+56 9 1234 5678');
  const addressInput = addModal.locator('ion-input[formControlName="direccion"] input');
  await addressInput.fill('Providencia 123');
  await expect.poll(() => requests.filter(request => request.includes('/providers/geocoding/search')).length, { message: 'El input debe solicitar sugerencias al backend' }).toBeGreaterThan(0);
  await expect(addModal.locator('.as-suggestion-item').first()).toBeVisible({ timeout: 8_000 });
  await addressInput.fill('Pr');
  await expect(addModal.locator('.as-suggestion-item')).toHaveCount(0);
  await addressInput.fill('Providencia 123');
  await expect(addModal.locator('.as-suggestion-item').first()).toBeVisible();
  await addModal.locator('.as-suggestion-item').first().click();
  await addModal.getByRole('button', { name: 'Crear servicio' }).click();

  const authModal = page.locator('ion-modal.access-auth-modal.show-modal');
  await expect(authModal).toBeVisible();
  await expect(authModal.locator('.bm-provider-name')).toHaveText('Registra tu perfil proveedor');
  expect(requests.filter(request => request === 'POST /api/v1/providers/services')).toEqual([]);
});

test('@ui zona de búsqueda móvil: las sugerencias aceptan coordenadas del geocodificador', async ({ page }) => {
  const requests = await prepareGuestProvider(page);
  await page.goto('/client/categories');
  await page.locator('.location-pill').click();
  await page.locator('#mc-location-input').fill('Providencia');
  await expect(page.locator('.loc-result-item').first()).toContainText('Providencia');
  await page.locator('.loc-result-item').first().click();
  await expect(page.locator('.loc-dropdown')).toHaveCount(0);
  await expect(page.locator('.location-pill')).toContainText(addressResult.place_name);

  const selected = await page.locator('app-main-categories').evaluate(element => {
    const component = (window as any).ng.getComponent(element);
    return component.stateService.getAlternateLocation();
  });
  expect(selected).toMatchObject({ latitude: -33.42, longitude: -70.61, address: addressResult.place_name });
  expect(requests).toContain('GET /api/v1/providers/geocoding/search');
});

test('@ui autocompletado móvil inicia al cuarto carácter y usa sugerencias aproximadas', async ({ page }) => {
  await prepareGuestProvider(page, 'client');
  await page.route('**/api/v1/providers/geocoding/search**', route => route.fulfill({
    status: 200,
    headers: { 'access-control-allow-origin': '*', 'access-control-allow-credentials': 'true' },
    json: { results: [] },
  }));
  const geocodingRequests: string[] = [];
  page.on('request', request => {
    if (request.url().includes('/providers/geocoding/search')) geocodingRequests.push(request.url());
  });
  await page.goto('/client/categories');
  await page.locator('.location-pill').click();
  const input = page.locator('#mc-location-input');
  await input.fill('Pro');
  await page.waitForTimeout(600);
  expect(geocodingRequests).toHaveLength(0);
  await expect(page.locator('.loc-result-item')).toHaveCount(0);
  const fallbackRequest = page.waitForRequest(request => request.url().includes('photon.komoot.io/api/'));
  await input.fill('Prov');
  await fallbackRequest;
  expect(new URL(geocodingRequests[0]).searchParams.get('q')).toBe('Prov');
  await expect(page.locator('.loc-result-item').first()).toContainText('Providencia');
  await input.fill('Pr');
  await expect(page.locator('.loc-result-item')).toHaveCount(0);
});

test('@ui zona elegida en mapa permanece visible en categorías y resultados', async ({ page }) => {
  const requests = await prepareGuestProvider(page, 'client');
  await page.context().grantPermissions(['geolocation']);
  await page.context().setGeolocation({ latitude: -33.42, longitude: -70.61 });
  await page.goto('/client/categories');
  await expect(page.locator('.map-picker-btn')).toHaveCount(0);
  await page.locator('.location-pill').click();
  await expect(page.locator('#mc-location-input')).toBeVisible();
  await page.locator('.map-picker-btn').click();
  const picker = page.locator('app-map-picker');
  await expect(picker.locator('.address-card')).toContainText('Av. Providencia 123, Providencia, Santiago');
  await picker.locator('ion-button', { hasText: 'Confirmar' }).click();
  await expect(page.locator('.location-pill')).toContainText('Av. Providencia 123, Providencia, Santiago');

  await page.locator('.category-card', { hasText: 'Hogar' }).click();
  await page.locator('.category-card', { hasText: 'Reparaciones' }).click();
  await page.locator('.service-item', { hasText: 'Gasfitería' }).click();
  await page.locator('.btn-search').click();
  await expect(page).toHaveURL(/\/client\/tabs\/service-search/);
  await expect(page.locator('app-service-search .location-bar')).toContainText('Av. Providencia 123, Providencia, Santiago');
  await expect.poll(() => requests.includes('GET /api/v1/providers/nearby/services')).toBe(true);
});

test('@ui autocompletado móvil descarta consultas antiguas al escribir y borrar', async ({ page }) => {
  await prepareGuestProvider(page, 'client');
  await page.route('**/api/v1/providers/geocoding/search**', async route => {
    const query = new URL(route.request().url()).searchParams.get('q');
    if (query === 'Providencia') await new Promise(resolve => setTimeout(resolve, 1200));
    const result = query === 'Providencia' ? addressResult : { ...addressResult, text: 'Ñuñoa', place_name: 'Ñuñoa, Santiago', center: [-70.6, -33.46] };
    await route.fulfill({ headers: { 'access-control-allow-origin': '*', 'access-control-allow-credentials': 'true' }, json: { results: [result] } }).catch(() => {});
  });
  await page.goto('/client/categories');
  await page.locator('.location-pill').click();
  const input = page.locator('#mc-location-input');
  const oldRequest = page.waitForRequest(request => request.url().includes('/providers/geocoding/search') && new URL(request.url()).searchParams.get('q') === 'Providencia');
  await input.fill('Providencia');
  await oldRequest;
  await input.fill('Ñuñoa');
  await expect(page.locator('.loc-result-item').first()).toContainText('Ñuñoa');
  await page.waitForTimeout(1400);
  await expect(page.locator('.loc-result-item').first()).toContainText('Ñuñoa');
  await input.fill('Ñu');
  await expect(page.locator('.loc-result-item')).toHaveCount(0);
});
