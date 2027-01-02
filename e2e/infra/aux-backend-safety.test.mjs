import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

test('stop no termina un servicio ajeno que ocupa el puerto auxiliar', async () => {
  const stateDir = mkdtempSync(join(tmpdir(), 'bapp-aux-stop-test-'));
  const server = createServer();
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    execFileSync('bash', [join(dirname(fileURLToPath(import.meta.url)), 'aux_backend.sh'), 'stop'], {
      env: { ...process.env, E2E_STATE_DIR: stateDir, E2E_AUX_PORT: String(address.port) },
      stdio: 'pipe',
    });
    assert.equal(server.listening, true);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    rmSync(stateDir, { recursive: true, force: true });
  }
});

test('stop rechaza un PID registrado sin enviar señales ni borrar el archivo', async () => {
  const stateDir = mkdtempSync(join(tmpdir(), 'bapp-aux-pid-test-'));
  const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });
  try {
    await once(child, 'spawn');
    const pidFile = join(stateDir, 'aux-backend.pid');
    writeFileSync(pidFile, String(child.pid));
    assert.throws(() => execFileSync('bash', [join(dirname(fileURLToPath(import.meta.url)), 'aux_backend.sh'), 'stop'], {
      env: { ...process.env, E2E_STATE_DIR: stateDir },
      stdio: 'pipe',
    }), error => error.status === 1 && String(error.stderr).includes('no se envió ninguna señal'));
    assert.equal(child.exitCode, null);
    assert.equal(child.signalCode, null);
    process.kill(child.pid, 0);
    assert.equal(existsSync(pidFile), true);
  } finally {
    const exited = once(child, 'exit');
    child.kill();
    await exited;
    rmSync(stateDir, { recursive: true, force: true });
  }
});