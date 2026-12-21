import { defineConfig, devices } from '@playwright/test';

/**
 * playwright.config.ts — frontend-bapp
 *
 * - La app corre en Capacitor WebView: proyecto principal movil (390x844) + movil pequeno (360x740)
 *   y un control de escritorio para detectar regresiones de layout.
 * - globalSetup levanta el backend AISLADO (PostgreSQL/Redis temporales, claves externas vacias),
 *   re-aplica el seed y autentica las cuentas sinteticas. Nunca se usa produccion.
 * - Las peticiones del navegador a produccion (environment.ts) se redirigen al backend local desde
 *   e2e/support/test.ts, sin tocar src/.
 * - Los casos etiquetados @ui se repiten en los tres proyectos; el resto (API, limites, seguridad,
 *   pagos por contrato) solo corre en mobile-390 porque modifica el estado del seed.
 */

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4200';

const launchOptions = process.env.PLAYWRIGHT_EXECUTABLE_PATH
  ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH }
  : process.platform === 'darwin'
    ? { executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' }
    : undefined;

export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/test-results',
  globalSetup: './e2e/support/global-setup.ts',
  timeout: 30_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: Number(process.env.E2E_WORKERS ?? 1),
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'e2e/playwright-report', open: 'never' }],
    ['json', { outputFile: 'e2e/playwright-report/results.json' }],
  ],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    launchOptions,
  },
  projects: [
    {
      name: 'mobile-390',
      use: { ...devices['iPhone 12'], defaultBrowserType: 'chromium' },
    },
    {
      name: 'mobile-360',
      grep: /@ui/,
      use: {
        ...devices['Pixel 5'],
        viewport: { width: 360, height: 740 },
        defaultBrowserType: 'chromium',
      },
    },
    {
      name: 'desktop-control',
      grep: /@ui/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    command: 'npx ng serve --port 4200',
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
