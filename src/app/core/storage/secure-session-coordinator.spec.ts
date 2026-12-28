import { SessionCredentials } from './native-credential-vault';
import { SecureSessionCoordinator, SecureSessionStore } from './secure-session-coordinator';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

describe('SecureSessionCoordinator: flujo aislado', () => {
  let store: jasmine.SpyObj<SecureSessionStore>;
  let coordinator: SecureSessionCoordinator;
  const original: SessionCredentials = { accessToken: 'SYNTHETIC_OLD', refreshToken: 'SYNTHETIC_REFRESH' };

  beforeEach(() => {
    store = jasmine.createSpyObj('store', ['read', 'write', 'remove', 'markReauthenticationRequired']);
    store.read.and.resolveTo(null);
    store.write.and.resolveTo();
    store.remove.and.resolveTo();
    store.markReauthenticationRequired.and.resolveTo();
    coordinator = new SecureSessionCoordinator(store);
  });

  it('restaura una sesión segura o indica ausencia', async () => {
    await coordinator.restore();
    expect(coordinator.getState()).toBe('anonymous');
    store.read.and.resolveTo(original);
    await coordinator.restore();
    expect(coordinator.getState()).toBe('authenticated');
    expect(coordinator.getAccessToken()).toBe(original.accessToken);
  });

  it('guarda antes de publicar login y borra al salir', async () => {
    const write = deferred<void>();
    store.write.and.returnValue(write.promise);
    const login = coordinator.login(original);
    expect(coordinator.getAccessToken()).toBeNull();
    write.resolve();
    await login;
    expect(coordinator.getAccessToken()).toBe(original.accessToken);
    await coordinator.logout();
    expect(store.remove).toHaveBeenCalledTimes(1);
    expect(coordinator.getState()).toBe('anonymous');
    expect(coordinator.getAccessToken()).toBeNull();
  });

  it('no restaura una lectura que termina después de logout', async () => {
    const read = deferred<SessionCredentials | null>();
    store.read.and.returnValue(read.promise);
    const restore = coordinator.restore();
    await Promise.resolve();
    const logout = coordinator.logout();
    read.resolve(original);
    await Promise.all([restore, logout]);
    expect(coordinator.getState()).toBe('anonymous');
    expect(coordinator.getAccessToken()).toBeNull();
  });

  it('logout espera la escritura anterior y evita resucitar una sesión', async () => {
    const write = deferred<void>();
    const started = deferred<void>();
    store.write.and.callFake(() => { started.resolve(); return write.promise; });
    const login = coordinator.login(original);
    await started.promise;
    const logout = coordinator.logout();
    expect(coordinator.getAccessToken()).toBeNull();
    expect(store.remove).not.toHaveBeenCalled();
    write.resolve();
    await Promise.all([login, logout]);
    expect(store.remove).toHaveBeenCalledTimes(1);
    expect(coordinator.getState()).toBe('anonymous');
  });

  it('descarta refresh tardío después de logout', async () => {
    await coordinator.login(original);
    const response = deferred<SessionCredentials>();
    const started = deferred<void>();
    const refresh = coordinator.refresh(() => { started.resolve(); return response.promise; });
    await started.promise;
    await coordinator.logout();
    response.resolve({ accessToken: 'SYNTHETIC_NEW' });
    expect(await refresh).toBeFalse();
    expect(store.write).toHaveBeenCalledTimes(1);
    expect(coordinator.getAccessToken()).toBeNull();
  });

  it('comparte refresh concurrente y persiste el token renovado', async () => {
    await coordinator.login(original);
    const response = deferred<SessionCredentials>();
    const started = deferred<void>();
    const operation = jasmine.createSpy('refresh').and.callFake(() => { started.resolve(); return response.promise; });
    const first = coordinator.refresh(operation);
    const second = coordinator.refresh(operation);
    await started.promise;
    expect(operation).toHaveBeenCalledTimes(1);
    response.resolve({ accessToken: 'SYNTHETIC_NEW' });
    expect(await first).toBeTrue();
    expect(await second).toBeTrue();
    expect(coordinator.getAccessToken()).toBe('SYNTHETIC_NEW');
    expect(store.write).toHaveBeenCalledTimes(2);
  });

  it('conserva un marcador persistente si el refresh falla y se reinicia', async () => {
    let disk: SessionCredentials | 'reauth' | null = null;
    const durableStore: SecureSessionStore = {
      read: async () => { if (disk === 'reauth') throw new Error('reauth'); return disk; },
      write: async value => { disk = value; },
      remove: async () => { disk = null; },
      markReauthenticationRequired: async () => { disk = 'reauth'; },
    };
    const first = new SecureSessionCoordinator(durableStore);
    await first.login(original);
    await expectAsync(first.refresh(async () => { throw new Error('fallo sintético'); }))
      .toBeRejectedWithError('No se pudo renovar la sesión segura');
    const restarted = new SecureSessionCoordinator(durableStore);
    await expectAsync(restarted.restore()).toBeRejectedWithError('No se pudo restaurar la sesión segura');
    expect(restarted.getAccessToken()).toBeNull();
    await restarted.logout();
    await restarted.restore();
    expect(restarted.getState()).toBe('anonymous');
  });

  it('no envía refresh si no logra guardar el marcador', async () => {
    await coordinator.login(original);
    store.markReauthenticationRequired.and.rejectWith(new Error('fallo sintético'));
    const operation = jasmine.createSpy('refresh');
    await expectAsync(coordinator.refresh(operation)).toBeRejectedWithError('No se pudo preparar la renovación segura');
    expect(operation).not.toHaveBeenCalled();
    expect(coordinator.getAccessToken()).toBeNull();
    expect(coordinator.getState()).toBe('error');
  });

  it('no elimina la sesión cuando falla el marcador previo al logout', async () => {
    await coordinator.login(original);
    store.markReauthenticationRequired.and.rejectWith(new Error('fallo sintético'));
    await expectAsync(coordinator.logout()).toBeRejectedWithError('No se pudo eliminar la sesión segura');
    expect(store.remove).not.toHaveBeenCalled();
    expect(coordinator.getAccessToken()).toBeNull();
    expect(coordinator.getState()).toBe('error');
  });

  it('mantiene estado explícito si fallan lectura, escritura o eliminación', async () => {
    store.read.and.rejectWith(new Error('SYNTHETIC_SECRET'));
    await expectAsync(coordinator.restore()).toBeRejectedWithError('No se pudo restaurar la sesión segura');
    expect(coordinator.getState()).toBe('error');
    store.write.and.rejectWith(new Error('SYNTHETIC_SECRET'));
    await expectAsync(coordinator.login(original)).toBeRejectedWithError('No se pudo guardar la sesión segura');
    store.remove.and.rejectWith(new Error('SYNTHETIC_SECRET'));
    await expectAsync(coordinator.logout()).toBeRejectedWithError('No se pudo eliminar la sesión segura');
    expect(coordinator.getState()).toBe('error');
    expect(coordinator.getAccessToken()).toBeNull();
  });

  it('no restaura credenciales anteriores después de fallar el refresh', async () => {
    await coordinator.login(original);
    store.write.and.rejectWith(new Error('SYNTHETIC_SECRET'));
    await expectAsync(coordinator.refresh(async () => ({ accessToken: 'SYNTHETIC_NEW' })))
      .toBeRejectedWithError('No se pudo guardar la sesión renovada');
    store.read.and.resolveTo(original);
    await expectAsync(coordinator.restore()).toBeRejectedWithError('La sesión segura requiere limpieza');
    store.write.and.resolveTo();
    await coordinator.login(original);
    expect(coordinator.getAccessToken()).toBe(original.accessToken);
    await coordinator.logout();
    store.read.and.resolveTo(null);
    await coordinator.restore();
    expect(coordinator.getState()).toBe('anonymous');
  });
});