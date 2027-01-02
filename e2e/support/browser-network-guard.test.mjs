import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { chromium } from '@playwright/test';
import { blockOtherBrowserOrigins, localFrontendOrigin } from './browser-network-guard.ts';

test('solo acepta origen HTTP de frontend local', () => {
  assert.equal(localFrontendOrigin('http://localhost:4200'), 'http://localhost:4200');
  assert.equal(localFrontendOrigin('http://127.0.0.1:4200/page'), 'http://127.0.0.1:4200');
  for (const value of [undefined, 'not a url', 'https://localhost:4200',
    'http://localhost.example:4200', 'http://user:pass@localhost:4200',
    'http://localhost:4200/?token=value']) {
    assert.throws(() => localFrontendOrigin(value));
  }
});

test('el contexto bloquea peticiones HTTP a un origen local distinto', async () => {
  let blockedHits = 0;
  const allowed = createServer((_req, res) => res.end('<!doctype html><title>local</title>'));
  const blocked = createServer((_req, res) => { blockedHits++; res.end('unexpected'); });
  let browser;
  try {
    await Promise.all([allowed, blocked].map(server => new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    })));
    const allowedOrigin = `http://127.0.0.1:${allowed.address().port}`;
    const blockedOrigin = `http://127.0.0.1:${blocked.address().port}`;
    browser = await chromium.launch({
      headless: true,
      executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    });
    const context = await browser.newContext({ serviceWorkers: 'block' });
    await blockOtherBrowserOrigins(context, new Set([allowedOrigin]));
    const page = await context.newPage();
    await page.goto(allowedOrigin);
    assert.equal(await page.title(), 'local');
    const result = await page.evaluate(async url => {
      try { await fetch(url); return 'not-blocked'; } catch { return 'blocked'; }
    }, blockedOrigin);
    assert.equal(result, 'blocked');
    assert.equal(blockedHits, 0);
  } finally {
    await browser?.close();
    await Promise.all([allowed, blocked].filter(server => server.listening).map(server => new Promise(resolve => server.close(resolve))));
  }
});