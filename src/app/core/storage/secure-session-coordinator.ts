import { SessionCredentials } from './native-credential-vault';

/** Puerto de almacenamiento; la instancia concreta se suministrará al integrar. */
export interface SecureSessionStore {
  read(): Promise<SessionCredentials | null>;
  write(credentials: SessionCredentials): Promise<void>;
  remove(): Promise<void>;
  markReauthenticationRequired(): Promise<void>;
}

export type SecureSessionState = 'uninitialized' | 'anonymous' | 'authenticated' | 'error';

/**
 * Coordina operaciones de sesión sobre un almacén seguro sin leer ni modificar
 * almacenamiento legado. No se conecta automáticamente al ciclo de la app.
 */
export class SecureSessionCoordinator {
  private epoch = 0;
  private tail: Promise<void> = Promise.resolve();
  private credentials: SessionCredentials | null = null;
  private state: SecureSessionState = 'uninitialized';
  private refreshInFlight?: Promise<boolean>;
  private requiresCleanup = false;

  constructor(private readonly store: SecureSessionStore) {}

  getState(): SecureSessionState { return this.state; }
  requiresUserReauthentication(): boolean { return this.requiresCleanup; }
  getAccessToken(): string | null { return this.credentials?.accessToken ?? null; }
  getCredentials(): SessionCredentials | null { return this.credentials ? { ...this.credentials } : null; }

  private enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.tail.then(operation);
    this.tail = result.then(() => undefined, () => undefined);
    return result;
  }

  /** Restaura únicamente la sesión segura ya existente; no migra datos antiguos. */
  restore(): Promise<void> {
    const epoch = this.epoch;
    return this.enqueue(async () => {
      if (epoch !== this.epoch) return;
      try {
        const credentials = await this.store.read();
        if (epoch !== this.epoch) return;
        if (this.requiresCleanup && credentials) {
          this.credentials = null;
          this.state = 'error';
          throw new Error('La sesión segura requiere limpieza');
        }
        this.credentials = credentials ? { ...credentials } : null;
        this.state = credentials ? 'authenticated' : 'anonymous';
      } catch {
        if (epoch !== this.epoch) return;
        this.credentials = null;
        this.state = 'error';
        if (this.requiresCleanup) throw new Error('La sesión segura requiere limpieza');
        throw new Error('No se pudo restaurar la sesión segura');
      }
    });
  }

  /** Reemplaza una sesión legada por un marcador que exige login interactivo. */
  requireReauthentication(): Promise<void> {
    const epoch = ++this.epoch;
    this.refreshInFlight = undefined;
    this.credentials = null;
    this.state = 'error';
    this.requiresCleanup = true;
    return this.enqueue(async () => {
      if (epoch !== this.epoch) return;
      try {
        await this.store.markReauthenticationRequired();
        if (epoch !== this.epoch) return;
      } catch {
        if (epoch === this.epoch) this.state = 'error';
        throw new Error('No se pudo exigir un nuevo inicio de sesión');
      }
    });
  }

  /** Persiste antes de publicar la sesión; una operación posterior invalida esta. */
  login(credentials: SessionCredentials): Promise<void> {
    const epoch = ++this.epoch;
    this.refreshInFlight = undefined;
    const snapshot = { ...credentials };
    this.credentials = null;
    this.state = 'uninitialized';
    this.requiresCleanup = true;
    return this.enqueue(async () => {
      if (epoch !== this.epoch) return;
      try {
        if (this.requiresCleanup) {
          // El marcador evita recuperar una sesión anterior si una escritura falla o se interrumpe.
          await this.store.markReauthenticationRequired();
          if (epoch !== this.epoch) return;
        }
        await this.store.write(snapshot);
        if (epoch !== this.epoch) return;
        this.credentials = snapshot;
        this.state = 'authenticated';
        this.requiresCleanup = false;
      } catch {
        if (epoch !== this.epoch) return;
        this.credentials = null;
        this.state = 'error';
        this.requiresCleanup = true;
        throw new Error('No se pudo guardar la sesión segura');
      }
    });
  }

  /** Una respuesta de refresh solo puede aplicar a la generación que la inició. */
  refresh(operation: (current: SessionCredentials) => Promise<SessionCredentials>): Promise<boolean> {
    if (this.refreshInFlight) return this.refreshInFlight;
    const pending = this.performRefresh(operation);
    this.refreshInFlight = pending;
    void pending.then(
      () => { if (this.refreshInFlight === pending) this.refreshInFlight = undefined; },
      () => { if (this.refreshInFlight === pending) this.refreshInFlight = undefined; },
    );
    return pending;
  }

  private async performRefresh(operation: (current: SessionCredentials) => Promise<SessionCredentials>): Promise<boolean> {
    if (this.state !== 'authenticated' || !this.credentials) return false;
    const epoch = this.epoch;
    const current = { ...this.credentials };
    const marked = await this.enqueue(async () => {
      if (epoch !== this.epoch || this.state !== 'authenticated') return false;
      try {
        await this.store.markReauthenticationRequired();
        return epoch === this.epoch;
      } catch {
        if (epoch !== this.epoch) return false;
        this.credentials = null;
        this.state = 'error';
        this.requiresCleanup = true;
        throw new Error('No se pudo preparar la renovación segura');
      }
    });
    if (!marked) return false;
    let updated: SessionCredentials;
    try {
      updated = await operation(current);
    } catch {
      if (epoch !== this.epoch) return false;
      this.credentials = null;
      this.state = 'error';
      this.requiresCleanup = true;
      throw new Error('No se pudo renovar la sesión segura');
    }
    const snapshot = { ...updated };
    return this.enqueue(async () => {
      if (epoch !== this.epoch || this.state !== 'authenticated') return false;
      try {
        await this.store.write(snapshot);
        if (epoch !== this.epoch) return false;
        this.credentials = snapshot;
        return true;
      } catch {
        if (epoch !== this.epoch) return false;
        this.credentials = null;
        this.state = 'error';
        this.requiresCleanup = true;
        throw new Error('No se pudo guardar la sesión renovada');
      }
    });
  }

  /** Invalida memoria inmediatamente y espera la eliminación antes de finalizar. */
  logout(): Promise<void> {
    const epoch = ++this.epoch;
    this.refreshInFlight = undefined;
    this.credentials = null;
    this.state = 'anonymous';
    this.requiresCleanup = true;
    return this.enqueue(async () => {
      try {
        if (epoch !== this.epoch) return;
        await this.store.markReauthenticationRequired();
        if (epoch !== this.epoch) return;
        await this.store.remove();
        this.requiresCleanup = false;
      } catch {
        if (epoch === this.epoch) this.state = 'error';
        throw new Error('No se pudo eliminar la sesión segura');
      }
    });
  }
}