import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { ModalController } from '@ionic/angular/standalone';
import { AuthService } from '../services/auth.service';

import { authGuard, noAuthGuard, roleGuard } from './auth.guard';

describe('authGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
      TestBed.runInInjectionContext(() => authGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});

describe('guards: restauración e invitado', () => {
  const route = {} as ActivatedRouteSnapshot;
  let release!: () => void;
  let ready: Promise<void>;
  let authenticated: boolean;
  let previousGuest: string | null;
  let modal: jasmine.SpyObj<ModalController>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    previousGuest = localStorage.getItem('bapp_user_role');
    localStorage.removeItem('bapp_user_role');
    ready = new Promise<void>(resolve => { release = resolve; });
    authenticated = false;
    modal = jasmine.createSpyObj('ModalController', ['create']);
    modal.create.and.resolveTo({ present: () => Promise.resolve(), onDidDismiss: () => Promise.resolve() } as any);
    router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({ providers: [
      { provide: AuthService, useValue: {
        waitForSessionReady: () => ready,
        isAuthenticated: () => authenticated,
        needsReauthentication: () => false,
        getCurrentUser: () => ({ role: 'CLIENT' }),
      } },
      { provide: Router, useValue: router },
      { provide: ModalController, useValue: modal },
    ] });
  });

  afterEach(() => {
    if (previousGuest === null) localStorage.removeItem('bapp_user_role');
    else localStorage.setItem('bapp_user_role', previousGuest);
  });

  it('espera restauración antes de permitir una ruta privada', async () => {
    const result = TestBed.runInInjectionContext(() => authGuard(route, { url: '/private' } as RouterStateSnapshot)) as Promise<boolean>;
    authenticated = true;
    release();
    expect(await result).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('preserva el modal de invitado tras esperar la restauración', async () => {
    localStorage.setItem('bapp_user_role', 'client');
    const result = TestBed.runInInjectionContext(() => roleGuard(['CLIENT'])(route, { url: '/client/private' } as RouterStateSnapshot)) as Promise<boolean>;
    release();
    expect(await result).toBeFalse();
    await Promise.resolve();
    expect(modal.create).toHaveBeenCalled();
  });

  it('redirige al usuario restaurado si intenta abrir login', async () => {
    const result = TestBed.runInInjectionContext(() => noAuthGuard(route, { url: '/auth/login' } as RouterStateSnapshot)) as Promise<boolean>;
    authenticated = true;
    release();
    expect(await result).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/client/tabs/home']);
  });

  it('mantiene el login como destino durante reautenticación segura', async () => {
    TestBed.overrideProvider(AuthService, { useValue: {
      waitForSessionReady: () => Promise.resolve(),
      isAuthenticated: () => false,
      needsReauthentication: () => true,
      getCurrentUser: () => null,
    } });
    const result = TestBed.runInInjectionContext(() => noAuthGuard(route, { url: '/auth/login' } as RouterStateSnapshot)) as Promise<boolean>;
    expect(await result).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
