import { test as base, expect, APIRequestContext, APIResponse, BrowserContext } from '@playwright/test';
import * as fs from 'fs';
import { LOCAL_API, LOCAL_API_PORT, AccountKey, Session } from './accounts';
import { SESSIONS_FILE } from './global-setup';
import { assertLocalApiTarget } from './local-api-safety';
import { blockOtherBrowserOrigins, localFrontendOrigin } from './browser-network-guard';

export interface ExternalHit {
  url: string;
  action: 'redirected' | 'stubbed' | 'aborted';
}

export interface ApiClient {
  session: Session;
  get(path: string, init?: { params?: Record<string, string | number> }): Promise<APIResponse>;
  post(path: string, data?: unknown): Promise<APIResponse>;
  put(path: string, data?: unknown): Promise<APIResponse>;
  patch(path: string, data?: unknown): Promise<APIResponse>;
  delete(path: string): Promise<APIResponse>;
}

let cachedSessions: Partial<Record<AccountKey, Session>> | null = null;

export function loadSession(key: AccountKey): Session {
  if (!cachedSessions) {
    if (!fs.existsSync(SESSIONS_FILE)) {
      throw new Error('Faltan las sesiones E2E (e2e/.auth/sessions.json). Ejecute la suite con globalSetup activo.');
    }
    cachedSessions = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf-8'));
  }
  const s = cachedSessions?.[key];
  if (!s) throw new Error(`Sin sesion para la cuenta ${key}`);
  return s;
}

/**
 * Bloquea otros orígenes HTTP en este contexto y simula rutas conocidas.
 * No controla APIRequestContext, WebSockets, procesos ni otros fixtures.
 */
async function installIsolation(context: BrowserContext, hits: ExternalHit[], baseURL: string | undefined): Promise<void> {
  assertLocalApiTarget(LOCAL_API, LOCAL_API_PORT);
  await blockOtherBrowserOrigins(context, new Set([localFrontendOrigin(baseURL), new URL(LOCAL_API).origin]));
  await context.route(/^https:\/\/backend-bapp\.onrender\.com\//, async (route) => {
    const url = new URL(route.request().url());
    if (!url.pathname.startsWith('/api/v1')) {
      hits.push({ url: url.href, action: 'aborted' });
      return route.abort();
    }
    const target = LOCAL_API.replace(/\/api\/v1$/, '') + url.pathname + url.search;
    hits.push({ url: url.href, action: 'redirected' });
    try {
      const response = await route.fetch({ url: target, maxRedirects: 0 });
      return await route.fulfill({ response });
    } catch (e) {
      // Peticion en vuelo cuando el test termina y el contexto se cierra: no es un fallo de la prueba.
      if (/disposed|closed|Target page|Test ended/i.test(String(e))) return;
      throw e;
    }
  });
  await context.route(/^https:\/\/([\w-]+\.)*bappsearch\.com\//, async (route) => {
    hits.push({ url: route.request().url(), action: 'stubbed' });
    return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>pasarela simulada</title>' });
  });
}

function makeApi(request: APIRequestContext, session: Session): ApiClient {
  const headers = { Authorization: `Bearer ${session.accessToken}` };
  const url = (p: string) => `${LOCAL_API}${p.startsWith('/') ? p : '/' + p}`;
  return {
    session,
    get: (p, init) => request.get(url(p), { headers, params: init?.params, failOnStatusCode: false }),
    post: (p, data) => request.post(url(p), { headers, data, failOnStatusCode: false }),
    put: (p, data) => request.put(url(p), { headers, data, failOnStatusCode: false }),
    patch: (p, data) => request.patch(url(p), { headers, data, failOnStatusCode: false }),
    delete: (p) => request.delete(url(p), { headers, failOnStatusCode: false }),
  };
}

interface Fixtures {
  /** Registro de peticiones externas interceptadas durante el test. */
  externalHits: ExternalHit[];
  /** Autentica el navegador como la cuenta indicada (inyecta la sesion antes de navegar). */
  signIn: (key: AccountKey) => Promise<Session>;
  /** Cliente HTTP directo al backend local autenticado como la cuenta indicada. */
  apiAs: (key: AccountKey) => ApiClient;
  /** Cliente HTTP sin autenticar. */
  anonApi: ApiClient;
  _isolation: void;
}

export const test = base.extend<Fixtures>({
  externalHits: async ({}, use) => {
    await use([]);
  },

  _isolation: [
    async ({ context, externalHits, baseURL }, use) => {
      await installIsolation(context, externalHits, baseURL);
      await use();
    },
    { auto: true },
  ],

  signIn: async ({ page }, use) => {
    await use(async (key: AccountKey) => {
      const s = loadSession(key);
      const user = {
        id: s.role === 'PROVIDER' ? (s.providerId ?? s.userId) : s.userId,
        email: s.email,
        role: s.role,
        access_token: s.accessToken,
        token: s.accessToken,
        refresh_token: s.refreshToken ?? undefined,
        user_id: s.userId,
        provider_id: s.providerId ?? undefined,
        client_id: s.clientId ?? undefined,
        terms_accepted: true,
      };
      await page.addInitScript(
        ({ user, token, refresh }) => {
          localStorage.setItem('user_data', JSON.stringify(user));
          localStorage.setItem('token', token);
          if (refresh) localStorage.setItem('refresh_token', refresh);
          localStorage.setItem('bapp_welcome_seen', '1');
          sessionStorage.setItem('bapp_tab_onboarding_seen', '1');
        },
        { user, token: s.accessToken, refresh: s.refreshToken },
      );
      return s;
    });
  },

  apiAs: async ({ request }, use) => {
    await use((key: AccountKey) => makeApi(request, loadSession(key)));
  },

  anonApi: async ({ request }, use) => {
    const url = (p: string) => `${LOCAL_API}${p.startsWith('/') ? p : '/' + p}`;
    await use({
      session: undefined as unknown as Session,
      get: (p, init) => request.get(url(p), { params: init?.params, failOnStatusCode: false }),
      post: (p, data) => request.post(url(p), { data, failOnStatusCode: false }),
      put: (p, data) => request.put(url(p), { data, failOnStatusCode: false }),
      patch: (p, data) => request.patch(url(p), { data, failOnStatusCode: false }),
      delete: (p) => request.delete(url(p), { failOnStatusCode: false }),
    });
  },
});

export { expect };
