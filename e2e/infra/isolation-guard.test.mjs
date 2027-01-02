import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

test('los scripts fallan antes de iniciar o eliminar recursos no verificados', () => {
  const stateDir = mkdtempSync(join(tmpdir(), 'bapp-guard-test-'));
  const pgDir = join(stateDir, 'pgdata');
  mkdirSync(pgDir);
  const sentinel = join(pgDir, 'sentinel');
  writeFileSync(sentinel, 'datos de prueba');
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  try {
    for (const [script, args] of [
      ['up.sh', []],
      ['down.sh', ['--purge']],
      ['aux_backend.sh', ['start']],
    ]) {
      assert.throws(() => execFileSync('bash', [join(scriptDir, script), ...args], {
        env: { ...process.env, E2E_STATE_DIR: stateDir },
        stdio: 'pipe',
      }), error => error.status === 1 && String(error.stderr).includes('aislamiento y propiedad verificables'));
      assert.equal(readFileSync(sentinel, 'utf8'), 'datos de prueba');
    }
  } finally {
    rmSync(stateDir, { recursive: true, force: true });
  }
});