import { test, expect } from '@playwright/test';
import { PASSWORD, emailOf } from './support/accounts';

/**
 * SEC-006/SEC-007: comportamiento con ENVIRONMENT=production.
 * Requiere la segunda instancia del backend aislado: `bash e2e/infra/aux_backend.sh start` (puerto 8766,
 * misma BD local). Si no esta levantada, los casos se omiten (no se evaluan, no se dan por aprobados).
 */
const AUX = `http://127.0.0.1:${process.env['E2E_AUX_PORT'] ?? '8766'}`;

test.describe('Backend en modo production (instancia auxiliar aislada)', () => {
  test.beforeAll(async ({ request }) => {
    const res = await request.get(`${AUX}/health`, { failOnStatusCode: false }).catch(() => null);
    test.skip(!res || !res.ok(), 'Instancia auxiliar no disponible: ejecute `bash e2e/infra/aux_backend.sh start`');
  });

  test('SEC-007: POST /premium/activate responde 403 fuera de desarrollo', async ({ request }) => {
    const login = await request.post(`${AUX}/api/v1/auth/login`, {
      data: { username: emailOf('client_other'), password: PASSWORD, role: 'CLIENT' },
      failOnStatusCode: false,
    });
    expect(login.status()).toBe(200);
    const token = (await login.json()).access_token as string;
    const res = await request.post(`${AUX}/api/v1/premium/activate`, {
      headers: { Authorization: `Bearer ${token}` },
      failOnStatusCode: false,
    });
    expect(res.status()).toBe(403);
    const status = await request.get(`${AUX}/api/v1/premium/status`, { headers: { Authorization: `Bearer ${token}` } });
    expect((await status.json()).is_active).toBe(false);
  });

  async function testEmailStatus(request: import('@playwright/test').APIRequestContext): Promise<number> {
    const login = await request.post(`${AUX}/api/v1/auth/login`, {
      data: { username: emailOf('client_other'), password: PASSWORD, role: 'CLIENT' },
    });
    const token = (await login.json()).access_token as string;
    const res = await request.post(`${AUX}/api/v1/test/send-email`, {
      params: { to_email: 'x@example.com' },
      headers: { Authorization: `Bearer ${token}` },
      failOnStatusCode: false,
    });
    return res.status();
  }

  test('SEC-006: /test/send-email no se ejecuta para un usuario normal en production', async ({ request }) => {
    expect(await testEmailStatus(request)).toBeGreaterThanOrEqual(400);
  });

  test('SEC-006 / D-06: /test/* deberia responder 403 (hoy 500 por settings.DEBUG inexistente)', async ({ request }) => {
    test.fail(true, 'D-06: el chequeo usa settings.DEBUG, atributo inexistente: la peticion se bloquea por un AttributeError (500), no por una regla de acceso');
    expect(await testEmailStatus(request)).toBe(403);
  });

  test('D-17: la documentacion interactiva (/docs, /openapi.json) no deberia estar publica en production', async ({ request }) => {
    test.fail(true, 'D-17: FastAPI se crea sin deshabilitar docs_url/openapi_url; en production exponen el esquema completo de la API');
    for (const path of ['/docs', '/openapi.json']) {
      const res = await request.get(`${AUX}${path}`, { failOnStatusCode: false });
      expect(res.status(), path).not.toBe(200);
    }
  });
});
