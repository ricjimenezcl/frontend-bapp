import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SocialAuthService } from '@abacritt/angularx-social-login';
import { StorageService } from '../../../core/storage/storage.service';
import { ProfileCompletionService } from '../../../core/services/profile-completion.service';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let originalStorage: Record<string, string>;

  beforeEach(() => {
    originalStorage = Object.fromEntries(Object.keys(localStorage).map(key => [key, localStorage.getItem(key)!]));
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(), provideHttpClientTesting(),
      { provide: SocialAuthService, useValue: { signOut: () => Promise.resolve() } },
    ] });
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
    Object.entries(originalStorage).forEach(([key, value]) => localStorage.setItem(key, value));
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

describe('AuthService: registros sin datos sensibles', () => {
  const token = 'SYNTHETIC_ACCESS_TOKEN_321';
  const refresh = 'SYNTHETIC_REFRESH_TOKEN_654';
  const email = 'sintetico@example.test';
  const password = 'SyntheticPassword321';
  let service: AuthService;
  let http: HttpTestingController;
  let consoles: jasmine.Spy[];
  let originalStorage: Record<string, string>;

  beforeEach(() => {
    originalStorage = Object.fromEntries(Object.keys(localStorage).map(key => [key, localStorage.getItem(key)!]));
    localStorage.clear();
    consoles = (['log', 'info', 'debug', 'warn', 'error'] as const)
      .map(method => spyOn(console, method));
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        { provide: StorageService, useValue: {
          initialize: () => Promise.resolve(true),
          getAccessToken: () => Promise.resolve(null),
          setAccessToken: () => Promise.resolve(),
          setRefreshToken: () => Promise.resolve(),
          removeAccessToken: () => Promise.resolve(),
          removeRefreshToken: () => Promise.resolve(),
          clearLegacyCredentials: () => Promise.resolve(),
          isSecureSessionBound: () => false,
        } },
        { provide: SocialAuthService, useValue: { signOut: () => Promise.resolve() } },
        { provide: ProfileCompletionService, useValue: { reset: () => {} } },
      ],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
    Object.entries(originalStorage).forEach(([key, value]) => localStorage.setItem(key, value));
  });

  function expectNoSensitiveLogs(): void {
    const output = JSON.stringify(consoles.flatMap(spy => spy.calls.allArgs()));
    for (const secret of [token, refresh, email, password]) {
      expect(output).not.toContain(secret);
    }
  }

  it('no registra datos de login, perfil ni autenticación social', () => {
    service.loginClient({ email, password }).subscribe();
    http.expectOne(req => req.url.endsWith('/auth/login')).flush({
      user_id: 1, role: 'CLIENT', email, access_token: token, refresh_token: refresh,
    });
    service.setUserProfile({ full_name: 'Perfil sintético', phone: '12345678' });
    service.loginWithGoogle(token).subscribe();
    http.expectOne(req => req.url.endsWith('/auth/oauth/google')).flush({
      user_id: 1, role: 'CLIENT', email, access_token: token, refresh_token: refresh,
    });
    expect(service.isAuthenticated()).toBeTrue();
    expectNoSensitiveLogs();
  });

  it('no duplica credenciales en usuario ni perfil persistido', () => {
    service.setUser({ id: 1, email, role: 'CLIENT', access_token: token, refresh_token: refresh }, token);
    service.setUserProfile({ full_name: 'Perfil sintético', phone: '12345678' });
    const storedUser = JSON.parse(localStorage.getItem('user_data')!);
    const storedProfile = JSON.parse(localStorage.getItem('user_profile')!);
    for (const value of [storedUser, storedProfile]) {
      expect(value.access_token).toBeUndefined();
      expect(value.token).toBeUndefined();
      expect(value.refresh_token).toBeUndefined();
      expect(JSON.stringify(value)).not.toContain(token);
      expect(JSON.stringify(value)).not.toContain(refresh);
    }
    expect(service.getToken()).toBe(token);
    expect(service.isAuthenticated()).toBeTrue();
  });

  it('no registra cuerpos de error devueltos por login y registro', () => {
    service.loginClient({ email, password }).subscribe({ error: () => {} });
    http.expectOne(req => req.url.endsWith('/auth/login')).flush(
      { detail: { token, email, password } }, { status: 422, statusText: 'Invalid' },
    );
    service.registerClient({ email, password }).subscribe({ error: () => {} });
    http.expectOne(req => req.url.endsWith('/auth/register-client')).flush(
      { detail: { token, email, password } }, { status: 422, statusText: 'Invalid' },
    );
    expectNoSensitiveLogs();
  });

  it('propaga errores de autenticación social sin imprimir credenciales', () => {
    let failures = 0;
    const calls = [
      { path: '/auth/oauth/google', request: () => service.loginWithGoogle(token) },
      { path: '/auth/oauth/facebook', request: () => service.loginWithFacebook(token, 'CLIENT', email) },
      { path: '/auth/oauth/apple', request: () => service.loginWithApple(token, 'CLIENT', 'Perfil sintético', email) },
    ];
    for (const call of calls) {
      call.request().subscribe({ error: error => { if (error.status === 401) failures++; } });
      http.expectOne(req => req.url.endsWith(call.path)).flush(
        { detail: { token, refresh, email, password } }, { status: 401, statusText: 'Unauthorized' },
      );
    }
    expect(failures).toBe(3);
    expectNoSensitiveLogs();
  });

  it('no registra datos al recuperar una sesión existente', () => {
    localStorage.setItem('user_data', JSON.stringify({ id: 1, email, role: 'CLIENT', access_token: token }));
    localStorage.setItem('token', token);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(), provideHttpClientTesting(),
      { provide: StorageService, useValue: {} },
      { provide: SocialAuthService, useValue: {} },
      { provide: ProfileCompletionService, useValue: {} },
    ] });
    const restored = TestBed.inject(AuthService);
    expect(restored.isAuthenticated()).toBeTrue();
    expectNoSensitiveLogs();
  });

  it('no restaura una lectura tardía después de limpiar la sesión', async () => {
    localStorage.setItem('user_data', JSON.stringify({ id: 1, email, role: 'CLIENT' }));
    let resolveToken!: (value: string | null) => void;
    const pendingToken = new Promise<string | null>(resolve => { resolveToken = resolve; });
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(), provideHttpClientTesting(),
      { provide: StorageService, useValue: {
        initialize: () => Promise.resolve(true), getAccessToken: () => pendingToken,
        removeAccessToken: () => Promise.resolve(), removeRefreshToken: () => Promise.resolve(),
      } },
      { provide: SocialAuthService, useValue: {} },
      { provide: ProfileCompletionService, useValue: {} },
    ] });
    const restored = TestBed.inject(AuthService);
    restored.clearAllData();
    resolveToken(token);
    await pendingToken;
    await Promise.resolve();
    await Promise.resolve();
    expect(restored.isAuthenticated()).toBeFalse();
    expect(restored.getCurrentUser()).toBeNull();
  });

  it('espera la inicialización antes de restaurar sesión desde almacenamiento', async () => {
    localStorage.setItem('user_data', JSON.stringify({ id: 1, email, role: 'CLIENT' }));
    let finish!: (value: string | null) => void;
    const tokenPromise = new Promise<string | null>(resolve => { finish = resolve; });
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(), provideHttpClientTesting(),
      { provide: StorageService, useValue: {
        initialize: () => Promise.resolve(true), getAccessToken: () => tokenPromise,
        isSecureSessionBound: () => false,
      } },
      { provide: SocialAuthService, useValue: {} },
      { provide: ProfileCompletionService, useValue: {} },
    ] });
    const restored = TestBed.inject(AuthService);
    let ready = false;
    const barrier = restored.waitForSessionReady().then(() => { ready = true; });
    expect(ready).toBeFalse();
    finish(token);
    await barrier;
    expect(ready).toBeTrue();
    expect(restored.getToken()).toBe(token);
  });
});
