import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { ServiceMapPage } from './service-map.page';

describe('ServiceMapPage', () => {
  let component: ServiceMapPage;
  let fixture: ComponentFixture<ServiceMapPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceMapPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIonicAngular(),
        { provide: 'SocialAuthServiceConfig', useValue: { autoLogin: false, providers: [], onError: () => {} } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ServiceMapPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('ServiceMapPage: orden y límite de proveedores', () => {
  function createPage(authenticated: boolean): ServiceMapPage {
    return new ServiceMapPage(
      null as never, null as never, null as never, null as never, null as never,
      null as never, null as never, null as never, null as never, null as never,
      { isAuthenticated: () => authenticated } as never,
    );
  }

  it('respeta el filtro de calificación y aplica el límite según ese orden', () => {
    const page = createPage(true);
    page.selectedFilter = 'rating';
    page.providers = [
      { id: 1, distance: 0, rating_avg: 1 },
      { id: 2, distance: 1, rating_avg: 2 },
      { id: 3, distance: 2, rating_avg: 3 },
      { id: 4, distance: 3, rating_avg: 4 },
      { id: 5, distance: 4, rating_avg: 5 },
      { id: 6, distance: 5, rating_avg: 4.5 },
    ];
    page['sortProviders']();
    expect(page.providers.map(provider => provider.id)).toEqual([5, 6, 4, 3, 2, 1]);
    expect(page.providers.map(provider => provider.isLocked)).toEqual([false, false, false, false, false, true]);
  });

  it('ordena por distancia con cero válido y no bloquea a invitados', () => {
    const page = createPage(false);
    page.selectedFilter = 'distance';
    page.providers = [
      { id: 1, distance: null },
      { id: 2, distance: 2 },
      { id: 3, distance: 0 },
    ];
    page['sortProviders']();
    expect(page.providers.map(provider => provider.id)).toEqual([3, 2, 1]);
    expect(page.providers.every(provider => !provider.isLocked)).toBeTrue();
  });
});
