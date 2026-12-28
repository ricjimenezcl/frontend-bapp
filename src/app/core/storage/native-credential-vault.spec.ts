import { Capacitor } from '@capacitor/core';
import { NativeCredentialVault, NativeSecureStoragePort } from './native-credential-vault';

describe('NativeCredentialVault: adaptador desconectado', () => {
  let port: jasmine.SpyObj<NativeSecureStoragePort>;
  let vault: NativeCredentialVault;

  beforeEach(() => {
    port = jasmine.createSpyObj('NativeSecureStoragePort', ['get', 'set', 'remove']);
    vault = new NativeCredentialVault(port);
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
    spyOn(Capacitor, 'getPlatform').and.returnValue('ios');
  });

  it('escribe, lee y elimina una sesión sintética sin sincronización', async () => {
    const credentials = { accessToken: 'SYNTHETIC_ACCESS', refreshToken: 'SYNTHETIC_REFRESH' };
    port.set.and.resolveTo();
    port.get.and.resolveTo({ version: 1, ...credentials });
    port.remove.and.resolveTo(true);
    await vault.write(credentials);
    expect(port.set).toHaveBeenCalledOnceWith('bapp_session_credentials_v1', { version: 1, ...credentials }, false, false, 1);
    expect(await vault.read()).toEqual(credentials);
    expect(port.get).toHaveBeenCalledOnceWith('bapp_session_credentials_v1', false, false, 1);
    await vault.remove();
    expect(port.remove).toHaveBeenCalledOnceWith('bapp_session_credentials_v1', false);
  });

  it('rechaza web antes de invocar el almacenamiento', async () => {
    (Capacitor.isNativePlatform as jasmine.Spy).and.returnValue(false);
    await expectAsync(vault.write({ accessToken: 'SYNTHETIC_ACCESS' })).toBeRejected();
    await expectAsync(vault.read()).toBeRejected();
    await expectAsync(vault.remove()).toBeRejected();
    expect(port.set).not.toHaveBeenCalled();
    expect(port.get).not.toHaveBeenCalled();
    expect(port.remove).not.toHaveBeenCalled();
  });

  it('admite Android y conserva el aislamiento de sincronización', async () => {
    (Capacitor.getPlatform as jasmine.Spy).and.returnValue('android');
    port.set.and.resolveTo();
    await vault.write({ accessToken: 'SYNTHETIC_ACCESS' });
    expect(port.set).toHaveBeenCalledOnceWith(
      'bapp_session_credentials_v1', { version: 1, accessToken: 'SYNTHETIC_ACCESS' }, false, false, 1,
    );
  });

  it('rechaza registros corruptos o versiones no reconocidas', async () => {
    for (const invalid of ['token', [], {}, { version: 2, accessToken: 'a' }, { version: 1, accessToken: '' },
      { version: 1, accessToken: 'a', refreshToken: '' }]) {
      port.get.and.resolveTo(invalid);
      await expectAsync(vault.read()).toBeRejectedWithError('Formato de credenciales seguras inválido');
    }
    port.get.and.resolveTo(null);
    expect(await vault.read()).toBeNull();
  });

  it('no propaga datos sensibles de errores del almacenamiento', async () => {
    const secret = 'SYNTHETIC_SECRET_ERROR';
    port.get.and.rejectWith(new Error(secret));
    port.set.and.rejectWith(new Error(secret));
    port.remove.and.rejectWith(new Error(secret));
    await expectAsync(vault.read()).toBeRejectedWithError('No se pudieron leer las credenciales seguras');
    await expectAsync(vault.write({ accessToken: secret })).toBeRejectedWithError('No se pudieron guardar las credenciales seguras');
    await expectAsync(vault.remove()).toBeRejectedWithError('No se pudieron eliminar las credenciales seguras');
  });

  it('persiste y rechaza el marcador de reautenticación', async () => {
    port.set.and.resolveTo();
    await vault.markReauthenticationRequired();
    expect(port.set).toHaveBeenCalledOnceWith(
      'bapp_session_credentials_v1', { version: 1, state: 'reauthentication-required' }, false, false, 1,
    );
    port.get.and.resolveTo({ version: 1, state: 'reauthentication-required' });
    await expectAsync(vault.read()).toBeRejectedWithError('La sesión segura requiere un nuevo inicio de sesión');
  });
});