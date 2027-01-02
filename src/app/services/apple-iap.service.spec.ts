import { TestBed } from '@angular/core/testing';
import { Capacitor } from '@capacitor/core';
import { APPLE_PURCHASES_PORT, AppleIapService } from './apple-iap.service';
import { AuthService } from '../features/auth/services/auth.service';

describe('AppleIapService offline product catalog', () => {
  let service: AppleIapService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AppleIapService,
        { provide: AuthService, useValue: { getCurrentUser: () => null } },
      ],
    });
    service = TestBed.inject(AppleIapService);
  });

  it('expone los cinco Product IDs configurados localmente', () => {
    expect(service.getIosProductId('CLIENT_UNLOCK_7')).toBe('bapp_client_unlock_7_v2');
    expect(service.getIosProductId('CLIENT_UNLOCK_30')).toBe('bapp_client_unlock_30_v2');
    expect(service.getIosProductId('PROVIDER_PLAN_7D')).toBe('bapp_provider_plan_7d_v2');
    expect(service.getIosProductId('PROVIDER_PLAN_MONTHLY')).toBe('bapp_provider_plan_monthly_v2');
    expect(service.getIosProductId('PROVIDER_PLAN_ANNUAL')).toBe('bapp_provider_plan_annual_v2');
  });

  it('marca disponibles solo los productos definidos en el mapa local', () => {
    expect(service.isAvailableOnIos('CLIENT_UNLOCK_7')).toBeTrue();
    expect(service.isAvailableOnIos('PROVIDER_PLAN_ANNUAL')).toBeTrue();
  });
});

describe('AppleIapService: identidad y compras simuladas', () => {
  let service: AppleIapService;
  let currentUser: any;
  let authenticated: boolean;
  let sdk: jasmine.SpyObj<any>;

  beforeEach(() => {
    currentUser = { id: 700, user_id: 42, role: 'PROVIDER' };
    authenticated = true;
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
    spyOn(Capacitor, 'getPlatform').and.returnValue('ios');
    sdk = jasmine.createSpyObj('purchases', [
      'configure', 'isConfigured', 'getAppUserID', 'setLogLevel', 'getProducts', 'purchaseStoreProduct', 'restorePurchases',
    ]);
    sdk.isConfigured.and.resolveTo({ isConfigured: false });
    sdk.configure.and.resolveTo();
    sdk.setLogLevel.and.resolveTo();
    sdk.getAppUserID.and.resolveTo({ appUserID: '42' });
    sdk.getProducts.and.resolveTo({ products: [{ identifier: 'synthetic-product' }] });
    sdk.purchaseStoreProduct.and.resolveTo({ customerInfo: {} });
    sdk.restorePurchases.and.resolveTo({ customerInfo: {} });
    TestBed.configureTestingModule({ providers: [
      AppleIapService,
      { provide: APPLE_PURCHASES_PORT, useValue: sdk },
      { provide: AuthService, useValue: { isAuthenticated: () => authenticated, getCurrentUser: () => currentUser } },
    ] });
    service = TestBed.inject(AppleIapService);
  });

  it('configura RevenueCat con el ID de usuario, no el del perfil proveedor', async () => {
    const result = await service.purchase('PROVIDER_PLAN_7D');
    expect(result.success).toBeTrue();
    expect(sdk.configure.calls.mostRecent().args[0].appUserID).toBe('42');
    expect(sdk.purchaseStoreProduct).toHaveBeenCalledTimes(1);
  });

  it('rechaza invitados y proveedores sin ID canónico sin abrir el SDK', async () => {
    authenticated = false;
    expect((await service.purchase('PROVIDER_PLAN_7D')).error).toBe('authentication-required');
    authenticated = true;
    currentUser = { id: 700, role: 'PROVIDER' };
    expect((await service.restorePurchases()).error).toBe('authentication-required');
    expect(sdk.isConfigured).not.toHaveBeenCalled();
    expect(sdk.purchaseStoreProduct).not.toHaveBeenCalled();
    expect(sdk.restorePurchases).not.toHaveBeenCalled();
  });

  it('no compra ni restaura si el SDK corresponde a otra cuenta', async () => {
    sdk.isConfigured.and.resolveTo({ isConfigured: true });
    sdk.getAppUserID.and.resolveTo({ appUserID: '99' });
    expect((await service.purchase('PROVIDER_PLAN_7D')).error).toBe('purchase-identity-mismatch');
    expect((await service.restorePurchases()).error).toBe('purchase-identity-mismatch');
    expect(sdk.configure).not.toHaveBeenCalled();
    expect(sdk.getProducts).not.toHaveBeenCalled();
    expect(sdk.restorePurchases).not.toHaveBeenCalled();
  });

  it('restaura únicamente con la identidad verificada', async () => {
    sdk.isConfigured.and.resolveTo({ isConfigured: true });
    const result = await service.restorePurchases();
    expect(result.success).toBeTrue();
    expect(sdk.getAppUserID).toHaveBeenCalledTimes(1);
    expect(sdk.restorePurchases).toHaveBeenCalledTimes(1);
  });

  it('no inicia un cobro si el producto no existe en la tienda simulada', async () => {
    sdk.getProducts.and.resolveTo({ products: [] });
    expect((await service.purchase('PROVIDER_PLAN_7D')).error).toBe('product-not-found');
    expect(sdk.purchaseStoreProduct).not.toHaveBeenCalled();
  });

  it('no inicia la compra si cambia la cuenta durante la consulta de producto', async () => {
    sdk.getProducts.and.callFake(async () => {
      currentUser = { id: 2, user_id: 2, role: 'CLIENT' };
      return { products: [{ identifier: 'synthetic-product' }] };
    });
    expect((await service.purchase('PROVIDER_PLAN_7D')).error).toBe('purchase-identity-changed');
    expect(sdk.purchaseStoreProduct).not.toHaveBeenCalled();
  });

  it('no informa éxito si cambia la cuenta mientras se procesa la compra', async () => {
    sdk.purchaseStoreProduct.and.callFake(async () => {
      currentUser = { id: 2, user_id: 2, role: 'CLIENT' };
      return { customerInfo: {} };
    });
    const result = await service.purchase('PROVIDER_PLAN_7D');
    expect(result.success).toBeFalse();
    expect(result.error).toBe('purchase-identity-changed');
  });

  it('evita operaciones simultáneas y conserva la cancelación del usuario', async () => {
    let rejectPurchase!: (error: unknown) => void;
    let markStarted!: () => void;
    const started = new Promise<void>(resolve => { markStarted = resolve; });
    sdk.purchaseStoreProduct.and.callFake(() => new Promise((_, reject) => {
      rejectPurchase = reject;
      markStarted();
    }));
    const first = service.purchase('PROVIDER_PLAN_7D');
    expect((await service.restorePurchases()).error).toBe('purchase-in-progress');
    await started;
    rejectPurchase({ userCancelled: true });
    expect(await first).toEqual({ success: false, cancelled: true });
  });
});
