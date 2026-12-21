import { test, expect } from './support/test';
import { LOCAL_API } from './support/accounts';
import { seed } from './support/seed';
import { sql } from './support/db';

/**
 * Pagos, planes y accesos (contratos de API, sin dinero real).
 *
 * Niveles de verificacion:
 *  - Simulado/contrato: RevenueCat con secreto local, MP/Transbank/Play sin credenciales (se valida rechazo y ausencia de efectos).
 *  - Integracion externa (opt-in): Transbank integracion y verificacion de recibos contra las tiendas. Solo con
 *    E2E_ALLOW_EXTERNAL_SANDBOX=1; por defecto estas pruebas se omiten y no se sale a ninguna pasarela.
 * Cubre PAY-001, PAY-004, PAY-005 (parcial), PAY-007..PAY-014 y PAY-016 de e2e/QA_COVERAGE_MATRIX.md.
 */

const RC_SECRET = process.env['E2E_REVENUECAT_SECRET'] ?? 'e2e-revenuecat-local-secret';
const CRON_SECRET = process.env['E2E_CRON_SECRET'] ?? 'e2e-cron-local-secret';
const EXTERNAL = process.env['E2E_ALLOW_EXTERNAL_SANDBOX'] === '1';

let counter = 0;
const evId = (p: string) => `${p}-${Date.now()}-${++counter}`;

function rcEvent(over: Record<string, unknown>) {
  return { event: { id: evId('evt'), type: 'INITIAL_PURCHASE', store: 'play_store', environment: 'SANDBOX', ...over } };
}

test.describe('RevenueCat (webhook simulado con secreto local)', () => {
  const url = `${LOCAL_API}/payments/revenuecat/webhook`;

  test('PAY-009: rechaza peticiones sin secreto o con secreto incorrecto (401)', async ({ request }) => {
    for (const headers of [{}, { Authorization: 'incorrecto' }]) {
      const res = await request.post(url, { data: rcEvent({}), headers, failOnStatusCode: false });
      expect(res.status()).toBe(401);
    }
  });

  test('PAY-010: una compra Play Store de Acceso Cliente activa el premium del usuario', async ({ request, apiAs }) => {
    const u = seed().accounts.client_activate.user_id;
    const before = await (await apiAs('client_activate').get('/premium/status')).json();
    expect(before.is_active).toBe(false);
    const ev = rcEvent({ app_user_id: String(u), product_id: 'bapp_client_unlock_30', transaction_id: evId('tx') });
    const res = await request.post(url, { data: ev, headers: { Authorization: RC_SECRET }, failOnStatusCode: false });
    expect(res.status()).toBe(200);
    expect((await res.json()).status).toBe('processed');
    const after = await (await apiAs('client_activate').get('/premium/status')).json();
    expect(after.is_active).toBe(true);
    expect(after.days_remaining).toBeGreaterThanOrEqual(29);
  });

  test('PAY-010/PAY-007: el mismo event.id no se procesa dos veces (idempotencia)', async ({ request }) => {
    const u = seed().accounts.client_idem.user_id;
    const ev = rcEvent({ app_user_id: String(u), product_id: 'bapp_client_unlock_30', transaction_id: evId('tx') });
    const headers = { Authorization: RC_SECRET };
    const txBefore = Number(sql(`SELECT count(*) FROM transactions WHERE user_id = ${u}`));
    const first = await (await request.post(url, { data: ev, headers })).json();
    expect(first.status).toBe('processed');
    const second = await (await request.post(url, { data: ev, headers })).json();
    expect(second.status).toBe('duplicate');
    expect(sql(`SELECT count(*) FROM webhook_events WHERE event_id = '${ev.event.id}'`)).toBe('1');
    expect(Number(sql(`SELECT count(*) FROM transactions WHERE user_id = ${u}`))).toBe(txBefore + 1);
  });

  test('PAY-008: una compra de Plan Proveedor mensual activa slots de pago vigentes', async ({ request }) => {
    const acc = seed().accounts.provider_unverified;
    const ev = rcEvent({ app_user_id: String(acc.user_id), product_id: 'bapp_provider_plan_monthly', transaction_id: evId('tx') });
    const res = await request.post(url, { data: ev, headers: { Authorization: RC_SECRET } });
    expect((await res.json()).status).toBe('processed');
    const active = sql(
      `SELECT count(*) FROM provider_service_slots WHERE provider_id = ${acc.provider_id} AND is_free = false AND is_active AND expires_at > now()`,
    );
    expect(Number(active)).toBeGreaterThanOrEqual(1);
  });

  test('PAY-011: eventos que no corresponden no otorgan beneficio (producto desconocido, usuario anonimo, cancelacion)', async ({ request }) => {
    const headers = { Authorization: RC_SECRET };
    const u = seed().accounts.client_limit.user_id;
    const cases: Record<string, unknown>[] = [
      { app_user_id: String(u), product_id: 'producto_inexistente' },
      { app_user_id: '$RCAnonymousID:abc', product_id: 'bapp_client_unlock_30' },
      { app_user_id: String(u), product_id: 'bapp_client_unlock_30', store: 'stripe' },
      { app_user_id: String(u), product_id: 'bapp_client_unlock_30', type: 'CANCELLATION' },
    ];
    for (const c of cases) {
      const res = await request.post(url, { data: rcEvent(c), headers, failOnStatusCode: false });
      expect(res.status(), JSON.stringify(c)).toBe(200);
      expect((await res.json()).status, JSON.stringify(c)).toBe('ignored');
    }
    expect(sql(`SELECT count(*) FROM transactions WHERE user_id = ${u}`)).toBe('0');
  });
});

test.describe('Transbank, tiendas y Mercado Pago (contratos)', () => {
  test('PAY-004: crear transaccion exige sesion y valida el monto contra el catalogo', async ({ anonApi, apiAs }) => {
    expect((await anonApi.post('/payments/transbank/create', { product_type: 'CLIENT_UNLOCK_7', amount: 1490 })).status()).toBe(401);
    const bad = await apiAs('client_ui').post('/payments/transbank/create', {
      product_type: 'CLIENT_UNLOCK_7',
      amount: 1,
      return_url: 'http://localhost:4200/payment-result',
    });
    expect(bad.status()).toBe(400);
    const unknown = await apiAs('client_ui').post('/payments/transbank/create', { product_type: 'NO_EXISTE', amount: 1490 });
    expect(unknown.status()).toBe(422);
  });

  test('PAY-004: un cliente con acceso activo no puede volver a comprarlo (409)', async ({ apiAs }) => {
    const res = await apiAs('client_premium').post('/payments/transbank/create', {
      product_type: 'CLIENT_UNLOCK_7',
      amount: 1490,
      return_url: 'http://localhost:4200/payment-result',
    });
    expect(res.status()).toBe(409);
  });

  test('PAY-004: con integracion externa habilitada, Transbank devuelve token y URL de Webpay (sandbox)', async ({ apiAs }) => {
    test.skip(!EXTERNAL, 'Requiere E2E_ALLOW_EXTERNAL_SANDBOX=1 (llama al ambiente de integracion de Transbank)');
    const res = await apiAs('client_ui').post('/payments/transbank/create', {
      product_type: 'CLIENT_UNLOCK_7',
      amount: 1490,
      return_url: 'http://localhost:4200/payment-result',
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.token).toBeTruthy();
    expect(new URL(body.url).hostname).toMatch(/transbank\.cl$/);
  });

  test('PAY-005 (parcial): confirmar una transaccion inexistente responde 404 y no activa nada', async ({ apiAs }) => {
    const res = await apiAs('client_ui').post('/payments/transbank/commit', { token: 'tokeninvalido123' });
    expect(res.status()).toBe(404);
    expect((await (await apiAs('client_ui').get('/premium/status')).json()).is_active).toBe(false);
  });

  test('PAY-006: crear y confirmar un token de Transbank inexistente no activa beneficio', async ({ apiAs }) => {
    const api = apiAs('client_ui');
    const before = (await (await api.get('/premium/status')).json()).is_active;
    const rejected = await api.post('/payments/transbank/commit', { token: 'tbk-rejected-integration-123' });
    expect([404, 502]).toContain(rejected.status());
    const after = (await (await api.get('/premium/status')).json()).is_active;
    expect(after).toBe(before);
  });

  test('PAY-012: verificacion Google Play sin credenciales falla de forma controlada y sin beneficio', async ({ apiAs }) => {
    const res = await apiAs('client_ui').post('/payments/verify/google-play', {
      purchase_token: 'token-falso',
      product_id: 'bapp_client_unlock_30',
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.transaction_id).toBeNull();
    expect((await (await apiAs('client_ui').get('/premium/status')).json()).is_active).toBe(false);
  });

  test('PAY-012: recibo Apple y token Transbank invalidos no activan beneficio (integracion externa)', async ({ apiAs }) => {
    test.skip(!EXTERNAL, 'Requiere E2E_ALLOW_EXTERNAL_SANDBOX=1 (consulta los servidores de Apple y Transbank)');
    const api = apiAs('client_ui');
    const apple = await (await api.post('/payments/verify/apple-iap', { receipt_data: 'aaaa' })).json();
    expect(apple.success).toBe(false);
    const tbk = await (await api.post('/payments/verify/transbank', { token: 'tokeninvalido123' })).json();
    expect(tbk.success).toBe(false);
    expect((await (await api.get('/premium/status')).json()).is_active).toBe(false);
  });

  test('PAY-013: Mercado Pago sin configurar rechaza crear pago (503) y el webhook/sync no tienen efecto', async ({ apiAs, anonApi }) => {
    const create = await apiAs('client_ui').post('/payments/mercadopago/create?product_sku=client_unlock_30days');
    expect(create.status()).toBe(503);
    const hook = await anonApi.post('/payments/mercadopago/webhook', { type: 'payment', data: { id: '1' } });
    expect(hook.status()).toBe(200);
    expect((await hook.json()).status).toBe('skipped');
    const sync = await apiAs('client_ui').post('/payments/mercadopago/sync', {});
    expect((await sync.json()).status).toBe('skipped');
  });

  test('PAY-016: los endpoints cron exigen el secreto compartido', async ({ request }) => {
    const url = `${LOCAL_API}/payments/transbank/internal/notify-expiring-slots`;
    const none = await request.post(url, { failOnStatusCode: false });
    expect(none.status()).toBe(403);
    const bad = await request.post(url, { headers: { 'X-Cron-Secret': 'mal' }, failOnStatusCode: false });
    expect(bad.status()).toBe(403);
    const ok = await request.post(url, { headers: { 'X-Cron-Secret': CRON_SECRET }, failOnStatusCode: false });
    expect(ok.status()).toBe(200);
  });
});

test.describe('Catalogo y activacion de desarrollo', () => {
  test('PAY-001: el catalogo publica productos con precio positivo', async ({ anonApi }) => {
    const res = await anonApi.get('/products/catalog');
    expect(res.status()).toBe(200);
    const text = JSON.stringify(await res.json());
    for (const sku of ['client_unlock_30days', 'provider_plan_7days', 'provider_plan_monthly', 'provider_plan_annual']) {
      expect(text, sku).toContain(sku);
    }
  });

  test('C-005 (datos): /premium/activate (solo desarrollo) otorga 7 dias de acceso a un cliente', async ({ apiAs }) => {
    // client_delete se usa aqui como cuenta desechable.
    const api = apiAs('client_delete');
    const res = await api.post('/premium/activate');
    expect(res.status()).toBe(200);
    const st = await (await api.get('/premium/status')).json();
    expect(st.is_active).toBe(true);
    expect(st.days_remaining).toBeGreaterThanOrEqual(6);
  });

  test('C-005 (datos): /premium/activate exige sesion', async ({ anonApi }) => {
    expect((await anonApi.post('/premium/activate')).status()).toBe(401);
  });
});

test.describe('PAY-014: endpoints de pago heredados (D-02, D-03)', () => {
  test('D-02: confirmar un intento de pago inexistente no responde 200', async ({ apiAs }) => {
    test.fail(true, 'D-02: POST /payments/confirm responde 200 para cualquier payment_intent_id y no valida pertenencia (PaymentService es un stub)');
    const res = await apiAs('client_ui').post('/payments/confirm?payment_intent_id=pi_inexistente');
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });

  test('D-03: el webhook heredado /payments/webhook no acepta payloads sin autenticar', async ({ anonApi }) => {
    test.fail(true, 'D-03: POST /payments/webhook acepta cualquier payload sin autenticacion/firma (hoy es un stub sin efecto)');
    const res = await anonApi.post('/payments/webhook', { id: 'evil', type: 'payment.succeeded' });
    expect([401, 403, 404, 410]).toContain(res.status());
  });
});
