import { test, expect, ApiClient } from './support/test';
import { AccountKey } from './support/accounts';
import { HIDDEN, SANTIAGO, seed } from './support/seed';
import { resetDailySearchLimits } from './support/db';

/**
 * Plan gratuito vs premium del cliente y enmascarado de datos de contacto (API real aislada).
 * Cubre C-002, C-003, C-005, C-006, G-009, G-010, M-001..M-006.
 * Cada prueba que consume el contador diario usa una cuenta dedicada (el contador vive en Redis por usuario y dia).
 */

const near = { lat: SANTIAGO.lat, lng: SANTIAGO.lng, radius: 25 };

function serviceIds(n: number): string {
  const ids = seed().services.map((s) => s.id);
  return ids.slice(0, n).join(',');
}

async function searchOne(api: ApiClient, serviceId: number) {
  return api.get(`/providers/nearby/service/${serviceId}`, { params: { ...near } });
}

async function errorCode(res: { json(): Promise<any> }): Promise<string | undefined> {
  const body = await res.json();
  return body?.detail?.code ?? body?.code;
}

test.describe('Limites del plan gratuito del cliente', () => {
  test('C-003: el cliente gratuito agota 3 busquedas diarias y la cuarta devuelve DAILY_SEARCH_LIMIT_REACHED', async ({ apiAs }) => {
    const api = apiAs('client_limit');
    const sid = seed().services[0].id;
    for (let i = 1; i <= 3; i++) {
      expect((await searchOne(api, sid)).status(), `busqueda ${i}`).toBe(200);
    }
    const fourth = await searchOne(api, sid);
    expect(fourth.status()).toBe(403);
    expect(await errorCode(fourth)).toBe('DAILY_SEARCH_LIMIT_REACHED');
    const body = await fourth.json();
    expect(body.detail.upgrade_options).toEqual(expect.arrayContaining(['CLIENT_UNLOCK_7', 'CLIENT_UNLOCK_30']));
  });

  test('C-003: el contador informativo refleja las busquedas del dia y el limite', async ({ apiAs }) => {
    const res = await apiAs('client_limit').get('/users/me/search-stats');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.daily_limit).toBe(3);
    expect(body.searches_today).toBeGreaterThanOrEqual(0);
  });

  test('C-002: el cliente gratuito no puede buscar mas de 3 servicios a la vez (FREE_SERVICE_SELECTION_LIMIT)', async ({ apiAs }) => {
    const api = apiAs('client_free');
    const over = await api.get('/providers/nearby/services', { params: { ...near, service_ids: serviceIds(4) } });
    expect(over.status()).toBe(403);
    expect(await errorCode(over)).toBe('FREE_SERVICE_SELECTION_LIMIT');
    const ok = await api.get('/providers/nearby/services', { params: { ...near, service_ids: serviceIds(3) } });
    expect(ok.status()).toBe(200);
  });

  test('C-005: el cliente premium busca sin limite diario y con mas de 3 servicios', async ({ apiAs }) => {
    const api = apiAs('client_premium');
    for (let i = 0; i < 5; i++) {
      const res = await api.get('/providers/nearby/services', { params: { ...near, service_ids: serviceIds(5) } });
      expect(res.status(), `busqueda premium ${i + 1}`).toBe(200);
    }
    const status = await api.get('/premium/status');
    expect(status.status()).toBe(200);
    expect((await status.json()).is_active).toBe(true);
  });

  test('C-006: con el premium vencido vuelven los limites del plan gratuito', async ({ apiAs }) => {
    const api = apiAs('client_expired');
    const status = await api.get('/premium/status');
    expect((await status.json()).is_active).toBe(false);
    const sid = seed().services[0].id;
    for (let i = 1; i <= 3; i++) expect((await searchOne(api, sid)).status()).toBe(200);
    const fourth = await searchOne(api, sid);
    expect(fourth.status()).toBe(403);
    expect(await errorCode(fourth)).toBe('DAILY_SEARCH_LIMIT_REACHED');
  });

  test('G-009: el invitado (sin sesion) puede buscar proveedores sin limite diario', async ({ anonApi }) => {
    const sid = seed().services[0].id;
    for (let i = 1; i <= 5; i++) {
      expect((await searchOne(anonApi, sid)).status(), `busqueda anonima ${i}`).toBe(200);
    }
  });

  test('G-010: el proveedor no queda sujeto al limite diario de clientes', async ({ apiAs }) => {
    const api = apiAs('provider_free');
    const sid = seed().services[0].id;
    for (let i = 1; i <= 5; i++) expect((await searchOne(api, sid)).status()).toBe(200);
  });

  test('D-07: /providers/nearby y /providers/text-search consumen el mismo limite diario (3) del cliente gratuito', async ({ apiAs }) => {
    resetDailySearchLimits();
    const api = apiAs('client_limit');
    expect((await api.get('/providers/nearby', { params: { ...near } })).status(), 'nearby 1').toBe(200);
    expect((await api.get('/providers/text-search', { params: { q: 'Gasfiteria' } })).status(), 'texto 2').toBe(200);
    expect((await api.get('/providers/nearby', { params: { ...near } })).status(), 'nearby 3').toBe(200);
    const nearby = await api.get('/providers/nearby', { params: { ...near } });
    expect(nearby.status()).toBe(403);
    expect(await errorCode(nearby)).toBe('DAILY_SEARCH_LIMIT_REACHED');
    const text = await api.get('/providers/text-search', { params: { q: 'Gasfiteria' } });
    expect(text.status()).toBe(403);
    expect(await errorCode(text)).toBe('DAILY_SEARCH_LIMIT_REACHED');
  });

  test('D-07: el cliente premium y el invitado buscan por /nearby y texto sin limite', async ({ apiAs, anonApi }) => {
    resetDailySearchLimits();
    for (const api of [apiAs('client_premium'), anonApi]) {
      for (let i = 0; i < 5; i++) {
        expect((await api.get('/providers/nearby', { params: { ...near } })).status()).toBe(200);
        expect((await api.get('/providers/text-search', { params: { q: 'Gasfiteria' } })).status()).toBe(200);
      }
    }
  });

  test('D-08: la busqueda por texto responde 200 (la ruta /text-search no queda tapada por /{provider_id})', async ({ apiAs }) => {
    const res = await apiAs('client_ui').get('/providers/text-search', { params: { q: 'Gasfiteria' } });
    expect(res.status()).toBe(200);
  });
});

const planProviderId = () => seed().accounts.provider_plan.provider_id!;
const planPhone = () => seed().accounts.provider_plan.phone!;
const planEmail = () => seed().accounts.provider_plan.email;

async function detail(api: ApiClient) {
  const res = await api.get(`/providers/${planProviderId()}/detailed`);
  expect(res.status()).toBe(200);
  return res.json();
}

async function fromNearby(api: ApiClient) {
  const res = await api.get('/providers/nearby', { params: { ...near } });
  expect(res.status()).toBe(200);
  const list = (await res.json()) as any[];
  const entry = list.find((p) => p.provider_id === planProviderId());
  expect(entry, 'el proveedor con plan debe aparecer cerca de Santiago').toBeTruthy();
  return entry;
}

test.describe('Enmascarado de datos de contacto', () => {
  // Las busquedas por /nearby cuentan para el limite diario: se reinicia para que estas pruebas no dependan del orden.
  test.beforeEach(() => resetDailySearchLimits());

  const hiddenViewers: AccountKey[] = ['client_free', 'client_expired', 'client_other', 'provider_free'];

  for (const who of hiddenViewers) {
    test(`M-001/M-002: ${who} no ve telefono, correo, direccion ni RUN del proveedor`, async ({ apiAs }) => {
      const d = await detail(apiAs(who));
      expect(d.phone).toBe(HIDDEN);
      expect(d.email).toBe(HIDDEN);
      expect(d.run).toBe(HIDDEN);
      for (const s of d.services) {
        expect(s.phone).toBe(HIDDEN);
        expect(s.address).toBe(HIDDEN);
      }
      const n = await fromNearby(apiAs(who));
      expect(n.phone).toBe(HIDDEN);
      expect(n.address).toBe(HIDDEN);
    });
  }

  test('M-001: el invitado tampoco ve datos de contacto y no hay datos reales en ninguna lista', async ({ anonApi }) => {
    const d = await detail(anonApi);
    expect(JSON.stringify(d)).not.toContain(planPhone());
    expect(JSON.stringify(d)).not.toContain(planEmail());
    const list = await anonApi.get(`/providers/services/${planProviderId()}`);
    expect(list.status()).toBe(200);
    expect(JSON.stringify(await list.json())).not.toContain(planPhone());
    const one = await anonApi.get(`/providers/${planProviderId()}/services/${seed().accounts.provider_plan.service_provider_ids![0]}`);
    expect(one.status()).toBe(200);
    const body = await one.json();
    expect(body.phone).toBe(HIDDEN);
    expect(body.address).toBe(HIDDEN);
  });

  test('M-003: el cliente premium ve telefono, correo y direccion; el RUN sigue oculto', async ({ apiAs }) => {
    const d = await detail(apiAs('client_premium'));
    expect(d.phone).toBe(planPhone());
    expect(d.email).toBe(planEmail());
    expect(d.run).toBe(HIDDEN);
    expect(d.services[0].phone).toBe(planPhone());
    expect(d.services[0].address).not.toBe(HIDDEN);
    const n = await fromNearby(apiAs('client_premium'));
    expect(n.phone).toBe(planPhone());
  });

  test('M-004: el propio proveedor ve todos sus datos, incluido el RUN', async ({ apiAs }) => {
    const d = await detail(apiAs('provider_plan'));
    expect(d.phone).toBe(planPhone());
    expect(d.email).toBe(planEmail());
    expect(d.run).not.toBe(HIDDEN);
  });

  test('M-005: ADMIN ve todos los datos de contacto', async ({ apiAs }) => {
    const d = await detail(apiAs('admin'));
    expect(d.phone).toBe(planPhone());
    expect(d.email).toBe(planEmail());
    expect(d.run).not.toBe(HIDDEN);
  });

  test('M-006: la cache de proximidad no filtra datos reales a quien no corresponde', async ({ apiAs, anonApi }) => {
    const premium = await fromNearby(apiAs('client_premium'));
    expect(premium.phone).toBe(planPhone());
    const anon = await fromNearby(anonApi);
    expect(anon.phone).toBe(HIDDEN);
    expect(anon.address).toBe(HIDDEN);
    const premiumAgain = await fromNearby(apiAs('client_premium'));
    expect(premiumAgain.phone).toBe(planPhone());
  });

  test('M-006: la respuesta publica nunca contiene el telefono real aunque la consulte antes un premium', async ({ apiAs, anonApi }) => {
    await fromNearby(apiAs('admin'));
    const res = await anonApi.get('/providers/nearby', { params: { ...near } });
    expect(JSON.stringify(await res.json())).not.toContain(planPhone());
  });
});
