import { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/test';
import { seed } from './support/seed';
import { AccountKey } from './support/accounts';

/**
 * UI por rol, plan y pagos (navegador real contra backend aislado).
 * Cubre C-001, C-005, C-006, M-007, PAY-002, PAY-003 (parcial), PAY-015, P-001, P-002, P-004, FRM-001,
 * NET-001..003, NAT-002 y A11Y-002 de e2e/QA_COVERAGE_MATRIX.md.
 * Ninguna prueba de este archivo muta el estado sembrado.
 */

const PAYMENT_URL = /^https:\/\/([\w-]+\.)*bappsearch\.com\//;

/** Captura la URL de la pasarela web a la que la app navega al comprar (la peticion queda simulada). */
async function captureCheckout(page: Page, trigger: () => Promise<void>): Promise<URL> {
  const req = page.waitForRequest((r) => PAYMENT_URL.test(r.url()), { timeout: 10_000 });
  await trigger();
  return new URL((await req).url());
}

const providerId = () => seed().accounts.provider_plan.provider_id!;

test.describe('Cliente: sesion y plan reflejado en la UI', () => {
  test('C-001 @ui: la sesion persiste tras recargar y el perfil muestra datos propios', async ({ page, signIn }) => {
    const s = await signIn('client_ui');
    await page.goto('/client/tabs/profile');
    await expect(page.getByText(s.email).first()).toBeVisible();
    await page.reload();
    await expect(page).toHaveURL(/\/client\/tabs\/profile/);
    await expect(page.getByText(s.email).first()).toBeVisible();
  });

  const plans: { key: AccountKey; label: string; home: RegExp; absent?: RegExp; purchases: RegExp }[] = [
    { key: 'client_free', label: 'gratuito', home: /Cuenta Gratuita/, purchases: /No tienes compras/ },
    { key: 'client_premium', label: 'premium activo', home: /Plan activo: Acceso Cliente 30/, absent: /Desbloquear acceso 7/, purchases: /Activo/ },
    { key: 'client_expired', label: 'premium vencido', home: /Cuenta Gratuita/, absent: /Plan activo/, purchases: /Beneficio expirado/ },
  ];
  for (const p of plans) {
    test(`C-005/C-006/PAY-015 @ui: home y compras reflejan el plan (${p.label})`, async ({ page, signIn }) => {
      await signIn(p.key);
      await page.goto('/client/tabs/home');
      await expect(page.locator('ion-content').first()).toContainText(p.home);
      if (p.absent) await expect(page.locator('ion-content').first()).not.toContainText(p.absent);
      await page.goto('/transactions');
      await expect(page.locator('ion-content').first()).toContainText(p.purchases);
    });
  }

  test('C-005/M-007: el plan de la UI coincide con el estado que reporta el backend', async ({ apiAs }) => {
    expect((await (await apiAs('client_free').get('/premium/status')).json()).is_active).toBe(false);
    expect((await (await apiAs('client_premium').get('/premium/status')).json()).is_active).toBe(true);
    expect((await (await apiAs('client_expired').get('/premium/status')).json()).is_active).toBe(false);
  });

  test('M-007 @ui: cliente gratuito ve el contacto oculto; el premium ve la direccion', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto(`/client/provider-info/${providerId()}`);
    const content = page.locator('ion-content').first();
    await expect(content).toContainText('Carpinteria Proveedor Con Plan');
    await expect(content).toContainText('Oculto');
    await expect(content).not.toContainText('Libertador Bernardo');
    await expect(page.locator('a[href*="Oculto"]')).toHaveCount(0);
  });

  test('M-007 @ui: cliente premium ve la direccion real del servicio', async ({ page, signIn }) => {
    await signIn('client_premium');
    await page.goto(`/client/provider-info/${providerId()}`);
    await expect(page.locator('ion-content').first()).toContainText('Libertador Bernardo');
  });
});

test.describe('Pagos: salida a la pasarela y retorno', () => {
  test('PAY-002 @ui: "Desbloquear 7 dias" abre la pasarela con producto, rol y usuario correctos', async ({ page, signIn }) => {
    const s = await signIn('client_free');
    await page.goto('/client/tabs/home');
    const url = await captureCheckout(page, () => page.getByText(/Desbloquear acceso 7 días/).first().click());
    expect(url.pathname).toBe('/app-payment');
    expect(url.searchParams.get('product_type')).toBe('CLIENT_UNLOCK_7');
    expect(url.searchParams.get('role')).toBe('CLIENT');
    expect(url.searchParams.get('user_id')).toBe(String(s.userId));
  });

  test('PAY-002: "Desbloquear 30 dias" usa CLIENT_UNLOCK_30', async ({ page, signIn }) => {
    await signIn('client_free');
    await page.goto('/client/tabs/home');
    const url = await captureCheckout(page, () => page.getByText(/Desbloquear acceso 30 días/).first().click());
    expect(url.searchParams.get('product_type')).toBe('CLIENT_UNLOCK_30');
  });

  test('D-13: la sesion (JWT) no deberia viajar en la URL de la pasarela', async ({ page, signIn }) => {
    test.fail(true, 'D-13: PaymentRedirectService agrega el access token como query string de https://bappsearch.com/app-payment (historial, Referer y logs de terceros)');
    await signIn('client_free');
    await page.goto('/client/tabs/home');
    const url = await captureCheckout(page, () => page.getByText(/Desbloquear acceso 7 días/).first().click());
    expect(url.searchParams.get('token')).toBeNull();
  });

  test('PAY-003 (parcial) / D-14: volver con ?paymentSuccess no muestra ningun resultado al usuario', async ({ page, signIn }) => {
    test.fail(true, 'D-14: app.component redirige con paymentSuccess=true|false, pero ninguna pagina lo lee: no hay confirmacion ni error de pago');
    await signIn('client_free');
    await page.goto('/client/tabs/home?paymentSuccess=true');
    await expect(page.getByText(/pago (exitoso|aprobado|completado)|compra exitosa/i).first()).toBeVisible({ timeout: 3_000 });
  });
});

test.describe('Proveedor: guards, estados y limites en la UI', () => {
  test('P-001 @ui: perfil incompleto muestra aviso y accion para completarlo', async ({ page, signIn }) => {
    await signIn('provider_incomplete');
    await page.goto('/provider/tabs/home');
    await expect(page.locator('ion-content').first()).toContainText('Perfil incompleto');
    await expect(page.getByText('Completar perfil').first()).toBeVisible();
  });

  test('P-002 @ui: proveedor sin verificar es llevado a verificar identidad', async ({ page, signIn }) => {
    await signIn('provider_unverified');
    for (const route of ['/provider/add-service', '/provider/tabs/bookings']) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/auth\/verify-identity/);
    }
    await page.goto('/provider/tabs/home');
    await expect(page.locator('ion-content').first()).toContainText('Verificación de identidad');
  });

  test('P-004: con los 2 servicios gratuitos usados la UI exige un plan y abre la pasarela con el producto correcto', async ({ page, signIn }) => {
    await signIn('provider_free_full');
    await page.goto('/provider/tabs/service-details');
    await page.getByText('Nuevo servicio').first().click();
    await expect(page.getByText('Plan requerido')).toBeVisible();
    await expect(page.getByText(/Ya alcanzaste los 2 servicios gratuitos/)).toBeVisible();
    const url = await captureCheckout(page, () => page.getByRole('button', { name: 'Activar plan' }).click());
    expect(url.searchParams.get('product_type')).toBe('PROVIDER_PLAN_MONTHLY');
    expect(url.searchParams.get('role')).toBe('PROVIDER');
    expect(decodeURIComponent(url.searchParams.get('returnTo') ?? '')).toContain('/provider/tabs/service-details');
    expect(url.searchParams.get('returnTo')).toContain('action=add-service');
  });

  test('P-003/FRM-001: proveedor con cupo abre el formulario y enviarlo vacio no crea el servicio', async ({ page, signIn }) => {
    await signIn('provider_free');
    const posts: string[] = [];
    page.on('request', (r) => { if (r.method() === 'POST' && /\/providers\/services$/.test(r.url())) posts.push(r.url()); });
    await page.goto('/provider/tabs/service-details');
    await page.getByText('Nuevo servicio').first().click();
    await expect(page.getByText('Agregar servicio').first()).toBeVisible();
    await page.locator('ion-button', { hasText: 'Crear servicio' }).first().click();
    await expect(page.getByText(/obligatori|requerid|complet|inv\u00e1lid|selecciona|Falta/i).first()).toBeVisible();
    expect(posts).toEqual([]);
  });
});

test.describe('Robustez de red y estados vacios', () => {
  test('NET-003 @ui: cliente sin reservas ve un estado vacio con mensaje', async ({ page, signIn }) => {
    await signIn('client_ui');
    await page.goto('/client/tabs/bookings');
    await expect(page.locator('ion-content').first()).toContainText('Sin reservas');
  });

  test('NET-001: un 500 en reservas da retroalimentacion visible al usuario (toast)', async ({ page, signIn }) => {
    await signIn('client_ui');
    await page.route(/backend-bapp\.onrender\.com\/api\/v1\/bookings\/client/, (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{"detail":"Internal server error"}' }),
    );
    await page.goto('/client/tabs/bookings');
    await expect(page.locator('ion-app')).toBeAttached();
    await expect(page.getByText(/error|no pudimos|reintent|intenta nuevamente|algo sali/i).first()).toBeVisible({ timeout: 6_000 });
  });

  test('NET-001 / D-16: el detalle interno de un 500 no se muestra al usuario', async ({ page, signIn }) => {
    test.fail(true, 'D-16: la app muestra en un toast el campo detail del backend tal cual; combinado con D-09 (detail con SQL) filtra internos de la BD al usuario final');
    await signIn('client_ui');
    await page.route(/backend-bapp\.onrender\.com\/api\/v1\/bookings\/client/, (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{"detail":"Internal server error: OperationalError SELECT * FROM bookings"}' }),
    );
    await page.goto('/client/tabs/bookings');
    const toast = page.locator('.toast-message').first();
    await expect(toast).toBeVisible({ timeout: 6_000 });
    await expect(toast).not.toContainText(/OperationalError|SELECT \* FROM/);
  });

  test('NET-002: sin conexion la app sigue navegable y no queda en blanco', async ({ page, signIn, context }) => {
    await signIn('client_ui');
    await page.goto('/client/tabs/home');
    await expect(page.locator('ion-content').first()).toContainText('Buscar servicios');
    await context.setOffline(true);
    await page.getByText('Mis Reservas').first().click();
    await expect(page.locator('ion-app')).toBeAttached();
    await expect(page.locator('ion-content').first()).toContainText(/Reservas/);
    await context.setOffline(false);
  });

  test('NAT-002: con geolocalizacion concedida o denegada la pantalla de categorias se muestra', async ({ page, signIn, context }) => {
    await signIn('client_ui');
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -33.4489, longitude: -70.6693 });
    await page.goto('/client/categories');
    await expect(page.locator('ion-content').first()).toContainText('Tu ubicación actual');
    await context.clearPermissions();
    await page.reload();
    await expect(page.locator('ion-content').first()).toContainText('Categorías principales');
  });
});

test.describe('Accesibilidad (axe)', () => {
  const targets: { name: string; key: AccountKey | null; route: () => string; ready: string }[] = [
    { name: 'login', key: null, route: () => '/auth/login', ready: '.login-card' },
    { name: 'home cliente', key: 'client_free', route: () => '/client/tabs/home', ready: 'ion-content' },
    { name: 'perfil cliente', key: 'client_free', route: () => '/client/tabs/profile', ready: 'ion-content' },
    { name: 'detalle de proveedor', key: 'client_free', route: () => `/client/provider-info/${providerId()}`, ready: 'ion-content' },
    { name: 'home proveedor', key: 'provider_free', route: () => '/provider/tabs/home', ready: 'ion-content' },
  ];
  for (const t of targets) {
    test(`A11Y-002 @ui: ${t.name} no tiene violaciones criticas`, async ({ page, signIn }, info) => {
      if (t.key) test.fail(true, 'D-15: botones solo-icono sin nombre accesible (axe button-name, critico): .profile-btn, ion-fab-button, .ph-rv-close, .top-btn, .header-right-buttons, .report-button');
      if (t.key) await signIn(t.key);
      await page.goto(t.route());
      await expect(page.locator(t.ready).first()).toBeVisible();
      await page.waitForTimeout(1500);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      await info.attach(`axe-${t.name}.json`, {
        body: JSON.stringify(results.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })), null, 2),
        contentType: 'application/json',
      });
      const critical = results.violations.filter((v) => v.impact === 'critical');
      expect(critical.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    });
  }
});
