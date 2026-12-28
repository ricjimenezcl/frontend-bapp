import { Capacitor } from '@capacitor/core';

/** Contrato mínimo compatible con el API del proveedor nativo. */
export interface NativeSecureStoragePort {
  get(key: string, convertDate?: boolean, sync?: boolean, ...nativeOptions: unknown[]): Promise<unknown>;
  set(key: string, value: Record<string, unknown>, convertDate?: boolean, sync?: boolean, ...nativeOptions: unknown[]): Promise<void>;
  remove(key: string, sync?: boolean): Promise<boolean>;
}

export interface SessionCredentials {
  accessToken: string;
  refreshToken?: string;
}

/**
 * Adaptador de credenciales para la integración nativa. No lee ni modifica
 * almacenes legados; la creación y activación se controlan por separado.
 */
export class NativeCredentialVault {
  private readonly key = 'bapp_session_credentials_v1';

  constructor(private readonly storage: NativeSecureStoragePort) {}

  private ensureNative(): void {
    const platform = Capacitor.getPlatform();
    if (!Capacitor.isNativePlatform() || (platform !== 'ios' && platform !== 'android')) {
      throw new Error('Almacenamiento seguro nativo no disponible');
    }
  }

  async read(): Promise<SessionCredentials | null> {
    this.ensureNative();
    let value: unknown;
    try {
      value = await this.storage.get(this.key, false, false, 1);
    } catch {
      throw new Error('No se pudieron leer las credenciales seguras');
    }
    if (value === null) return null;
    if (typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('Formato de credenciales seguras inválido');
    }
    const record = value as Record<string, unknown>;
    if (record['version'] === 1 && record['state'] === 'reauthentication-required') {
      throw new Error('La sesión segura requiere un nuevo inicio de sesión');
    }
    if (record['version'] !== 1 || typeof record['accessToken'] !== 'string' || !record['accessToken'] ||
      (record['refreshToken'] !== undefined && (typeof record['refreshToken'] !== 'string' || !record['refreshToken']))) {
      throw new Error('Formato de credenciales seguras inválido');
    }
    const credentials: SessionCredentials = { accessToken: record['accessToken'] };
    if (typeof record['refreshToken'] === 'string') credentials.refreshToken = record['refreshToken'];
    return credentials;
  }

  async write(credentials: SessionCredentials): Promise<void> {
    this.ensureNative();
    if (typeof credentials.accessToken !== 'string' || !credentials.accessToken ||
      (credentials.refreshToken !== undefined && (typeof credentials.refreshToken !== 'string' || !credentials.refreshToken))) {
      throw new Error('Credenciales inválidas');
    }
    const record: Record<string, unknown> = { version: 1, accessToken: credentials.accessToken };
    if (credentials.refreshToken !== undefined) record['refreshToken'] = credentials.refreshToken;
    try {
      // sync=false por operación: no sincronizar credenciales mediante iCloud.
      await this.storage.set(this.key, record, false, false, 1);
    } catch {
      throw new Error('No se pudieron guardar las credenciales seguras');
    }
  }

  async remove(): Promise<void> {
    this.ensureNative();
    try {
      await this.storage.remove(this.key, false);
    } catch {
      throw new Error('No se pudieron eliminar las credenciales seguras');
    }
  }

  /** Marca durablemente una sesión que no debe restaurarse tras reiniciar. */
  async markReauthenticationRequired(): Promise<void> {
    this.ensureNative();
    try {
      await this.storage.set(this.key, { version: 1, state: 'reauthentication-required' }, false, false, 1);
    } catch {
      throw new Error('No se pudo marcar la sesión para reautenticación');
    }
  }
}