import { fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { StorageService } from '../storage/storage.service';
import { AuthService } from '../../features/auth/services/auth.service';

import { authInterceptor, errorInterceptor, loggingInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });
});

describe('interceptores: registros sin datos sensibles', () => {
  let originalToken: string | null;

  beforeEach(() => { originalToken = localStorage.getItem('token'); });
  afterEach(() => {
    if (originalToken === null) localStorage.removeItem('token');
    else localStorage.setItem('token', originalToken);
  });

  it('no registra URL ni cuerpo del error HTTP', () => {
    const secret = 'SYNTHETIC_TOKEN_321';
    const email = 'sintetico@example.test';
    const consoles = (['log', 'info', 'debug', 'warn', 'error'] as const)
      .map(method => spyOn(console, method));
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([loggingInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        { provide: StorageService, useValue: { isSecureSessionBound: () => false, getAccessToken: () => Promise.resolve(null) } },
        { provide: AuthService, useValue: {
          waitForSessionReady: () => Promise.resolve(), persistRefreshedCredentials: () => Promise.resolve(),
          needsReauthentication: () => false, logout: () => Promise.resolve(), handleSecureRefreshFailure: () => {},
        } },
        { provide: Router, useValue: {} },
        { provide: AlertController, useValue: {} },
      ],
    });
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);
    const url = `https://example.test/auth/verify-email?token=${secret}`;
    http.post(url, { email }).subscribe({ error: () => {} });
    mock.expectOne(url).flush({ detail: { token: secret, email } }, { status: 422, statusText: 'Invalid' });
    const output = JSON.stringify(consoles.flatMap(spy => spy.calls.allArgs()));
    expect(output).not.toContain(secret);
    expect(output).not.toContain(email);
    expect(output).not.toContain('example.test');
    mock.verify();
  });

  it('renueva y reintenta un 401 sin registrar credenciales ni la respuesta', fakeAsync(() => {
    const oldToken = 'SYNTHETIC_OLD_TOKEN';
    const newToken = 'SYNTHETIC_NEW_TOKEN';
    const refresh = 'SYNTHETIC_REFRESH_TOKEN';
    const sensitive = 'SYNTHETIC_PRIVATE_RESPONSE';
    const consoles = (['log', 'info', 'debug', 'warn', 'error'] as const)
      .map(method => spyOn(console, method));
    const storage = {
      hasToken: () => true,
      isSecureSessionBound: () => false,
      isSecureModeReady: () => true,
      getAccessToken: () => Promise.resolve(oldToken),
      getRefreshToken: () => Promise.resolve(refresh),
      setAccessToken: jasmine.createSpy().and.resolveTo(),
      setRefreshToken: jasmine.createSpy().and.resolveTo(),
    };
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(withInterceptors([loggingInterceptor, errorInterceptor])),
      provideHttpClientTesting(),
      { provide: StorageService, useValue: { ...storage, isSecureSessionBound: () => false } },
      { provide: AuthService, useValue: {
        waitForSessionReady: () => Promise.resolve(), persistRefreshedCredentials: () => Promise.resolve(),
        needsReauthentication: () => false, logout: () => Promise.resolve(), handleSecureRefreshFailure: () => {},
      } },
      { provide: Router, useValue: {} },
      { provide: AlertController, useValue: {} },
    ] });
    const http = TestBed.inject(HttpClient);
    const mock = TestBed.inject(HttpTestingController);
    let response: unknown;
    http.get('/api/private').subscribe(result => { response = result; });
    mock.expectOne('/api/private').flush({ detail: sensitive }, { status: 401, statusText: 'Unauthorized' });
    flushMicrotasks();
    const refreshRequest = mock.expectOne(req => req.url.endsWith('/auth/refresh'));
    expect(refreshRequest.request.body).toEqual({ refresh_token: refresh });
    refreshRequest.flush({ access_token: newToken });
    flushMicrotasks();
    const retried = mock.expectOne('/api/private');
    expect(retried.request.headers.get('Authorization')).toBe(`Bearer ${newToken}`);
    retried.flush({ ok: true });
    expect(response).toEqual({ ok: true });
    const output = JSON.stringify(consoles.flatMap(spy => spy.calls.allArgs()));
    for (const secret of [oldToken, newToken, refresh, sensitive]) expect(output).not.toContain(secret);
    mock.verify();
  }));
});
