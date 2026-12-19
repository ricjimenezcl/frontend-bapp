import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { WelcomePage } from './welcome.page';
import { AuthService } from '../../services/auth.service';

describe('WelcomePage', () => {
  let component: WelcomePage;
  let fixture: ComponentFixture<WelcomePage>;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [WelcomePage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideIonicAngular(),
        { provide: AuthService, useValue: {} },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(WelcomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('preserves the welcome flag and clears the previous guest role on initialization', () => {
    localStorage.setItem('bapp_welcome_seen', '1');
    localStorage.setItem('bapp_user_role', 'provider');

    const welcome = TestBed.createComponent(WelcomePage);
    welcome.detectChanges();

    expect(localStorage.getItem('bapp_welcome_seen')).toBe('1');
    expect(localStorage.getItem('bapp_user_role')).toBeNull();
  });

  for (const [role, destination] of [
    ['client', '/client/categories'],
    ['provider', '/provider/tabs/home'],
  ] as const) {
    it(`navigates to ${destination} from the ${role} guest button`, () => {
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      component.openGuestProfileSelector();
      fixture.detectChanges();

      const button: HTMLButtonElement = fixture.nativeElement.querySelector(`.guest-selector .${role}-option`);
      button.click();

      expect(navigate).toHaveBeenCalledOnceWith([destination]);
      expect(localStorage.getItem('bapp_user_role')).toBe(role);
      expect(localStorage.getItem('bapp_welcome_seen')).toBe('1');
      expect(sessionStorage.getItem('bapp_tab_onboarding_seen')).toBe('1');
      expect(component.guestProfileSelectorVisible).toBeFalse();
    });
  }

  it('shows only one profile selector after starting from the last slide', () => {
    component.skip();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.mode-grid').length).toBe(0);

    component.openGuestProfileSelector();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.mode-grid').length).toBe(1);
  });

  it('supports skip, previous, pagination and horizontal swipe', () => {
    component.skip();
    expect(component.isLastSlide).toBeTrue();
    component.previous();
    expect(component.activeSlide).toBe(1);
    component.goToSlide(0);
    component.goToSlide(99);
    expect(component.activeSlide).toBe(0);

    component.onTouchStart({ changedTouches: [{ clientX: 200 }] } as unknown as TouchEvent);
    component.onTouchEnd({ changedTouches: [{ clientX: 100 }] } as unknown as TouchEvent);
    expect(component.activeSlide).toBe(1);
    component.onTouchStart({ changedTouches: [{ clientX: 100 }] } as unknown as TouchEvent);
    component.onTouchEnd({ changedTouches: [{ clientX: 200 }] } as unknown as TouchEvent);
    expect(component.activeSlide).toBe(0);
  });

  it('opens the original client login modal', () => {
    const modal = component.accessAuthModal!;
    const configure = spyOn(modal, 'configure');
    const open = spyOn(modal, 'open');
    component.goToLogin();
    expect(configure).toHaveBeenCalledWith({ mode: 'login', role: 'client', appleSignInAvailable: false });
    expect(open).toHaveBeenCalledWith('login', 'client');
  });

  it('opens the original provider login modal and records onboarding', () => {
    const modal = component.accessAuthModal!;
    const open = spyOn(modal, 'open');
    component.goToProviderRegister();
    expect(open).toHaveBeenCalledWith('login', 'provider');
    expect(localStorage.getItem('bapp_welcome_seen')).toBe('1');
    expect(sessionStorage.getItem('bapp_tab_onboarding_seen')).toBe('1');
  });
});
