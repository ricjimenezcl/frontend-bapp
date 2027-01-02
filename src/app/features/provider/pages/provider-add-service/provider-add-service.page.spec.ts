import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { ProviderAddServicePage } from './provider-add-service.page';
import { ProviderService } from '../../services/provider.service';
import { AuthService } from '../../../auth/services/auth.service';

describe('ProviderAddServicePage', () => {
  let component: ProviderAddServicePage;
  let fixture: ComponentFixture<ProviderAddServicePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProviderAddServicePage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIonicAngular(),
        { provide: AuthService, useValue: { getCurrentUser: () => null } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProviderAddServicePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('un proveedor invitado válido abre registro y no crea el servicio', async () => {
    component.isGuestMode = true;
    component.currentUser = null;
    component.selectedService = { id: 3, name: 'Gasfitería' } as any;
    component.servicioForm.patchValue({
      servicio: '1',
      subcategoria: '2',
      categoria: '3',
      nombre_prestador: 'Gasfitería de prueba',
      fono: '+56 9 1234 5678',
      detalle: 'Trabajo de prueba',
      direccion: 'Av. Providencia 123',
      lat: '-33.42',
      lng: '-70.61',
    });
    for (const controlName of ['nombre_prestador', 'detalle']) {
      const control = component.servicioForm.controls[controlName];
      control.clearAsyncValidators();
      control.updateValueAndValidity({ emitEvent: false });
    }
    component.servicioForm.updateValueAndValidity({ emitEvent: false });
    expect(component.servicioForm.pending).toBeFalse();
    expect((component as any).getMissingFieldLabels()).toEqual([]);

    const modal = { present: jasmine.createSpy('present').and.resolveTo() };
    const createModal = jasmine.createSpy('create').and.resolveTo(modal as any);
    (component as any).modalCtrl = { create: createModal };
    const guestAccess = spyOn<any>(component, 'presentGuestAccessModal').and.callThrough();
    const providerService = TestBed.inject(ProviderService);
    const createService = spyOn(providerService, 'createProviderService');

    await component.submitService();

    expect(component.isGuestMode).toBeTrue();
    expect(component.submitting).toBeFalse();
    expect(guestAccess).toHaveBeenCalled();
    expect(createModal).toHaveBeenCalledWith(jasmine.objectContaining({
      componentProps: jasmine.objectContaining({ role: 'provider', mode: 'register' }),
    }));
    expect(modal.present).toHaveBeenCalled();
    expect(createService).not.toHaveBeenCalled();
  });
});
