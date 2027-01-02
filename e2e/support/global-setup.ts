import * as fs from 'fs';
import * as path from 'path';
import { execFileSync } from 'child_process';
import { ACCOUNTS, AccountKey, LOCAL_API, LOCAL_API_PORT, LOGGABLE, PASSWORD, Session, emailOf } from './accounts';
import { assertInfraNotSkipped, assertLocalApiTarget } from './local-api-safety';

export const SESSIONS_FILE = path.resolve(__dirname, '..', '.auth', 'sessions.json');

async function healthOk(): Promise<{ ok: boolean; environment?: string }> {
  try {
    const res = await fetch(LOCAL_API.replace(/\/api\/v1$/, '') + '/health');
    const body = (await res.json()) as { environment?: string };
    return { ok: res.ok, environment: body.environment };
  } catch {
    return { ok: false };
  }
}

/**
 * 1) Levanta el backend aislado (idempotente) y re-aplica el seed para partir de un estado conocido.
 * 2) Verifica que es el entorno de desarrollo local (nunca produccion).
 * 3) Autentica una vez cada cuenta (evita el rate limit de login de 5/min) y guarda las sesiones.
 */
export default async function globalSetup(): Promise<void> {
  // Validate before starting infrastructure or contacting the health endpoint.
  assertLocalApiTarget(LOCAL_API, LOCAL_API_PORT);
  assertInfraNotSkipped(process.env['E2E_SKIP_INFRA']);

  const login = (key: AccountKey) =>
    fetch(`${LOCAL_API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: emailOf(key), password: PASSWORD, role: ACCOUNTS[key].role }),
    });

  if (process.env['E2E_SKIP_INFRA'] !== '1') {
    execFileSync('bash', [path.resolve(__dirname, '..', 'infra', 'up.sh')], { stdio: 'inherit' });
  }

  const health = await healthOk();
  if (!health.ok) throw new Error(`Backend E2E no disponible en ${LOCAL_API}. Ver e2e/README.md`);
  if (health.environment !== 'development') {
    throw new Error(`ABORTADO: el backend reporta environment="${health.environment}" (se exige "development").`);
  }
  const sessions: Partial<Record<AccountKey, Session>> = {};
  for (const key of LOGGABLE) {
    let res = await login(key);
    // El login tiene rate limit por IP: si una corrida anterior lo agoto, se espera a que se libere.
    for (let attempt = 0; res.status === 429 && attempt < 3; attempt++) {
      await new Promise((r) => setTimeout(r, 62_000));
      res = await login(key);
    }
    if (!res.ok && key === 'client_delete' && res.status === 401) {
      // Cuenta desechable: ui-cuenta-y-utilidades la elimina. Sin re-sembrar solo falla ese test (CTA-008).
      console.warn('[e2e] client_delete ya fue eliminada: re-sembrar (down.sh + up.sh) para repetir CTA-008.');
      continue;
    }
    if (!res.ok) throw new Error(`Login del seed fallo para ${key}: ${res.status} ${await res.text()}`);
    const data = (await res.json()) as Record<string, any>;
    sessions[key] = {
      key,
      email: emailOf(key),
      role: ACCOUNTS[key].role,
      userId: data['user_id'],
      providerId: data['provider_id'] ?? null,
      clientId: data['client_id'] ?? null,
      accessToken: data['access_token'],
      refreshToken: data['refresh_token'] ?? null,
    };
  }

  fs.mkdirSync(path.dirname(SESSIONS_FILE), { recursive: true });
  const seedSrc = process.env['E2E_SEED_JSON'] ?? '/tmp/bapp-e2e/seed.json';
  fs.copyFileSync(seedSrc, path.resolve(path.dirname(SESSIONS_FILE), 'seed.json'));
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), { mode: 0o600 });
}
