import { test, expect } from './support/test';
import { newServiceBody, seed } from './support/seed';
import { sql } from './support/db';

/**
 * Proveedor: perfil, verificacion, cupo gratuito permanente y slots de pago (API real aislada).
 * Cubre P-001..P-007, P-010. Las pruebas mutan el estado del seed: corren una vez por sembrado (globalSetup resiembra).
 */

const svc = (i: number) => seed().services[i].id;

async function createdId(res: { json(): Promise<any> }): Promise<number> {
  const b = await res.json();
  const id = b.id ?? b.service_provider_id ?? b.service?.id;
  expect(id, `respuesta de creacion: ${JSON.stringify(b)}`).toBeTruthy();
  return id;
}

test.describe('Requisitos para publicar servicios', () => {
  test('P-001: un proveedor sin RUN o telefono no puede crear servicios (Perfil incompleto)', async ({ apiAs }) => {
    const api = apiAs('provider_incomplete');
    const res = await api.post('/providers/services', newServiceBody(api.session.userId, svc(0), 'Servicio Incompleto'));
    expect(res.status()).toBe(403);
    expect(JSON.stringify(await res.json())).toContain('Perfil incompleto');
  });

  test('P-002: un proveedor sin identidad aprobada no puede crear servicios', async ({ apiAs }) => {
    const api = apiAs('provider_unverified');
    const res = await api.post('/providers/services', newServiceBody(api.session.userId, svc(0), 'Servicio Sin Verificar'));
    expect(res.status()).toBe(403);
    expect(JSON.stringify(await res.json())).toContain('verificación de identidad');
  });

  test('P-001: el cuerpo vacio devuelve 422 con detalle por campo (no 500)', async ({ apiAs }) => {
    const res = await apiAs('provider_free').post('/providers/services', {});
    expect(res.status()).toBe(422);
  });

  test('P-001: el contenido ofensivo o con telefonos en texto libre se rechaza en el backend', async ({ apiAs }) => {
    const api = apiAs('provider_free');
    const res = await api.post('/providers/services', {
      ...newServiceBody(api.session.userId, svc(0), 'Llamame al +56 9 1234 5678'),
      detalle: 'Escribeme al 912345678 o por whatsapp',
    });
    expect([400, 422]).toContain(res.status());
  });
});

test.describe.serial('Cupo gratuito permanente y slots de pago', () => {
  test('P-003: el proveedor verificado publica 2 servicios gratis (aprobados)', async ({ apiAs }) => {
    const api = apiAs('provider_free');
    for (let i = 0; i < 2; i++) {
      const res = await api.post('/providers/services', newServiceBody(api.session.userId, svc(i), `Servicio Gratis ${i + 1}`));
      expect(res.status(), `servicio ${i + 1}`).toBeLessThan(300);
    }
    const mine = await api.get(`/providers/services/${api.session.providerId}`);
    const list = (await mine.json()) as any[];
    expect(list).toHaveLength(2);
    expect(list.every((s) => s.validation_status === 'approved')).toBe(true);
  });

  test('P-004: el 3er servicio exige un plan (402 PLAN_REQUIRED)', async ({ apiAs }) => {
    const api = apiAs('provider_free');
    const res = await api.post('/providers/services', newServiceBody(api.session.userId, svc(2), 'Servicio Tercero'));
    expect(res.status()).toBe(402);
    expect(JSON.stringify(await res.json())).toContain('PLAN_REQUIRED');
  });

  test('P-005: eliminar un servicio no devuelve el cupo gratuito (anti-evasion)', async ({ apiAs }) => {
    const api = apiAs('provider_free');
    const list = (await (await api.get(`/providers/services/${api.session.providerId}`)).json()) as any[];
    const del = await api.delete(`/providers/${api.session.providerId}/services/${list[0].id}`);
    expect(del.status()).toBeLessThan(300);
    const again = await api.post('/providers/services', newServiceBody(api.session.userId, svc(3), 'Servicio Reemplazo'));
    expect(again.status()).toBe(402);
    const used = sql(`SELECT free_services_used FROM providers WHERE id = ${api.session.providerId}`);
    expect(Number(used)).toBe(2);
  });
});

test.describe.serial('Slots de pago', () => {
  test('P-006: con 2 slots de pago activos se publican 2 servicios mas y el siguiente exige plan', async ({ apiAs }) => {
    const api = apiAs('provider_plan');
    for (let i = 0; i < 2; i++) {
      const res = await api.post('/providers/services', newServiceBody(api.session.userId, svc(2 + i), `Servicio Con Plan ${i + 1}`));
      expect(res.status(), `servicio con plan ${i + 1}`).toBeLessThan(300);
    }
    const extra = await api.post('/providers/services', newServiceBody(api.session.userId, svc(4), 'Servicio Sin Slot'));
    expect(extra.status()).toBe(402);
    expect(JSON.stringify(await extra.json())).toContain('PLAN_REQUIRED');
  });

  test('P-007: un slot vencido no habilita nuevos servicios', async ({ apiAs }) => {
    const api = apiAs('provider_plan_expired');
    const res = await api.post('/providers/services', newServiceBody(api.session.userId, svc(4), 'Servicio Slot Vencido'));
    expect(res.status()).toBe(402);
  });

  test('P-007: un slot sin reclamar pero ya vencido (SQL) sigue sin habilitar la publicacion', async ({ apiAs }) => {
    const api = apiAs('provider_free_full');
    const pid = api.session.providerId;
    sql(
      `INSERT INTO provider_service_slots (provider_id, slot_number, is_free, service_provider_id, is_active, activated_at, expires_at)
       VALUES (${pid}, 3, false, NULL, true, now() - interval '40 days', now() - interval '10 days')`,
    );
    const res = await api.post('/providers/services', newServiceBody(api.session.userId, svc(4), 'Servicio Slot Expirado'));
    expect(res.status()).toBe(402);
  });

  test('P-007: al activarse un slot vigente (compra simulada) el proveedor ya puede publicar', async ({ apiAs }) => {
    const api = apiAs('provider_free_full');
    const pid = api.session.providerId;
    sql(
      `INSERT INTO provider_service_slots (provider_id, slot_number, is_free, service_provider_id, is_active, activated_at, expires_at)
       VALUES (${pid}, 4, false, NULL, true, now(), now() + interval '30 days')`,
    );
    const res = await api.post('/providers/services', newServiceBody(api.session.userId, svc(5), 'Servicio Slot Vigente'));
    expect(res.status()).toBeLessThan(300);
    const again = await api.post('/providers/services', newServiceBody(api.session.userId, svc(6), 'Servicio Sin Cupo'));
    expect(again.status()).toBe(402);
  });

  test('P-001: omitir el telefono opcional (fono) no provoca un 500 con detalle SQL (D-09)', async ({ apiAs }) => {
    test.fail(true, 'D-09: fono es opcional en el esquema pero service_providers.phone es NOT NULL; el backend responde 500 y expone el error SQL en `detail`');
    const api = apiAs('provider_plan_expired');
    sql(
      `INSERT INTO provider_service_slots (provider_id, slot_number, is_free, service_provider_id, is_active, activated_at, expires_at)
       VALUES (${api.session.providerId}, 9, false, NULL, true, now(), now() + interval '30 days')`,
    );
    const { fono: _omit, ...withoutPhone } = newServiceBody(api.session.userId, svc(6), 'Servicio Sin Fono');
    const res = await api.post('/providers/services', withoutPhone);
    expect(res.status()).toBeLessThan(500);
    expect(JSON.stringify(await res.json())).not.toMatch(/asyncpg|sqlalchemy/i);
  });
});

test.describe('Aislamiento entre proveedores', () => {
  test('P-010: la edicion de un servicio ajeno o sin sesion se rechaza (D-10)', async ({ apiAs, anonApi }) => {
    test.fail(true, 'D-10 CRITICO: PUT /providers/{provider_id}/services/{service_id} no exige autenticacion ni propiedad; cualquiera (incluso sin sesion) modifica nombre, direccion, telefono y coordenadas');
    const victim = seed().accounts.provider_plan_expired;
    const spId = victim.service_provider_ids![0];
    const body = { business_name: 'Hackeado' };
    const foreign = await apiAs('provider_free').put(`/providers/${victim.provider_id}/services/${spId}`, body);
    const anonymous = await anonApi.put(`/providers/${victim.provider_id}/services/${spId}`, body);
    expect([401, 403, 404], 'proveedor ajeno').toContain(foreign.status());
    expect([401, 403], 'sin sesion').toContain(anonymous.status());
  });

  test('P-010: un proveedor no elimina servicios ajenos ni edita su perfil o disponibilidad', async ({ apiAs }) => {
    const victim = seed().accounts.provider_plan_expired;
    const spId = victim.service_provider_ids![0];
    const api = apiAs('provider_free');
    const del = await api.delete(`/providers/${victim.provider_id}/services/${spId}`);
    expect([401, 403, 404]).toContain(del.status());
    const patch = await api.patch(`/providers/provider-services/${spId}`, { is_available: false });
    expect([401, 403, 404]).toContain(patch.status());
    const profile = await api.put(`/providers/${victim.provider_id}`, { bio: 'Hackeado' });
    expect([401, 403, 404, 422]).toContain(profile.status());
    expect(sql(`SELECT count(*) FROM service_providers WHERE id = ${spId}`)).toBe('1');
    expect(sql(`SELECT is_available FROM service_providers WHERE id = ${spId}`)).toBe('t');
    expect(sql(`SELECT bio FROM providers WHERE id = ${victim.provider_id}`)).not.toBe('Hackeado');
  });
});
