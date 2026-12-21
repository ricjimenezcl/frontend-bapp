/**
 * Cuentas sinteticas del seed E2E (e2e/infra/seed.py). Deben coincidir con el seed.
 * La contrasena es solo para el backend local aislado.
 */
export const PASSWORD = process.env['E2E_PASSWORD'] ?? 'E2e-Passw0rd!';
export const EMAIL_DOMAIN = 'bapp-e2e.dev';

export const LOCAL_API_PORT = process.env['E2E_API_PORT'] ?? '8765';
export const LOCAL_API = process.env['E2E_API_URL'] ?? `http://127.0.0.1:${LOCAL_API_PORT}/api/v1`;

/** Backend de produccion al que apunta src/environments/environment.ts: SIEMPRE se redirige. */
export const PROD_API_ORIGIN = 'https://backend-bapp.onrender.com';

export type AccountKey =
  | 'admin'
  | 'client_free'
  | 'client_other'
  | 'client_premium'
  | 'client_expired'
  | 'client_unverified'
  | 'client_limit'
  | 'client_ui'
  | 'client_activate'
  | 'client_delete'
  | 'client_idem'
  | 'provider_unverified'
  | 'provider_incomplete'
  | 'provider_free'
  | 'provider_free_full'
  | 'provider_plan'
  | 'provider_plan_expired';

export type Role = 'ADMIN' | 'CLIENT' | 'PROVIDER';

export const ACCOUNTS: Record<AccountKey, { role: Role; description: string }> = {
  admin: { role: 'ADMIN', description: 'Administrador' },
  client_free: { role: 'CLIENT', description: 'Cliente sin plan' },
  client_other: { role: 'CLIENT', description: 'Segundo cliente (pruebas IDOR)' },
  client_premium: { role: 'CLIENT', description: 'Cliente con plan vigente' },
  client_expired: { role: 'CLIENT', description: 'Cliente con plan vencido' },
  client_unverified: { role: 'CLIENT', description: 'Cliente con email sin verificar' },
  client_limit: { role: 'CLIENT', description: 'Cliente dedicado al limite de busquedas diarias' },
  client_ui: { role: 'CLIENT', description: 'Cliente para flujos de UI' },
  client_activate: { role: 'CLIENT', description: 'Cliente para activacion premium en desarrollo' },
  client_delete: { role: 'CLIENT', description: 'Cliente desechable (eliminacion de cuenta)' },
  client_idem: { role: 'CLIENT', description: 'Cliente para idempotencia de webhooks (se vuelve premium)' },
  provider_unverified: { role: 'PROVIDER', description: 'Proveedor sin verificacion de identidad' },
  provider_incomplete: { role: 'PROVIDER', description: 'Proveedor sin RUN ni telefono' },
  provider_free: { role: 'PROVIDER', description: 'Proveedor verificado, 0 servicios' },
  provider_free_full: { role: 'PROVIDER', description: 'Proveedor verificado con 2 servicios gratuitos usados' },
  provider_plan: { role: 'PROVIDER', description: 'Proveedor con 2 slots de pago libres' },
  provider_plan_expired: { role: 'PROVIDER', description: 'Proveedor con slot de pago vencido' },
};

export const emailOf = (key: AccountKey): string => `e2e.${key}@${EMAIL_DOMAIN}`;

/** Cuentas que se pueden autenticar (client_unverified falla a proposito con EMAIL_NOT_VERIFIED). */
export const LOGGABLE: AccountKey[] = (Object.keys(ACCOUNTS) as AccountKey[]).filter(
  (k) => k !== 'client_unverified',
);

export interface Session {
  key: AccountKey;
  email: string;
  role: Role;
  userId: number;
  providerId: number | null;
  clientId: number | null;
  accessToken: string;
  refreshToken: string | null;
}
