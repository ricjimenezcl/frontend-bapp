import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Capacitor } from '@capacitor/core';
import { SocialAuthService } from '@abacritt/angularx-social-login';
import { NATIVE_CREDENTIAL_INTEGRATION } from '../../../core/storage/native-credential-integration';
import { SecureSessionCoordinator, SecureSessionStore } from '../../../core/storage/secure-session-coordinator';
import { SessionCredentials } from '../../../core/storage/native-credential-vault';
import { StorageService } from '../../../core/storage/storage.service';
import { ProfileCompletionService } from '../../../core/services/profile-completion.service';
import { AuthService } from './auth.service';

describe('AuthService: integración nativa simulada', () => {
  let saved: Record<string, string>;
  let disk: SessionCredentials | 'reauth' | null;
  let coordinator: SecureSessionCoordinator;
  let storage: any;
  let http: HttpTestingController;
  let service: AuthService;

  function setup(legacy = false, restoredCredentials: SessionCredentials | null = null, userData?: string): void {
    disk = restoredCredentials;
    if (userData) localStorage.setItem('user_data', userData);
    if (legacy) {
      localStorage.setItem('token', 'OLD_SYNTHETIC');
      if (!userData) localStorage.setItem('user_data', JSON.stringify({ id: 1, email: 'test@example.test', role: 'CLIENT', access_token: 'OLD_SYNTHETIC' }));
    }
    const store: SecureSessionStore = {
      read: async () => { if (disk === 'reauth') throw new Error('marker'); return disk; },
      write: async credentials => { disk = { ...credentials }; },
      remove: async () => { disk = null; },
      markReauthenticationRequired: async () => { disk = 'reauth'; },
    };
    coordinator = new SecureSessionCoordinator(store);
    storage = {
      bindSecureModeWithoutCoordinator: () => {},
      bindSecureSessionCoordinator: () => {},
      completeSecureModeInitialization: () => {},
      syncSecureSessionState: () => {},
      initialize: () => Promise.resolve(true),
      hasLegacyCredentials: () => Promise.resolve(legacy || !!localStorage.getItem('user_data')),
      getCurrentUser: () => Promise.resolve(null),
      getUserProfile: () => Promise.resolve(null),
      getProviderServices: () => Promise.resolve([]),
      clearSession: () => Promise.resolve(),
      clearLegacyCredentials: jasmine.createSpy().and.callFake(async () => { localStorage.removeItem('token'); }),
      clearPersistedLegacyUserData: () => {},
      setSecureSession: (credentials: SessionCredentials) => coordinator.login(credentials),
      getRefreshToken: async () => coordinator.getCredentials()?.refreshToken ?? null,
      removeAccessToken: () => Promise.resolve(),
      removeRefreshToken: () => Promise.resolve(),
    };
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(), provideHttpClientTesting(),
      { provide: StorageService, useValue: storage },
      { provide: NATIVE_CREDENTIAL_INTEGRATION, useValue: { isEnabled: () => true, openSession: async () => coordinator } },
      { provide: SocialAuthService, useValue: { signOut: () => Promise.resolve() } },
      { provide: ProfileCompletionService, useValue: { reset: () => {} } },
    ] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  }

  beforeEach(() => {
    saved = Object.fromEntries(Object.keys(localStorage).map(key => [key, localStorage.getItem(key)!]));
    localStorage.clear();
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
  });

  afterEach(() => {
    http?.verify();
    localStorage.clear();
    Object.entries(saved).forEach(([key, value]) => localStorage.setItem(key, value));
  });

  it('invalida sesión legada y permite un nuevo login guardado en vault', async () => {
    localStorage.setItem('user_data', JSON.stringify({ id: 1, email: 'test@example.test', role: 'CLIENT', access_token: 'OLD_SYNTHETIC' }));
    localStorage.setItem('token', 'OLD_SYNTHETIC');
    setup(true);
    await service.waitForSessionReady();
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.needsReauthentication()).toBeTrue();
    expect(disk).toBe('reauth');
    let completed = false;
    service.loginClient({ email: 'test@example.test', password: 'synthetic-password' }).subscribe(() => { completed = true; });
    http.expectOne(req => req.url.endsWith('/auth/login')).flush({ user_id: 1, email: 'test@example.test', role: 'CLIENT', access_token: 'NEW_SYNTHETIC', refresh_token: 'REFRESH_SYNTHETIC' });
    await service.waitForSessionReady();
    await Promise.resolve();
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.getToken()).toBe('NEW_SYNTHETIC');
    expect(disk).toEqual({ accessToken: 'NEW_SYNTHETIC', refreshToken: 'REFRESH_SYNTHETIC' });
    expect(localStorage.getItem('user_data')).not.toContain('SYNTHETIC');
    expect(localStorage.getItem('token')).toBeNull();
    expect(completed).toBeTrue();
  });

  it('logout elimina el vault y no permite reutilizar el token en memoria', async () => {
    setup();
    await service.waitForSessionReady();
    service.setUser({ id: 1, email: 'test@example.test', role: 'CLIENT', access_token: 'SYNTHETIC' });
    await service.waitForSessionReady();
    expect(service.isAuthenticated()).toBeTrue();
    const logout = service.logout();
    expect(service.getToken()).toBeNull();
    await logout;
    expect(service.isAuthenticated()).toBeFalse();
    expect(disk).toBeNull();
    http.match(req => req.url.endsWith('/auth/logout')).forEach(req => req.flush({}));
  });

  it('no acepta una respuesta de refresh anterior al logout', async () => {
    setup();
    await service.waitForSessionReady();
    service.setUser({ id: 1, email: 'test@example.test', role: 'CLIENT', access_token: 'OLD' });
    await service.waitForSessionReady();
    const logout = service.logout();
    const refresh = service.persistRefreshedCredentials('NEW', undefined, 'OLD');
    await logout;
    await expectAsync(refresh).toBeRejected();
    expect(disk).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    http.match(req => req.url.endsWith('/auth/logout')).forEach(req => req.flush({}));
  });

  it('restaura credenciales del vault con metadatos de perfil', async () => {
    const stored = { accessToken: 'SYNTHETIC', refreshToken: 'REFRESH_SYNTHETIC' };
    localStorage.setItem('user_data', JSON.stringify({ id: 1, email: 'test@example.test', role: 'CLIENT', access_token: 'OLD_SYNTHETIC' }));
    setup(false, stored);
    await service.waitForSessionReady();
    expect(service.isAuthenticated()).toBeTrue();
    expect(service.getToken()).toBe('SYNTHETIC');
    expect(JSON.parse(localStorage.getItem('user_data')!).access_token).toBeUndefined();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('mantiene sesión segura si falta el user_data auxiliar', async () => {
    setup(false, { accessToken: 'SYNTHETIC' });
    await service.waitForSessionReady();
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.getToken()).toBe('SYNTHETIC');
    expect(service.needsReauthentication()).toBeFalse();
  });
});
