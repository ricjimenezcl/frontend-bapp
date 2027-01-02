import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { Capacitor } from '@capacitor/core';
import { AuthService } from '../features/auth/services/auth.service';
import { AppleIapService } from './apple-iap.service';
import { PaymentRedirectService } from './payment-redirect.service';

describe('PaymentRedirectService: compras iOS simuladas', () => {
  let service: PaymentRedirectService;
  let purchase: jasmine.Spy;
  let loading: { present: jasmine.Spy; dismiss: jasmine.Spy };
  let toastCreate: jasmine.Spy;
  let navigate: jasmine.Spy;

  beforeEach(() => {
    purchase = jasmine.createSpy('purchase');
    loading = { present: jasmine.createSpy().and.resolveTo(), dismiss: jasmine.createSpy().and.resolveTo(true) };
    toastCreate = jasmine.createSpy('create').and.resolveTo({ present: jasmine.createSpy().and.resolveTo() });
    navigate = jasmine.createSpy('navigateByUrl').and.resolveTo(true);
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: AuthService, useValue: {} },
      { provide: AppleIapService, useValue: { isAvailableOnIos: () => true, isAvailableOnPlatform: () => true, purchase } },
      { provide: LoadingController, useValue: { create: async () => loading } },
      { provide: ToastController, useValue: { create: toastCreate } },
      { provide: Router, useValue: { navigateByUrl: navigate } },
    ] });
    service = TestBed.inject(PaymentRedirectService);
  });

  it('informa que la activación está pendiente de confirmación', async () => {
    purchase.and.resolveTo({ success: true });
    await service['purchaseViaAppleIap']({ productType: 'CLIENT_UNLOCK_7', returnTo: '/home' });
    expect(loading.dismiss).toHaveBeenCalled();
    expect(toastCreate.calls.mostRecent().args[0].message).toContain('pendiente de confirmación');
    expect(navigate).toHaveBeenCalledOnceWith('/home');
  });

  it('cierra el indicador e informa el error si la compra rechaza inesperadamente', async () => {
    purchase.and.rejectWith(new Error('synthetic error'));
    await service['purchaseViaAppleIap']({ productType: 'CLIENT_UNLOCK_7' });
    expect(loading.dismiss).toHaveBeenCalled();
    expect(toastCreate.calls.mostRecent().args[0].message).toContain('No se pudo confirmar');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('cierra el indicador sin mostrar error cuando el usuario cancela', async () => {
    purchase.and.resolveTo({ success: false, cancelled: true });
    await service['purchaseViaAppleIap']({ productType: 'CLIENT_UNLOCK_7' });
    expect(loading.dismiss).toHaveBeenCalled();
    expect(toastCreate).not.toHaveBeenCalled();
  });

  it('orienta a soporte ante una discrepancia de cuenta sin prometer activación', async () => {
    purchase.and.resolveTo({ success: false, error: 'purchase-identity-mismatch' });
    await service['purchaseViaAppleIap']({ productType: 'CLIENT_UNLOCK_7' });
    expect(toastCreate.calls.mostRecent().args[0].message).toContain('Contacta a soporte');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('usa compra nativa Android sin abrir checkout externo', async () => {
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
    spyOn(Capacitor, 'getPlatform').and.returnValue('android');
    purchase.and.resolveTo({ success: true });
    const externalOpen = spyOn(window, 'open');
    const http = TestBed.inject(HttpTestingController);
    service.openPayment({ productType: 'CLIENT_UNLOCK_7' });
    await Promise.resolve();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(externalOpen).not.toHaveBeenCalled();
    expect(purchase).toHaveBeenCalledWith('CLIENT_UNLOCK_7');
    http.expectNone(request => request.url.includes('/auth/payment-session-code'));
    http.verify();
  });
});