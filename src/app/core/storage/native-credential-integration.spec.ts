import { Capacitor } from '@capacitor/core';
import { TestBed } from '@angular/core/testing';
import { NATIVE_CREDENTIAL_INTEGRATION, NativeCredentialIntegration, NativePluginAvailability } from './native-credential-integration';
import { NativeSecureStoragePort } from './native-credential-vault';

describe('NativeCredentialIntegration', () => {
  let platform: jasmine.SpyObj<NativePluginAvailability>;
  let port: jasmine.SpyObj<NativeSecureStoragePort>;
  let loader: jasmine.Spy<() => Promise<{ plugin: NativeSecureStoragePort }>>;

  beforeEach(() => {
    platform = jasmine.createSpyObj('platform', ['isNativePlatform', 'getPlatform', 'isPluginAvailable']);
    platform.isNativePlatform.and.returnValue(true);
    platform.getPlatform.and.returnValue('ios');
    platform.isPluginAvailable.and.returnValue(true);
    port = jasmine.createSpyObj('port', ['get', 'set', 'remove']);
    loader = jasmine.createSpy('loader').and.resolveTo({ plugin: port });
  });

  it('no carga el plugin cuando está desactivado', async () => {
    await expectAsync(new NativeCredentialIntegration(false, platform, loader).open())
      .toBeRejectedWithError('Integración de credenciales nativas desactivada');
    expect(platform.isPluginAvailable).not.toHaveBeenCalled();
    expect(loader).not.toHaveBeenCalled();
  });

  it('rechaza web y plugin nativo ausente sin usar el almacén', async () => {
    const integration = new NativeCredentialIntegration(true, platform, loader);
    platform.isNativePlatform.and.returnValue(false);
    await expectAsync(integration.open()).toBeRejectedWithError('Plugin de credenciales nativas no disponible');
    platform.isNativePlatform.and.returnValue(true);
    platform.isPluginAvailable.and.returnValue(false);
    await expectAsync(integration.open()).toBeRejectedWithError('Plugin de credenciales nativas no disponible');
    expect(loader).not.toHaveBeenCalled();
    expect(port.get).not.toHaveBeenCalled();
    expect(port.set).not.toHaveBeenCalled();
  });

  it('comparte una carga concurrente y conecta el vault al puerto nativo', async () => {
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
    spyOn(Capacitor, 'getPlatform').and.returnValue('ios');
    port.set.and.resolveTo();
    port.get.and.resolveTo({ version: 1, accessToken: 'SYNTHETIC_ACCESS' });
    port.remove.and.resolveTo(true);
    const integration = new NativeCredentialIntegration(true, platform, loader);
    const [first, second] = await Promise.all([integration.open(), integration.open()]);
    expect(first).toBe(second);
    expect(loader).toHaveBeenCalledTimes(1);
    await first.write({ accessToken: 'SYNTHETIC_ACCESS' });
    expect(await first.read()).toEqual({ accessToken: 'SYNTHETIC_ACCESS' });
    await first.remove();
    expect(port.remove).toHaveBeenCalledOnceWith('bapp_session_credentials_v1', false);
  });

  it('sanea errores de carga y permite volver a intentar', async () => {
    loader.and.rejectWith(new Error('SYNTHETIC_SECRET'));
    const integration = new NativeCredentialIntegration(true, platform, loader);
    await expectAsync(integration.open()).toBeRejectedWithError('No se pudo cargar el plugin de credenciales');
    loader.and.resolveTo({ plugin: port });
    await expectAsync(integration.open()).toBeResolved();
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('se proporciona mediante Angular desactivada por defecto', async () => {
    TestBed.configureTestingModule({});
    const integration = TestBed.inject(NATIVE_CREDENTIAL_INTEGRATION);
    await expectAsync(integration.open()).toBeRejectedWithError('Integración de credenciales nativas desactivada');
  });

  it('prepara una única sesión sin leer ni migrar datos automáticamente', async () => {
    const integration = new NativeCredentialIntegration(true, platform, loader);
    const [first, second] = await Promise.all([integration.openSession(), integration.openSession()]);
    expect(first).toBe(second);
    expect(first.getState()).toBe('uninitialized');
    expect(port.get).not.toHaveBeenCalled();
    expect(port.set).not.toHaveBeenCalled();
    expect(port.remove).not.toHaveBeenCalled();
  });

  it('abre un proxy thenable sin acceder a then y conserva las opciones del vault', async () => {
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
    spyOn(Capacitor, 'getPlatform').and.returnValue('ios');
    let thenReads = 0;
    const plugin = new Proxy(port, {
      get(target, property, receiver) {
        if (property === 'then') {
          thenReads++;
          return () => {};
        }
        return Reflect.get(target, property, receiver);
      },
    });
    port.set.and.resolveTo();
    port.get.and.resolveTo({ version: 1, accessToken: 'SYNTHETIC_ACCESS' });
    port.remove.and.resolveTo(true);
    loader.and.resolveTo({ plugin });
    const integration = new NativeCredentialIntegration(true, platform, loader);
    const [session, sameSession] = await Promise.all([integration.openSession(), integration.openSession()]);
    expect(session).toBe(sameSession);
    await session.login({ accessToken: 'SYNTHETIC_ACCESS' });
    expect(port.set).toHaveBeenCalledWith(
      'bapp_session_credentials_v1', { version: 1, accessToken: 'SYNTHETIC_ACCESS' }, false, false, 1,
    );
    await session.logout();
    expect(port.remove).toHaveBeenCalledOnceWith('bapp_session_credentials_v1', false);
    expect(thenReads).toBe(0);
    expect(loader).toHaveBeenCalledTimes(1);
  });
});