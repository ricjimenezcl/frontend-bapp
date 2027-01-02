import type { BrowserContext } from '@playwright/test';

/** Additional browser HTTP guard; not an OS or backend network boundary. */
export async function blockOtherBrowserOrigins(
  context: BrowserContext,
  allowedOrigins: ReadonlySet<string>,
): Promise<void> {
  await context.route('**/*', async route => {
    let url: URL;
    try {
      url = new URL(route.request().url());
    } catch {
      await route.abort();
      return;
    }
    if ((url.protocol === 'http:' || url.protocol === 'https:') && allowedOrigins.has(url.origin)) {
      await route.continue();
      return;
    }
    await route.abort();
  });
}

/** Validate the configured local frontend origin; OS isolation is still required. */
export function localFrontendOrigin(baseURL: string | undefined): string {
  if (!baseURL) throw new Error('ABORTADO: falta BASE_URL local para E2E.');
  let url: URL;
  try {
    url = new URL(baseURL);
  } catch {
    throw new Error('ABORTADO: BASE_URL no es una URL válida.');
  }
  if (
    url.protocol !== 'http:' ||
    !['127.0.0.1', 'localhost'].includes(url.hostname) ||
    url.username || url.password || url.search || url.hash
  ) {
    throw new Error('ABORTADO: BASE_URL debe ser un origen HTTP local sin credenciales.');
  }
  return url.origin;
}