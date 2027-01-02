import { inject, InjectionToken } from '@angular/core';
import { Subject } from 'rxjs';
import { Capacitor } from '@capacitor/core';
import { NativeCredentialVault, NativeSecureStoragePort } from './native-credential-vault';
import { SecureSessionCoordinator } from './secure-session-coordinator';
import { environment } from '../../../environments/environment';

/** Desactivado hasta que se validen las instalaciones y la estrategia de sesión. */
export const NATIVE_CREDENTIALS_ENABLED = new InjectionToken<boolean>('NATIVE_CREDENTIALS_ENABLED', {
  providedIn: 'root',
  factory: () => environment.enableSecureSessionStorage,
});

export interface NativePluginAvailability {
  isNativePlatform(): boolean;
  getPlatform(): string;
  isPluginAvailable(name: string): boolean;
}

// Los proxies de Capacitor pueden exponer `then`: no resolver una promesa con
// el proxy directamente, porque JavaScript lo trataría como un thenable.
type PluginLoader = () => Promise<{ plugin: NativeSecureStoragePort }>;

/**
 * Integración explícita: por defecto no importa el plugin ni crea un almacén.
 * No migra, borra ni inspecciona los almacenes anteriores.
 */
export class NativeCredentialIntegration {
  private vaultPromise?: Promise<NativeCredentialVault>;
  private coordinatorPromise?: Promise<SecureSessionCoordinator>;
  private coordinatorInstance?: SecureSessionCoordinator;
  private readonly invalidated = new Subject<void>();
  readonly sessionInvalidated$ = this.invalidated.asObservable();

  constructor(
    private readonly enabled: boolean,
    private readonly platform: NativePluginAvailability = Capacitor,
    private readonly loadPlugin: PluginLoader = async () => {
      const { SecureStorage } = await import('@aparajita/capacitor-secure-storage');
      return { plugin: SecureStorage };
    },
  ) {}

  isEnabled(): boolean {
    return this.enabled;
  }

  async open(): Promise<NativeCredentialVault> {
    if (!this.enabled) throw new Error('Integración de credenciales nativas desactivada');
    if (!this.platform.isNativePlatform() || !['ios', 'android'].includes(this.platform.getPlatform()) ||
      !this.platform.isPluginAvailable('SecureStorage')) {
      throw new Error('Plugin de credenciales nativas no disponible');
    }
    if (!this.vaultPromise) {
      this.vaultPromise = this.loadPlugin()
        .then(({ plugin }) => new NativeCredentialVault(plugin))
        .catch(() => {
          this.vaultPromise = undefined;
          throw new Error('No se pudo cargar el plugin de credenciales');
        });
    }
    return this.vaultPromise;
  }

  /** Se crea solo bajo petición explícita y no restaura ni migra la sesión. */
  async openSession(): Promise<SecureSessionCoordinator> {
    if (!this.coordinatorPromise) {
      this.coordinatorPromise = this.open()
        .then(vault => {
          this.coordinatorInstance = new SecureSessionCoordinator(vault);
          return this.coordinatorInstance;
        })
        .catch(() => {
          this.coordinatorPromise = undefined;
          throw new Error('No se pudo abrir la sesión segura');
        });
    }
    return this.coordinatorPromise;
  }

  getLoadedSession(): SecureSessionCoordinator | null {
    return this.coordinatorInstance ?? null;
  }

  async requireReauthentication(): Promise<void> {
    const coordinator = await this.openSession();
    await coordinator.requireReauthentication();
    this.invalidated.next();
  }
}

/** Disponible para futuras integraciones explícitas; no se invoca automáticamente. */
export const NATIVE_CREDENTIAL_INTEGRATION = new InjectionToken<NativeCredentialIntegration>(
  'NATIVE_CREDENTIAL_INTEGRATION', {
    providedIn: 'root',
    factory: () => new NativeCredentialIntegration(inject(NATIVE_CREDENTIALS_ENABLED)),
  },
);