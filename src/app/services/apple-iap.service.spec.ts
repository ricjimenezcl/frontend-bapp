import { TestBed } from '@angular/core/testing';
import { AppleIapService } from './apple-iap.service';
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
