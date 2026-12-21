import { execFileSync } from 'child_process';
import * as path from 'path';

/**
 * Acceso SQL de solo desarrollo a la base E2E aislada (para preparar/verificar estado que la API no expone,
 * p. ej. vencer un plan). Se niega a operar contra un puerto distinto del de la base temporal.
 */
const PG_BIN = process.env['E2E_PG_BIN'] ?? '/opt/homebrew/opt/postgresql@16/bin';
const PG_PORT = process.env['E2E_PG_PORT'] ?? '55432';

export function sql(query: string): string {
  if (PG_PORT === '5432') throw new Error('ABORTADO: el puerto 5432 no es la base E2E aislada.');
  return execFileSync(
    path.join(PG_BIN, 'psql'),
    ['-h', '127.0.0.1', '-p', PG_PORT, '-U', 'bapp_e2e', 'bapp_e2e', '-tAc', query],
    { encoding: 'utf-8' },
  ).trim();
}
