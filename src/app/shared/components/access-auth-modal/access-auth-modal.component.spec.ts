import { ElementRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../../features/auth/services/auth.service';
import { CameraService } from '../../services/camera.service';
import { ContentFilterService } from '../../services/content-filter.service';
import { AccessAuthModalComponent } from './access-auth-modal.component';

describe('AccessAuthModalComponent: privacidad OAuth', () => {
  it('inicia sesión con Google sin registrar credenciales ni datos del usuario', async () => {
    const token = 'SYNTHETIC_GOOGLE_TOKEN';
    const email = 'sintetico@example.test';
    const logs = (['log', 'info', 'debug', 'warn', 'error'] as const)
      .map(method => spyOn(console, method));
    const loginWithGoogle = jasmine.createSpy().and.returnValue(of({ role: 'CLIENT', email, terms_accepted: true }));
    const navigate = jasmine.createSpy().and.resolveTo(true);
    TestBed.configureTestingModule({ providers: [
      AccessAuthModalComponent,
      { provide: AuthService, useValue: { loginWithGoogle } },
      { provide: Router, useValue: { navigate } },
      { provide: AlertController, useValue: {} },
      { provide: CameraService, useValue: {} },
      { provide: ContentFilterService, useValue: {} },
      { provide: ElementRef, useValue: { nativeElement: document.createElement('div') } },
    ] });
    const component = TestBed.inject(AccessAuthModalComponent);
    await (component as any).completeGoogleLogin(token);
    expect(loginWithGoogle).toHaveBeenCalledOnceWith(token, 'CLIENT');
    expect(navigate).toHaveBeenCalledOnceWith(['/client/tabs/home']);
    loginWithGoogle.and.returnValue(throwError(() => ({ error: { detail: 'Error de prueba' } })));
    await (component as any).completeGoogleLogin(token);
    expect(component.error).toBe('Error de prueba');
    const output = JSON.stringify(logs.flatMap(log => log.calls.allArgs()));
    expect(output).not.toContain(token);
    expect(output).not.toContain(email);
  });
});