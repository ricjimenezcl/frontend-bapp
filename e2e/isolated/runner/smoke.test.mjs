import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, relative, resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from '@playwright/test';

const api = 'http://127.0.0.1:8765';
const frontend = '/runner/frontend/browser';
const webFrontend = '/runner/web/browser';
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
let server;
let webServer;
let browser;
let token;

before(async () => {
  const interfaces = Object.entries(networkInterfaces()).filter(([, values]) => values.some(value => !value.internal));
  assert.deepEqual(interfaces, [], 'el contenedor debe tener únicamente loopback');
  const health = await fetch(`${api}/health`, { redirect: 'error' });
  assert.equal(health.ok, true);
  assert.equal((await health.json()).environment, 'development');
  const login = await fetch(`${api}/api/v1/auth/login`, {
    method: 'POST', redirect: 'error', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'e2e.client_free@bapp-e2e.dev', password: 'E2e-Passw0rd!', role: 'CLIENT' }),
  });
  assert.equal(login.status, 200);
  token = (await login.json()).access_token;
  assert.ok(token);
  server = createServer(async (req, res) => {
    try {
      const requestPath = normalize(decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname)).replace(/^\/+/, '');
      const candidate = resolve(frontend, requestPath || 'index.html');
      if (relative(frontend, candidate).startsWith('..')) {
        res.writeHead(404).end();
        return;
      }
      let servedPath = candidate;
      const body = await readFile(candidate).catch(error => {
        if (error?.code === 'ENOENT' && !extname(candidate)) {
          servedPath = join(frontend, 'index.html');
          return readFile(servedPath);
        }
        throw error;
      });
      res.writeHead(200, { 'content-type': mime[extname(servedPath)] || 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(500).end(); }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(4200, '127.0.0.1', resolve));

  webServer = createServer(async (req, res) => {
    try {
      const requestPath = normalize(decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname)).replace(/^\/+/, '');
      const candidate = resolve(webFrontend, requestPath || 'index.html');
      if (relative(webFrontend, candidate).startsWith('..')) {
        res.writeHead(404).end();
        return;
      }
      let servedPath = candidate;
      const body = await readFile(candidate).catch(error => {
        if (error?.code === 'ENOENT' && !extname(candidate)) {
          servedPath = join(webFrontend, 'index.html');
          return readFile(servedPath);
        }
        throw error;
      });
      res.writeHead(200, { 'content-type': mime[extname(servedPath)] || 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(500).end(); }
  });
  await new Promise((resolve, reject) => webServer.once('error', reject).listen(4300, '127.0.0.1', resolve));
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  await browser?.close();
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  if (webServer?.listening) await new Promise(resolve => webServer.close(resolve));
});

test('el backend responde con cuenta sintética y plan gratuito', async () => {
  const response = await fetch(`${api}/api/v1/premium/status`, { headers: { authorization: `Bearer ${token}` }, redirect: 'error' });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).is_active, false);
});

test('la API rechaza una consulta protegida sin sesión', async () => {
  const response = await fetch(`${api}/api/v1/auth/me`, { redirect: 'error' });
  assert.ok([401, 403].includes(response.status));
});

test('bloquear y desbloquear impide y restablece el acceso al chat', async () => {
  const providerLogin = await fetch(`${api}/api/v1/auth/login`, {
    method: 'POST', redirect: 'error', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'e2e.provider_free@bapp-e2e.dev', password: 'E2e-Passw0rd!', role: 'PROVIDER' }),
  });
  assert.equal(providerLogin.status, 200);
  const provider = await providerLogin.json();
  assert.ok(Number.isInteger(provider.user_id) && provider.user_id > 0);
  assert.ok(Number.isInteger(provider.provider_id) && provider.provider_id > 0);

  const headers = { authorization: `Bearer ${token}` };
  const blockUrl = `${api}/api/v1/blocks/${provider.user_id}`;
  const chatUrl = `${api}/api/v1/chat/conversations/${provider.provider_id}`;
  const call = (url, method = 'GET') => fetch(url, { method, headers, redirect: 'error' });
  let blocked = false;
  try {
    const created = await Promise.all([call(blockUrl, 'POST'), call(blockUrl, 'POST')]);
    assert.deepEqual(created.map(response => response.status), [204, 204]);
    blocked = true;

    const clientLogin = await fetch(`${api}/api/v1/auth/login`, {
      method: 'POST', redirect: 'error', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: 'e2e.client_free@bapp-e2e.dev', password: 'E2e-Passw0rd!', role: 'CLIENT' }),
    });
    assert.equal(clientLogin.status, 200);
    headers.authorization = `Bearer ${(await clientLogin.json()).access_token}`;

    const list = await call(`${api}/api/v1/blocks`);
    assert.equal(list.status, 200);
    assert.equal((await list.json()).filter(item => item.user_id === provider.user_id).length, 1);
    const denied = await call(chatUrl, 'POST');
    assert.equal(denied.status, 403);
    assert.equal((await denied.json()).detail?.code, 'CHAT_UNAVAILABLE');
    const removed = await call(blockUrl, 'DELETE');
    assert.equal(removed.status, 204);
    blocked = false;
    const restored = await call(chatUrl, 'POST');
    assert.equal(restored.status, 200);
  } finally {
    if (blocked) await call(blockUrl, 'DELETE');
  }
});

test('crear una denuncia conserva propiedad y limita su lectura', async () => {
  const providerLogin = await fetch(`${api}/api/v1/auth/login`, {
    method: 'POST', redirect: 'error', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'e2e.provider_free@bapp-e2e.dev', password: 'E2e-Passw0rd!', role: 'PROVIDER' }),
  });
  assert.equal(providerLogin.status, 200);
  const provider = await providerLogin.json();
  const clientHeaders = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
  const reportUrl = `${api}/api/v1/reports/`;
  const payload = {
    report_type: 'FAKE_PROFILE',
    reported_entity_type: 'USER',
    reported_entity_id: provider.user_id,
    reported_user_id: provider.user_id,
    description: 'Denuncia sintética de prueba aislada',
  };

  const created = await fetch(reportUrl, {
    method: 'POST', redirect: 'error', headers: clientHeaders, body: JSON.stringify(payload),
  });
  assert.equal(created.status, 201);
  const report = await created.json();
  assert.equal(report.reporter_id, (await (await fetch(`${api}/api/v1/auth/me`, {
    headers: { authorization: `Bearer ${token}` }, redirect: 'error',
  })).json()).id);
  assert.equal(report.reported_user_id, provider.user_id);
  assert.equal(report.status, 'PENDING');

  const ownReports = await fetch(`${api}/api/v1/reports/me`, {
    headers: { authorization: `Bearer ${token}` }, redirect: 'error',
  });
  assert.equal(ownReports.status, 200);
  assert.ok((await ownReports.json()).some(item => item.id === report.id));

  const otherUserView = await fetch(`${api}/api/v1/reports/${report.id}`, {
    headers: { authorization: `Bearer ${provider.access_token}` }, redirect: 'error',
  });
  assert.equal(otherUserView.status, 403);

  const duplicate = await fetch(reportUrl, {
    method: 'POST', redirect: 'error', headers: clientHeaders, body: JSON.stringify(payload),
  });
  assert.equal(duplicate.status, 400);
});

test('web denuncia un mensaje y el reporte queda persistido en PostgreSQL aislado', async () => {
  const providerLogin = await fetch(`${api}/api/v1/auth/login`, {
    method: 'POST', redirect: 'error', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'e2e.provider_free@bapp-e2e.dev', password: 'E2e-Passw0rd!', role: 'PROVIDER' }),
  });
  assert.equal(providerLogin.status, 200);
  const provider = await providerLogin.json();
  const clientResponse = await fetch(`${api}/api/v1/auth/me`, {
    headers: { authorization: `Bearer ${token}` }, redirect: 'error',
  });
  assert.equal(clientResponse.status, 200);
  const client = await clientResponse.json();

  const conversationResponse = await fetch(`${api}/api/v1/chat/conversations/${provider.provider_id}`, {
    method: 'POST', headers: { authorization: `Bearer ${token}` }, redirect: 'error',
  });
  assert.equal(conversationResponse.status, 200);
  const conversation = await conversationResponse.json();
  const messageResponse = await fetch(`${api}/api/v1/chat/conversations/${conversation.id}/messages`, {
    method: 'POST', redirect: 'error',
    headers: { authorization: `Bearer ${provider.access_token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ content: 'Mensaje sintetico para denuncia web aislada.' }),
  });
  assert.equal(messageResponse.status, 200);
  const message = await messageResponse.json();

  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  try {
    const proxiedCalls = [];
    const pageErrors = [];
    const routedRequests = [];
    await context.addInitScript(({ accessToken, user }) => {
      localStorage.setItem('bapp_user', JSON.stringify(user));
      localStorage.setItem('bapp_token', accessToken);
      localStorage.setItem('bapp_profile', JSON.stringify({
        user_id: user.id,
        full_name: 'Cliente E2E',
        phone: '+56912345678',
      }));
      sessionStorage.setItem('bapp_token', accessToken);
      sessionStorage.setItem('bapp_session_active', '1');
    }, { accessToken: token, user: client });
    const page = await context.newPage();
    page.on('pageerror', error => pageErrors.push(error.message));
    const observedRequests = [];
    page.on('request', request => observedRequests.push(`${request.method()} ${new URL(request.url()).origin}${new URL(request.url()).pathname}`));
    await page.route('**/*', async route => {
      const requestUrl = new URL(route.request().url());
      routedRequests.push(`${route.request().method()} ${requestUrl.origin}${requestUrl.pathname}`);
      if (requestUrl.origin === 'http://127.0.0.1:4300') return route.continue();
      if (requestUrl.origin !== 'https://backend-bapp.onrender.com') return route.abort();
      try {
        const request = route.request();
        const headers = Object.fromEntries(
          Object.entries(request.headers()).filter(([name]) => ['accept', 'authorization', 'content-type', 'origin'].includes(name.toLowerCase()))
        );
        const method = request.method();
        const body = request.postDataBuffer();
        const localResponse = await fetch(`${api}${requestUrl.pathname}${requestUrl.search}`, {
          method,
          headers,
          ...(body && !['GET', 'HEAD'].includes(method) ? { body } : {}),
          redirect: 'follow',
        });
        const responseBody = Buffer.from(await localResponse.arrayBuffer());
        proxiedCalls.push(`${method} ${requestUrl.pathname} -> ${localResponse.status} ${responseBody.toString('utf8').slice(0, 300)}`);
        return route.fulfill({
          status: localResponse.status,
          headers: Object.fromEntries(localResponse.headers.entries()),
          body: responseBody,
        });
      } catch (error) {
        proxiedCalls.push(`proxy-error ${requestUrl.pathname}: ${error instanceof Error ? error.message : String(error)}`);
        return route.abort();
      }
    });
    await page.goto(`http://127.0.0.1:4300/client/chat/${conversation.id}`, { waitUntil: 'domcontentloaded' });
    await page.locator('.chat-page-shell').waitFor({ state: 'visible', timeout: 10000 });
    const chatText = await page.locator('.messages-area').innerText();
    assert.ok(
      chatText.includes(message.message_content),
      `el mensaje sintético no se renderizó; URL=${page.url()}; API=${proxiedCalls.join('; ')}; routed=${routedRequests.join('; ')}; errors=${pageErrors.join('; ')}; requests=${observedRequests.join('; ')}; texto=${chatText.slice(0, 300)}`,
    );
    const reportAction = page.locator(`button[data-testid="report-message-${message.id}"]`);
    assert.equal(
      await reportAction.count(),
      1,
      `debe aparecer para mensaje entrante; sender=${message.sender_id}, client=${client.id}, API: ${proxiedCalls.join('; ')}`,
    );
    await reportAction.waitFor({ state: 'visible', timeout: 5000 });
    await reportAction.click();
    const confirmModal = page.locator('.gm-modal');
    await confirmModal.waitFor({ state: 'visible', timeout: 10000 });
    const reportPost = page.waitForResponse(response =>
      response.request().method() === 'POST' && response.url().includes('/api/v1/reports')
    );
    await confirmModal.locator('.gm-btn--solid').click();

    const response = await reportPost;
    assert.equal(response.status(), 201);
    const savedReports = await fetch(`${api}/api/v1/reports/me`, {
      headers: { authorization: `Bearer ${token}` }, redirect: 'error',
    });
    assert.equal(savedReports.status, 200);
    assert.ok((await savedReports.json()).some(item =>
      item.reported_entity_type === 'CHAT_MESSAGE' &&
      item.reported_entity_id === message.id &&
      item.reported_user_id === provider.user_id
    ));
  } finally { await context.close(); }
});

test('el chat cliente permite abrir la denuncia de un mensaje recibido', async () => {
  const providerLogin = await fetch(`${api}/api/v1/auth/login`, {
    method: 'POST', redirect: 'error', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'e2e.provider_free@bapp-e2e.dev', password: 'E2e-Passw0rd!', role: 'PROVIDER' }),
  });
  assert.equal(providerLogin.status, 200);
  const provider = await providerLogin.json();
  const clientUserResponse = await fetch(`${api}/api/v1/auth/me`, {
    headers: { authorization: `Bearer ${token}` }, redirect: 'error',
  });
  assert.equal(clientUserResponse.status, 200);
  const clientUser = await clientUserResponse.json();

  const conversationResponse = await fetch(`${api}/api/v1/chat/conversations/${provider.provider_id}`, {
    method: 'POST', headers: { authorization: `Bearer ${token}` }, redirect: 'error',
  });
  assert.equal(conversationResponse.status, 200);
  const conversation = await conversationResponse.json();
  const messageResponse = await fetch(`${api}/api/v1/chat/conversations/${conversation.id}/messages`, {
    method: 'POST', redirect: 'error',
    headers: { authorization: `Bearer ${provider.access_token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ content: 'Mensaje sintetico para validar la denuncia aislada.' }),
  });
  assert.equal(messageResponse.status, 200);
  const message = await messageResponse.json();

  const context = await browser.newContext({ serviceWorkers: 'block' });
  try {
    await context.addInitScript(({ accessToken, user }) => {
      localStorage.setItem('token', accessToken);
      localStorage.setItem('user_data', JSON.stringify(user));
    }, { accessToken: token, user: clientUser });
    await context.route('**/*', async route => {
      const requestUrl = new URL(route.request().url());
      if (requestUrl.origin === 'http://127.0.0.1:4200' || requestUrl.origin === new URL(api).origin) {
        return route.continue();
      }
      if (requestUrl.origin === 'https://backend-bapp.onrender.com') {
        const request = route.request();
        const forwardedHeaders = Object.fromEntries(
          Object.entries(request.headers()).filter(([name]) => ['accept', 'authorization', 'content-type', 'origin'].includes(name.toLowerCase()))
        );
        const method = request.method();
        const body = request.postDataBuffer();
        const localResponse = await fetch(`${new URL(api).origin}${requestUrl.pathname}${requestUrl.search}`, {
          method,
          headers: forwardedHeaders,
          ...(body && !['GET', 'HEAD'].includes(method) ? { body } : {}),
          redirect: 'follow',
        });
        return route.fulfill({
          status: localResponse.status,
          headers: Object.fromEntries(localResponse.headers.entries()),
          body: Buffer.from(await localResponse.arrayBuffer()),
        });
      }
      return route.abort();
    });

    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:4200/client/chat/${conversation.id}`, { waitUntil: 'domcontentloaded' });
    const reportAction = page.locator(`app-report-button[data-testid="report-message-${message.id}"]`);
    await reportAction.waitFor({ state: 'visible', timeout: 20000 });
    await reportAction.locator('ion-button').click();
    const modal = page.locator('ion-modal.report-modal');
    await modal.waitFor({ state: 'visible', timeout: 10000 });
    assert.equal((await modal.locator('ion-title').textContent())?.trim(), 'Reportar mensaje');
    await modal.locator('ion-select').click();
    await page.locator('ion-action-sheet button').filter({ hasText: 'Acoso' }).click();
    const submit = modal.locator('ion-button').filter({ hasText: 'Enviar reporte' });
    assert.equal(await submit.isEnabled(), true, 'el motivo seleccionado debe habilitar el envío');
    const reportPost = page.waitForResponse(response =>
      response.request().method() === 'POST' && response.url().includes('/api/v1/reports')
    );
    await submit.click();
    assert.equal((await reportPost).status(), 201);
    await modal.waitFor({ state: 'hidden', timeout: 10000 });

    const savedReports = await fetch(`${api}/api/v1/reports/me`, {
      headers: { authorization: `Bearer ${token}` }, redirect: 'error',
    });
    assert.equal(savedReports.status, 200);
    assert.ok((await savedReports.json()).some(item =>
      item.reported_entity_type === 'CHAT_MESSAGE' &&
      item.reported_entity_id === message.id &&
      item.reported_user_id === provider.user_id
    ));
  } finally { await context.close(); }
});

test('Chromium muestra la aplicación sin salida externa', async () => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  try {
    await context.route('**/*', route => {
      const u = new URL(route.request().url());
      if (u.origin === 'http://127.0.0.1:4200' || u.origin === api) return route.continue();
      return route.abort();
    });
    const page = await context.newPage();
    const response = await page.goto('http://127.0.0.1:4200/', { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    await page.locator('ion-app').waitFor({ state: 'attached', timeout: 20000 });
    assert.equal(await page.locator('app-root').count(), 1);
  } finally { await context.close(); }
});