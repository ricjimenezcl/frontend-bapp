// src/app/provider/pages/tabs/tabs.page.ts
import { Component, OnInit, OnDestroy, CUSTOM_ELEMENTS_SCHEMA, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonIcon,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonFabButton
} from '@ionic/angular/standalone';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { ModalController } from '@ionic/angular';
import { AuthService } from '../../../../features/auth/services/auth.service';
import { ProviderService } from '../../services/provider.service';
import { resolveAvatarUrl } from '../../../../shared/utils/avatar.util';
import { AccessAuthModalComponent } from '../../../../shared/components/access-auth-modal/access-auth-modal.component';
import { ProviderAddServicePage } from '../provider-add-service/provider-add-service.page';

@Component({
  selector: 'app-provider-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  // IonTabBar/IonTabButton deben importarse como standalone (no basta con
  // IonicModule clásico) para que Angular los instancie y así se registren
  // como Custom Elements (customElements.define). Sin esto, el navegador
  // los trata como elementos desconocidos con display:inline por defecto.
  // NO mezclar con IonicModule clásico: provoca NG0300 (doble match del
  // mismo tag, ej. ion-tab-bar) porque ambos registran el mismo selector.
  imports: [
    CommonModule,
    RouterModule,
    AccessAuthModalComponent,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonIcon,
    IonRouterOutlet,
    IonTabBar,
    IonTabButton,
    IonFabButton
  ]
})
export class ProviderTabsPage implements OnInit, OnDestroy {
  @ViewChild(AccessAuthModalComponent) accessAuthModal?: AccessAuthModalComponent;

  activeTab: string = 'home';
  avatarUrl: string | null = null;
  private readonly destroy$ = new Subject<void>();

  // Maps tab names to child route segments
  private readonly tabRoutes: Record<string, string> = {
    'home': 'home',
    'service-details': 'service-details',
    'inbox': 'inbox',
    'bookings': 'bookings',
    'profile': 'profile'
  };

  constructor(
    private router: Router,
    private authService: AuthService,
    private providerService: ProviderService,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    // Derive activeTab from the URL on every navigation so the tab bar
    // always reflects the current route.
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntil(this.destroy$))
      .subscribe((e: NavigationEnd) => {
        const url = e.urlAfterRedirects || e.url;
        this.updateActiveTabFromUrl(url);
        if (url.includes('/tabs/profile')) this.loadAvatar();
      });

    // Sync with current URL on init
    this.updateActiveTabFromUrl(this.router.url);
    this.loadAvatar();
  }

  private loadAvatar() {
    if (!this.authService.isAuthenticated()) return;
    this.providerService.getMyProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: profile => { this.avatarUrl = resolveAvatarUrl(profile?.avatar); },
        error: () => {}
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async openAccessAuthModal(mode: 'login' | 'register' = 'register') {
    this.accessAuthModal?.configure({
      mode,
      role: 'provider',
      appleSignInAvailable: false
    });
    this.accessAuthModal?.open(mode, 'provider');
  }

  changeTab(tabName: string) {
    const route = this.tabRoutes[tabName];
    if (!route) return;

    const isGuestProviderRoute = !this.authService.isAuthenticated() && localStorage.getItem('bapp_user_role') === 'provider';
    const guestProtectedRoutes = ['service-details', 'bookings', 'inbox', 'profile'];

    if (isGuestProviderRoute && guestProtectedRoutes.includes(route)) {
      this.openAccessAuthModal('register');
      return;
    }

    this.router.navigate(['/provider/tabs', route]);
  }

  async goToAddService() {
    if (!this.authService.isAuthenticated() && localStorage.getItem('bapp_user_role') === 'provider') {
      const modal = await this.modalCtrl.create({
        component: ProviderAddServicePage,
        componentProps: { currentUser: null, mainCategories: [], providerData: null },
        backdropDismiss: false,
        cssClass: 'provider-add-service-modal',
      });
      await modal.present();
      return;
    }

    // Reutiliza el mismo flujo del botón "Nuevo servicio" de service-details
    // (chequeo de límite de plan + verificación de identidad + modal), en vez
    // de navegar directo a la página ruteada (que no tiene currentUser/coreService).
    this.router.navigate(['/provider/tabs/service-details'], { queryParams: { action: 'open-add-service' } });
  }

  private updateActiveTabFromUrl(url: string) {
    if      (url.includes('/tabs/home')) this.activeTab = 'home';
    else if (url.includes('/tabs/service-details')) this.activeTab = 'service-details';
    else if (url.includes('/tabs/inbox')) this.activeTab = 'inbox';
    else if (url.includes('/tabs/bookings')) this.activeTab = 'bookings';
    else if (url.includes('/tabs/profile')) this.activeTab = 'profile';
  }
}