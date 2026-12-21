import { test, expect } from './support/test';
import { PASSWORD, LOCAL_API, emailOf } from './support/accounts';
import { seed } from './support/seed';
import { sql } from './support/db';

/**
 * Autenticacion, sesion y control de acceso por rol (API real aislada).
 * Cubre AUTH-001, AUTH-003, SEC-001..SEC-006 de e2e/QA_COVERAGE_MATRIX.md.
 */

const DENIED = [401, 403];

test.describe('Registro e autenticacion', () => {
  test('G-003: registro cliente exige datos validos, terminos y protege duplicados', async ({ anonApi }) => {
    const weak = await anonApi.post('/auth/register-client', {
      email: 'weak-register@example.com', password: '123', full_name: 'Registro Debil', terms_accepted: true,
    });
    expect([422, 400]).toContain(weak.status());

    const existing = await anonApi.post('/auth/register-client', {
      email: seed().accounts.client_free.email, password: 'Prueba123!', full_name: 'Duplicado', terms_accepted: true,
    });
    expect([409, 400]).toContain(existing.status());
  });

  test('G-004: registro proveedor valida RUT y campos obligatorios', async ({ anonApi }) => {
    const invalid = await anonApi.post('/auth/register-provider', {
      email: 'provider-invalid@example.com', password: 'Prueba123!', full_name: 'Proveedor Invalido', run: '11.111.111-1', terms_accepted: true,
    });
    expect([422, 400]).toContain(invalid.status());

    const missing = await anonApi.post('/auth/register-provider', { email: 'provider-missing@example.com' });
    expect(missing.status()).toBe(422);
  });

  test('AUTH-004: login invalido excede el umbral y devuelve 429', async ({ anonApi }) => {
    let limited = false;
    for (let i = 0; i < 7; i++) {
      const res = await anonApi.post('/auth/login', {
        username: 'rate-limit-auth@bapp-e2e.dev', password: 'Incorrecta1!', role: 'CLIENT',
      });
      if (res.status() === 429) limited = true;
    }
    expect(limited).toBe(true);
  });
});

test.describe('Autenticacion y sesion', () => {
  test('AUTH-001: login correcto por rol devuelve token, rol e identificadores', async ({ anonApi }) => {
    for (const [key, role] of [
      ['client_free', 'CLIENT'],
      ['provider_free', 'PROVIDER'],
      ['admin', 'ADMIN'],
    ] as const) {
      const res = await anonApi.post('/auth/login', { username: emailOf(key), password: PASSWORD, role });
      expect(res.status(), key).toBe(200);
      const body = await res.json();
      expect(body.access_token, key).toBeTruthy();
      expect(String(body.role).toUpperCase(), key).toBe(role);
    }
  });

  test('AUTH-001: credenciales invalidas y rol equivocado se rechazan', async ({ anonApi }) => {
    const bad = await anonApi.post('/auth/login', { username: emailOf('client_free'), password: 'incorrecta', role: 'CLIENT' });
    expect(DENIED).toContain(bad.status());
    const wrongRole = await anonApi.post('/auth/login', { username: emailOf('client_free'), password: PASSWORD, role: 'PROVIDER' });
    expect(DENIED).toContain(wrongRole.status());
  });

  test('AUTH-001: email sin verificar no inicia sesion (EMAIL_NOT_VERIFIED)', async ({ anonApi }) => {
    const res = await anonApi.post('/auth/login', { username: emailOf('client_unverified'), password: PASSWORD, role: 'CLIENT' });
    expect(res.status()).toBe(403);
    expect(JSON.stringify(await res.json())).toContain('EMAIL_NOT_VERIFIED');
  });

  test('AUTH-003: sin token o con token manipulado el acceso se deniega', async ({ anonApi, request }) => {
    expect(DENIED).toContain((await anonApi.get('/auth/me')).status());
    for (const token of ['basura', 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.firma-invalida']) {
      const res = await request.get(`${LOCAL_API}/auth/me`, { headers: { Authorization: `Bearer ${token}` }, failOnStatusCode: false });
      expect(DENIED, token).toContain(res.status());
    }
  });

  test('AUTH-003: el token valido da acceso a /auth/me con el rol correcto', async ({ apiAs }) => {
    const res = await apiAs('provider_free').get('/auth/me');
    expect(res.status()).toBe(200);
    expect(String((await res.json()).role).toUpperCase()).toBe('PROVIDER');
  });

  test('AUTH-003: logout invalida el token (lista negra)', async ({ anonApi, request }) => {
    const login = await anonApi.post('/auth/login', { username: emailOf('client_idem'), password: PASSWORD, role: 'CLIENT' });
    expect(login.status()).toBe(200);
    const { access_token } = await login.json();
    const headers = { Authorization: `Bearer ${access_token}` };
    expect((await request.get(`${LOCAL_API}/auth/me`, { headers })).status()).toBe(200);
    const out = await request.post(`${LOCAL_API}/auth/logout`, { headers, failOnStatusCode: false });
    expect(out.status()).toBeLessThan(300);
    const after = await request.get(`${LOCAL_API}/auth/me`, { headers, failOnStatusCode: false });
    expect(DENIED).toContain(after.status());
  });
});

test.describe('Control de acceso por rol', () => {
  test('SEC-001: un cliente no puede operar como proveedor', async ({ apiAs }) => {
    const client = apiAs('client_other');
    const s = seed();
    for (const res of [
      await client.get('/providers/me'),
      await client.get('/providers/stats'),
      await client.get('/providers/validation/status'),
    ]) {
      expect(res.status(), res.url()).toBe(403);
    }
    const create = await client.post('/providers/services', {
      servicio: s.main_category_id,
      categoria: s.services[0].id,
      nombre_prestador: 'x',
      direccion: 'x',
      lat: -33.4,
      lng: -70.6,
      id_contacto: client.session.userId,
    });
    expect([403, 404]).toContain(create.status()); // sin perfil de proveedor: nunca se crea
  });

  test('SEC-002: un proveedor no obtiene el perfil de cliente propio', async ({ apiAs }) => {
    const res = await apiAs('provider_free').get('/clients/me');
    expect([...DENIED, 404]).toContain(res.status());
  });

  test('SEC-002: /bookings/client/stats responde 403 a un proveedor (D-05)', async ({ apiAs }) => {
    const res = await apiAs('provider_free').get('/bookings/client/stats');
    expect(res.status()).toBe(403);
  });

  test('SEC-003: un cliente no lee reservas ni transacciones de otro cliente', async ({ apiAs }) => {
    const other = seed().accounts.client_premium;
    const mine = apiAs('client_other');
    const res = await mine.get(`/bookings/client/${other.client_id ?? other.user_id}`);
    // El endpoint ignora el id de la URL y responde con las reservas del propio token: nunca las ajenas.
    expect([200, ...DENIED]).toContain(res.status());
    if (res.status() === 200) {
      const body = await res.json();
      const items = Array.isArray(body) ? body : (body.items ?? []);
      for (const b of items) expect(b.client_id).toBe(mine.session.userId);
    }
    const tx = await apiAs('client_other').get('/transactions/me');
    expect(tx.status()).toBe(200);
    const txBody = await tx.json();
    expect(JSON.stringify(txBody)).not.toContain(emailOf('client_premium'));
  });

  test('SEC-004: el perfil de otro cliente no expone email ni telefono a un cliente ajeno (D-01 corregido)', async ({ apiAs }) => {
    const victim = seed().accounts.client_premium;
    const res = await apiAs('client_other').get(`/clients/${victim.user_id}`);
    if (DENIED.includes(res.status()) || res.status() === 404) return; // acceso denegado: correcto
    expect(res.status()).toBe(200);
    const text = JSON.stringify(await res.json());
    expect(text, 'email del otro cliente').not.toContain(victim.email);
    expect(text, 'telefono del otro cliente').not.toContain(victim.phone ?? '__sin_telefono__');
  });

  test('SEC-005: las rutas de administracion solo responden a ADMIN', async ({ apiAs, anonApi }) => {
    // El router /admin general esta desmontado en api.py (comentado); quedan banned-words y la invalidacion de cache.
    const path = '/admin/banned-words';
    expect(DENIED, 'anonimo').toContain((await anonApi.get(path)).status());
    expect(DENIED, 'cliente').toContain((await apiAs('client_free').get(path)).status());
    expect(DENIED, 'proveedor').toContain((await apiAs('provider_free').get(path)).status());
    expect((await apiAs('admin').get(path)).status()).toBe(200);
    expect(DENIED).toContain((await apiAs('provider_free').post('/categories/cache/invalidate')).status());
    expect((await apiAs('admin').post('/categories/cache/invalidate')).status()).toBe(200);
  });

  test('SEC-005: el router /admin general no esta expuesto', async ({ apiAs }) => {
    for (const p of ['/admin/users', '/admin/transactions', '/admin/pending-validations']) {
      expect((await apiAs('admin').get(p)).status(), p).toBe(404);
    }
  });

  test('SEC-006: /test/* exige autenticacion', async ({ anonApi }) => {
    expect((await anonApi.post('/test/send-email?to_email=a@b.cl')).status()).toBe(401);
  });

  test('SEC-006: /test/* responde 403 a un usuario autenticado que no es ADMIN (D-06)', async ({ apiAs }) => {
    const res = await apiAs('client_free').post('/test/send-email?to_email=a@b.cl');
    expect(res.status()).toBe(403);
  });
});

test.describe('Coberturas varias', () => {
  test('C-011: el listado de transacciones solo contiene las propias y el detalle ajeno se deniega', async ({ apiAs }) => {
    const mine = apiAs('client_premium');
    const mineId = mine.session.userId;
    const list = await mine.get('/transactions/me');
    expect(list.status()).toBe(200);

    const ids = sql(`SELECT id FROM transactions WHERE user_id = ${mineId} ORDER BY id DESC LIMIT 1`).trim();
    if (ids) {
      const own = await mine.get(`/transactions/${ids}`);
      expect([200, 404]).toContain(own.status());
    }

    const otherId = sql(`SELECT id FROM transactions WHERE user_id <> ${mineId} ORDER BY id LIMIT 1`).trim();
    if (otherId) {
      const denied = await mine.get(`/transactions/${otherId}`);
      expect([403, 404]).toContain(denied.status());
    }
  });
});
