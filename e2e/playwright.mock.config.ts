import { defineConfig } from '@playwright/test';
import baseConfig from '../playwright.config';

// Los escenarios con respuestas simuladas no necesitan sembrar ni arrancar el backend E2E.
export default defineConfig({
  ...baseConfig,
  testDir: '.',
  testMatch: ['guest-provider-access.spec.ts', 'service-search-avatar.mock.spec.ts', 'guest-provider-dashboard.mock.spec.ts'],
  globalSetup: undefined,
  outputDir: './test-results',
});