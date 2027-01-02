/** Validate the API target before starting infrastructure or making requests. */
export function assertLocalApiTarget(apiUrl: string, port: string): void {
  if (!/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535) {
    throw new Error('ABORTADO: E2E_API_PORT debe ser un puerto TCP válido.');
  }

  let url: URL;
  try {
    url = new URL(apiUrl);
  } catch {
    throw new Error('ABORTADO: E2E_API_URL no es una URL válida.');
  }

  if (
    url.protocol !== 'http:' ||
    url.hostname !== '127.0.0.1' ||
    url.port !== port ||
    url.pathname !== '/api/v1' ||
    url.username !== '' ||
    url.password !== '' ||
    url.search !== '' ||
    url.hash !== ''
  ) {
    throw new Error('ABORTADO: E2E_API_URL debe apuntar a la API local y al puerto E2E configurado.');
  }
}

/** An arbitrary existing local service is not proven disposable. */
export function assertInfraNotSkipped(skipInfra: string | undefined): void {
  if (skipInfra === '1') {
    throw new Error('ABORTADO: no se admite reutilizar infraestructura E2E sin verificar su propiedad.');
  }
}