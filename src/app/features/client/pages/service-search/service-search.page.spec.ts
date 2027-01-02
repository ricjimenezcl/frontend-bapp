import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { ServiceSearchPage } from './service-search.page';

describe('ServiceSearchPage', () => {
  let component: ServiceSearchPage;
  let fixture: ComponentFixture<ServiceSearchPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceSearchPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideIonicAngular(),
        { provide: 'SocialAuthServiceConfig', useValue: { autoLogin: false, providers: [], onError: () => {} } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ServiceSearchPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('ServiceSearchPage: coordenadas de proveedores', () => {
  it('calcula distancias con coordenadas cero y omite coordenadas ausentes o inválidas', () => {
    const calculateDistance = jasmine.createSpy('calculateDistance').and.returnValue(0);
    const page = new ServiceSearchPage(
      null as never, null as never, null as never, null as never,
      { getAlternateLocation: () => null } as never,
      null as never, null as never, { calculateDistance } as never,
      null as never, null as never, null as never, null as never,
      null as never, null as never, null as never, null as never,
    );
    page.userLocation = { latitude: 0, longitude: 0 };
    page.providers = [
      { id: 1, latitude: 0, longitude: 0 },
      { id: 2, latitude: null, longitude: 0 },
      { id: 3, latitude: NaN, longitude: 1 },
    ];
    page.calculateProviderDistances();
    expect(calculateDistance).toHaveBeenCalledOnceWith(0, 0, 0, 0);
    expect(page.providers[0].distance).toBe(0);
    expect(page.providers[1].distance).toBeUndefined();
    expect(page.providers[2].distance).toBeUndefined();
  });
});
