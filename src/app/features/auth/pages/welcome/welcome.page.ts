import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { AccessAuthModalComponent } from '../../../../shared/components/access-auth-modal/access-auth-modal.component';

interface WelcomeSlide {
  title: string;
  description: string;
  image: string;
  accent: 'client' | 'provider';
}

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule, AccessAuthModalComponent],
})
export class WelcomePage implements OnInit {
  @ViewChild(AccessAuthModalComponent) accessAuthModal?: AccessAuthModalComponent;

  private readonly storageKey = 'bapp_welcome_seen';
  private readonly selectedRoleKey = 'bapp_user_role';

  readonly slides: WelcomeSlide[] = [
    {
      title: 'Encuentra servicios cerca de ti',
      description: 'Busca profesionales verificados, compara perfiles y descubre opciones rápidas para tu día a día.',
      image: 'assets/images/step-1.svg',
      accent: 'client',
    },
    {
      title: 'Agenda y contacta sin fricción',
      description: 'Revisa disponibilidad, lee reseñas y avanza en tu reserva desde una sola experiencia.',
      image: 'assets/images/step-2.svg',
      accent: 'client',
    },
    {
      title: 'Elige cómo empezar hoy',
      description: 'Explora como invitado, entra con tu cuenta o ofrece tus servicios si eres proveedor.',
      image: 'assets/images/step-3.svg',
      accent: 'provider',
    },
  ];

  activeSlide = 0;
  guestProfileSelectorVisible = false;
  private touchStartX = 0;

  constructor(private router: Router) {}

  ngOnInit(): void {
    localStorage.removeItem(this.selectedRoleKey);
  }

  private saveSelectedRole(role: 'client' | 'provider'): void {
    localStorage.setItem(this.selectedRoleKey, role);
  }

  next(): void {
    if (this.activeSlide < this.slides.length - 1) {
      this.activeSlide += 1;
      return;
    }

    this.openGuestProfileSelector();
  }

  openGuestProfileSelector(): void {
    this.guestProfileSelectorVisible = true;
  }

  continueGuestExplore(role: 'client' | 'provider' = 'client'): void {
    this.blurActiveControl();
    this.guestProfileSelectorVisible = false;
    this.finishWelcome(role);
  }

  private blurActiveControl(): void {
    if (typeof document === 'undefined') return;
    const active = document.activeElement;
    if (active instanceof HTMLElement) {
      active.blur();
    }
  }

  previous(): void {
    if (this.activeSlide > 0) {
      this.activeSlide -= 1;
    }
  }

  finishWelcome(role: 'client' | 'provider' = 'client'): void {
    this.blurActiveControl();
    localStorage.setItem(this.storageKey, '1');
    sessionStorage.setItem('bapp_tab_onboarding_seen', '1');
    this.saveSelectedRole(role);
    this.guestProfileSelectorVisible = false;

    if (role === 'provider') {
      void this.router.navigate(['/provider/tabs/home'], { replaceUrl: true });
      return;
    }

    void this.router.navigate(['/client/categories'], { replaceUrl: true });
  }

  goToLogin(): void {
    this.accessAuthModal?.configure({
      mode: 'login',
      role: 'client',
      appleSignInAvailable: false
    });
    this.accessAuthModal?.open('login', 'client');
  }

  goToProviderRegister(): void {
    localStorage.setItem(this.storageKey, '1');
    sessionStorage.setItem('bapp_tab_onboarding_seen', '1');
    this.accessAuthModal?.configure({ mode: 'login', role: 'provider', appleSignInAvailable: false });
    this.accessAuthModal?.open('login', 'provider');
  }

  get isLastSlide(): boolean {
    return this.activeSlide === this.slides.length - 1;
  }

  goToSlide(index: number): void {
    if (index >= 0 && index < this.slides.length) {
      this.activeSlide = index;
    }
  }

  skip(): void {
    this.activeSlide = this.slides.length - 1;
    this.guestProfileSelectorVisible = false;
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0]?.clientX ?? 0;
  }

  onTouchEnd(event: TouchEvent): void {
    const endX = event.changedTouches[0]?.clientX ?? this.touchStartX;
    const distance = endX - this.touchStartX;

    if (Math.abs(distance) < 45) return;

    if (distance < 0) {
      this.next();
    } else {
      this.previous();
    }
  }
}
