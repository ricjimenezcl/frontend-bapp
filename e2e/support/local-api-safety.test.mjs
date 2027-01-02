import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assertInfraNotSkipped, assertLocalApiTarget } from './local-api-safety.ts';

test('acepta únicamente el destino loopback y puerto E2E configurados', () => {
  assert.doesNotThrow(() => assertLocalApiTarget('http://127.0.0.1:8765/api/v1', '8765'));
  assert.doesNotThrow(() => assertLocalApiTarget('http://127.0.0.1:9876/api/v1', '9876'));
});

test('rechaza destinos remotos, ambiguos o de otro puerto', () => {
  for (const url of [
    'https://example.com/api/v1',
    'http://localhost:8765/api/v1',
    'http://127.0.0.1.evil.example:8765/api/v1',
    'http://127.0.0.1:9999/api/v1',
    'http://user:pass@127.0.0.1:8765/api/v1',
    'http://127.0.0.1:8765/api/v1?redirect=external',
    'http://127.0.0.1:8765/api/v1#fragment',
    'http://127.0.0.1:8765/other',
    'not a url',
  ]) assert.throws(() => assertLocalApiTarget(url, '8765'));
});

test('rechaza puertos inválidos o no canónicos', () => {
  for (const port of ['', '0', '08765', '65536', '8765x']) {
    assert.throws(() => assertLocalApiTarget('http://127.0.0.1:8765/api/v1', port));
  }
});

test('impide reutilizar infraestructura sin verificar su propiedad', () => {
  assert.throws(() => assertInfraNotSkipped('1'));
  assert.doesNotThrow(() => assertInfraNotSkipped(undefined));
});