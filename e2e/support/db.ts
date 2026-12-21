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

const REDIS_PORT = process.env['E2E_REDIS_PORT'] ?? '56379';

/**
 * Borra los contadores del limite diario de busquedas de todos los clientes (solo Redis E2E aislado).
 * Permite que pruebas de otros temas (p. ej. enmascarado) hagan varias busquedas con cuentas gratuitas.
 */
export function resetDailySearchLimits(): void {
  if (REDIS_PORT === '6379') throw new Error('ABORTADO: el puerto 6379 no es el Redis E2E aislado.');
  execFileSync(
    'redis-cli',
    ['-p', REDIS_PORT, 'EVAL', "local k=redis.call('keys',ARGV[1]) for i=1,#k do redis.call('del',k[i]) end return #k", '0', 'rate:client:provider-search:*'],
    { encoding: 'utf-8' },
  );
}
