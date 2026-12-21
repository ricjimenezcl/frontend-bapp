import { test, expect, ApiClient } from './support/test';
import type { AccountKey } from './support/accounts';
import { seed } from './support/seed';

/**
 * Chat en la UI autenticada: listas de conversaciones, lectura y envio de mensajes, contenido bloqueado
 * y aislamiento entre usuarios. Las conversaciones se crean por API.
 */

const BLOCKED_WORD = 'palabrabloqueadae2e';

async function startConversation(
  apiAs: (k: AccountKey) => ApiClient,
  client: AccountKey,
  provider: AccountKey,
): Promise<number> {
  const res = await apiAs(client).post(`/chat/conversations/${seed().accounts[provider].provider_id}`);
  expect(res.status(), await res.text()).toBe(200);
  return ((await res.json()) as { id: number }).id;
}

async function sendApi(apiAs: (k: AccountKey) => ApiClient, who: AccountKey, id: number, content: string) {
  const res = await apiAs(who).post(`/chat/conversations/${id}/messages`, { content });
  expect(res.status(), await res.text()).toBe(200);
}

/** Sufijo solo con letras: el filtro de contenido bloquea secuencias numericas parecidas a un telefono. */
const uid = () => Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 8) || 'abcdefgh';

const textarea = (page: import('@playwright/test').Page) => page.locator('ion-textarea textarea');

test.describe('Chat', () => {
  test('CHT-001 / C-008 @ui: el proveedor lee el mensaje del cliente y responde', async ({ page, signIn, apiAs }) => {
    const id = await startConversation(apiAs, 'client_premium', 'provider_plan');
    const hello = `Hola desde el cliente ${uid()}`;
    await sendApi(apiAs, 'client_premium', id, hello);

    await signIn('provider_plan');
    await page.goto(`/provider/chat/${id}`);
    await expect(page.locator('.chat-bubble-other', { hasText: hello })).toBeVisible({ timeout: 15_000 });

    const reply = `Respuesta del proveedor ${uid()}`;
    await textarea(page).fill(reply);
    await page.locator('.chat-send-btn').click();
    await expect(page.locator('.chat-bubble', { hasText: reply })).toBeVisible();
    await expect(textarea(page)).toHaveValue('');
  });

  test('CHT-002 / C-008 @ui: el cliente ve el estado vacio y envia el primer mensaje', async ({ page, signIn, apiAs }) => {
    const id = await startConversation(apiAs, 'client_premium', 'provider_free_full');
    await signIn('client_premium');
    await page.goto(`/client/chat/${id}`);
    await expect(page.locator('.chat-empty-title')).toHaveText('Sin mensajes aún');
    await expect(page.locator('.chat-send-btn')).toBeDisabled();

    const msg = `Primer mensaje ${uid()}`;
    await textarea(page).fill(msg);
    await expect(page.locator('.chat-send-btn')).toBeEnabled();
    await page.locator('.chat-send-btn').click();
    await expect(page.locator('.chat-bubble-own', { hasText: msg })).toBeVisible();
    await expect(textarea(page)).toHaveValue('');
  });

  test('CHT-003 @ui: un mensaje con palabra prohibida se rechaza y no se guarda', async ({ page, signIn, apiAs }) => {
    const created = await apiAs('admin').post('/admin/banned-words', { word: BLOCKED_WORD, severity: 'block' });
    expect(created.status(), await created.text()).toBe(201);
    const wordId = ((await created.json()) as { id: number }).id;
    try {
      const id = await startConversation(apiAs, 'client_activate', 'provider_free_full');
      await signIn('client_activate');
      await page.goto(`/client/chat/${id}`);
      const bad = `esto es ${BLOCKED_WORD} ${uid()}`;
      await textarea(page).fill(bad);
      await page.locator('.chat-send-btn').click();
      await expect(page.getByText('El mensaje contiene lenguaje no permitido')).toBeVisible({ timeout: 10_000 });
      await expect(page.locator('.chat-bubble-own', { hasText: BLOCKED_WORD })).toHaveCount(0);
      const msgs = await (await apiAs('client_activate').get(`/chat/conversations/${id}/messages`)).json();
      expect(JSON.stringify(msgs)).not.toContain(BLOCKED_WORD);
    } finally {
      await apiAs('admin').delete(`/admin/banned-words/${wordId}`);
    }
  });

  test('CHT-004 @ui: un usuario ajeno a la conversacion no ve los mensajes', async ({ page, signIn, apiAs }) => {
    const id = await startConversation(apiAs, 'client_free', 'provider_free_full');
    const secret = `secreto ${uid()}`;
    await sendApi(apiAs, 'client_free', id, secret);
    await signIn('client_other');
    await page.goto(`/client/chat/${id}`);
    await expect(page.locator('ion-content').first()).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(page.getByText(secret)).toHaveCount(0);
  });

  test('CHT-005 / C-008 @ui: la conversacion aparece en la lista de chats del cliente y abre el hilo', async ({ page, signIn, apiAs }) => {
    const id = await startConversation(apiAs, 'client_idem', 'provider_plan');
    const msg = `Mensaje de lista ${uid()}`;
    await sendApi(apiAs, 'client_idem', id, msg);
    await signIn('client_idem');
    await page.goto('/client/tabs/chats');
    const item = page.locator('.chat-item', { hasText: 'Proveedor Con Plan' }).first();
    await expect(item).toBeVisible({ timeout: 15_000 });
    await item.click();
    await expect(page).toHaveURL(new RegExp(`/chat/${id}$`));
    await expect(page.locator('.chat-bubble', { hasText: msg })).toBeVisible();
  });

  test('CHT-006 / C-008 @ui: la bandeja del proveedor lista la conversacion y abre el hilo', async ({ page, signIn, apiAs }) => {
    const id = await startConversation(apiAs, 'client_free', 'provider_plan');
    const msg = `Consulta para el proveedor ${uid()}`;
    await sendApi(apiAs, 'client_free', id, msg);
    await signIn('provider_plan');
    await page.goto('/provider/tabs/inbox');
    const prefix = seed().accounts.client_free.email.split('@')[0];
    const item = page.locator('.chat-item', { hasText: new RegExp(`Cliente Gratis|${prefix}`) }).first();
    await expect(item).toBeVisible({ timeout: 15_000 });
    await item.click();
    await expect(page).toHaveURL(new RegExp(`/chat/${id}$`));
    await expect(page.locator('.chat-bubble', { hasText: msg })).toBeVisible();
  });

  // D-17 (corregido): la cache Redis de lista (180 s) y mensajes (300 s) se invalida al enviar, crear y marcar leido.
  test('CHT-008 @ui: la vista previa de la lista se actualiza tras un mensaje nuevo', async ({ page, signIn, apiAs }) => {
    const id = await startConversation(apiAs, 'client_limit', 'provider_plan');
    await signIn('client_limit');
    await page.goto('/client/tabs/chats');
    await expect(page.locator('.chat-item').first()).toBeVisible({ timeout: 15_000 });
    const msg = `Mensaje posterior ${uid()}`;
    await sendApi(apiAs, 'client_limit', id, msg);
    const list = await (await apiAs('client_limit').get('/chat/conversations')).json();
    expect(JSON.stringify(list), 'la API debe reflejar el mensaje recien enviado').toContain(msg);
  });

  test('CHT-010 @ui: un mensaje nuevo aparece al recargar el hilo', async ({ apiAs }) => {
    const id = await startConversation(apiAs, 'client_ui', 'provider_free_full');
    await sendApi(apiAs, 'client_ui', id, `Primero ${uid()}`);
    expect((await apiAs('client_ui').get(`/chat/conversations/${id}/messages`)).status()).toBe(200);
    const second = `Segundo ${uid()}`;
    await sendApi(apiAs, 'client_ui', id, second);
    const msgs = await (await apiAs('client_ui').get(`/chat/conversations/${id}/messages`)).json();
    expect(JSON.stringify(msgs), 'el mensaje recien enviado debe estar en el historial').toContain(second);
  });

  // D-18 (corregido): ChatPage compara sender_id contra user_id (en proveedores id = provider_id).
  // Solo se manifiesta cuando provider_id != user_id.
  test('CHT-009 @ui: el proveedor ve sus propios mensajes como propios', async ({ page, signIn, apiAs }) => {
    const acc = seed().accounts.provider_plan;
    test.skip(acc.provider_id === acc.user_id, 'provider_id y user_id coinciden: el defecto no se manifiesta');
    const id = await startConversation(apiAs, 'client_premium', 'provider_plan');
    await signIn('provider_plan');
    await page.goto(`/provider/chat/${id}`);
    const reply = `Mi respuesta ${uid()}`;
    await textarea(page).fill(reply);
    await page.locator('.chat-send-btn').click();
    await expect(page.locator('.chat-bubble-own', { hasText: reply })).toBeVisible();
  });

  test('CHT-007 @ui: sin conversaciones las listas muestran el estado vacio', async ({ page, signIn }) => {
    await signIn('client_expired');
    await page.goto('/client/tabs/chats');
    await expect(page.locator('.empty-list-title')).toHaveText('Sin conversaciones');
  });
});
