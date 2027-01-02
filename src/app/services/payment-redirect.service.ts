/**
 * PaymentRedirectService
 *
 * Redirige todos los flujos de pago de la app al sitio web externo
 * https://bappsearch.com/payment pasando los parámetros correspondientes.
 *
 * En dispositivos nativos (iOS/Android) el sistema abre el navegador del
 * OS (SFSafariViewController / Chrome Custom Tabs), lo cual es necesario
 * para que Transbank WebPay pueda completar el flujo de pago seguro.
 *
 * Tras el pago el sitio redirige al usuario de vuelta a la app usando
 * el deep-link:  bapp://payment-result?status=success|failed&productType=...
 */

import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingController, ToastController } from '@ionic/angular';
import { Capacitor } from '@capacitor/core';
import { AuthService } from '../features/auth/services/auth.service';
import { ProductType } from '../core/models/payment.model';
import { AppleIapPurchaseResult, AppleIapService } from './apple-iap.service';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PaymentRedirectOptions {
  /** Tipo de producto a comprar (debe coincidir con PRODUCT_TYPE_CONFIG del backend) */
  productType: ProductType;
  /**
   * Ruta interna de la app a la que volver tras el pago.
   * Se convierte en deep-link: bapp://payment-result?returnTo=...
   */
  returnTo?: string;
  /** Acción adicional que la pantalla de retorno debe ejecutar */
  action?: string;
}

const PAYMENT_BASE_URL = 'https://bappsearch.com/app-payment';

@Injectable({ providedIn: 'root' })
export class PaymentRedirectService {
  private readonly router     = inject(Router);
  private readonly auth       = inject(AuthService);
  private readonly appleIap   = inject(AppleIapService);
  private readonly loadingCtrl = inject(LoadingController);
  private readonly toastCtrl   = inject(ToastController);
  private http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  /**
   * Abre el sitio de pago en el navegador del sistema con los parámetros
   * correspondientes al producto elegido.
   */
  openPayment(options: PaymentRedirectOptions): void {
    // Apple Guideline 3.1.1: en iOS los productos digitales se compran vía
    // StoreKit (RevenueCat), nunca redirigiendo a un pago externo.
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios') {
      void this.purchaseViaNativeIap(options);
      return;
    }

    // Android usa Google Play Billing a través de RevenueCat.
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
      void this.purchaseViaNativeIap(options);
      return;
    }

    void this.openExternalPayment(options);
  }

  private async openExternalPayment(options: PaymentRedirectOptions): Promise<void> {
    const user = this.auth.getCurrentUser();
    const userId = user?.id ?? user?.user_id ?? '';
    const role = (user?.role ?? 'CLIENT').toUpperCase();

    try {
      const response = await firstValueFrom(
        this.http.post<{ code: string; expires_in: number }>(
          `${environment.apiUrl}/auth/payment-session-code`,
          {},
        ),
      );

      const params = new URLSearchParams({
        product_type: options.productType,
        user_id:      String(userId),
        role,
      });

      // returnTo como deep-link para que bappsearch.com redirija de vuelta a la app
      if (options.returnTo) {
        const returnDeepLink = `bapp://payment-result?returnTo=${encodeURIComponent(options.returnTo)}${options.action ? `&action=${encodeURIComponent(options.action)}` : ''}`;
        params.set('returnTo', returnDeepLink);
      }

      // El código temporal va en el fragmento (#): nunca se expone como JWT ni
      // como token persistente y el servidor lo consume una sola vez.
      const fragment = new URLSearchParams({ code: response.code });
      const url = `${PAYMENT_BASE_URL}?${params.toString()}#${fragment.toString()}`;

      if (Capacitor.isNativePlatform()) {
        // En nativo, window.open con _system abre el navegador del OS
        window.open(url, '_system');
      } else {
        // En web, navegar en la misma pestaña como hace el PaymentComponent
        window.location.href = url;
      }
    } catch {
      const toast = await this.toastCtrl.create({
        message: 'No fue posible preparar la sesión de pago. Inicia sesión nuevamente.',
        duration: 3000,
        color: 'danger',
        position: 'bottom',
      });
      await toast.present();
    }
  }

  /**
   * Atajos semánticos para los casos de uso más comunes
   */

  openClientUnlock(returnTo?: string): void {
    this.openPayment({ productType: 'CLIENT_UNLOCK_7', returnTo });
  }

  openClientUnlock30(returnTo?: string): void {
    this.openPayment({ productType: 'CLIENT_UNLOCK_30', returnTo });
  }

  openProviderPlan7Days(returnTo?: string, action?: string): void {
    this.openPayment({ productType: 'PROVIDER_PLAN_7D', returnTo, action });
  }

  openProviderPlanMonthly(returnTo?: string, action?: string): void {
    this.openPayment({ productType: 'PROVIDER_PLAN_MONTHLY', returnTo, action });
  }

  openProviderPlanAnnual(returnTo?: string, action?: string): void {
    this.openPayment({ productType: 'PROVIDER_PLAN_ANNUAL', returnTo, action });
  }

  /** Flujo de compra nativa: StoreKit en iOS y Google Play Billing en Android. */
  private async purchaseViaNativeIap(options: PaymentRedirectOptions): Promise<void> {
    const available = typeof (this.appleIap as any).isAvailableOnPlatform === 'function'
      ? (this.appleIap as any).isAvailableOnPlatform(options.productType)
      : typeof (this.appleIap as any).isAvailableOnIos === 'function'
        ? (this.appleIap as any).isAvailableOnIos(options.productType)
        : false;
    if (!available) {
      const platform = Capacitor.getPlatform();
      const toast = await this.toastCtrl.create({
        message: `Este producto todavía no está disponible como compra dentro de la app en ${platform === 'ios' ? 'iOS' : 'Android'}.`,
        duration: 3000,
        color: 'warning',
        position: 'bottom',
      });
      await toast.present();
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Procesando compra...' });
    let result: AppleIapPurchaseResult;
    try {
      await loading.present();
      result = await this.appleIap.purchase(options.productType);
    } catch {
      result = { success: false };
    } finally {
      await loading.dismiss().catch(() => undefined);
    }

    if (result.success) {
      const toast = await this.toastCtrl.create({
        message: 'Compra registrada. La activación del beneficio está pendiente de confirmación y puede tardar.',
        duration: 3000,
        color: 'success',
        position: 'bottom',
      });
      await toast.present();
      if (options.returnTo) {
        void this.router.navigateByUrl(options.returnTo);
      }
      return;
    }

    if (result.cancelled) {
      return;
    }

    const message = result.error === 'purchase-identity-mismatch' || result.error === 'purchase-identity-changed'
      ? 'No se pudo verificar la cuenta de compra. Contacta a soporte antes de volver a intentarlo.'
      : result.error === 'authentication-required'
        ? 'Inicia sesión con tu cuenta antes de comprar.'
        : result.error === 'purchase-in-progress'
          ? 'Ya hay una operación de compra en curso.'
          : 'No se pudo confirmar la compra. Revisa su estado antes de intentar nuevamente.';
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color: 'danger',
      position: 'bottom',
    });
    await toast.present();
  }

  /** Alias de compatibilidad con pruebas y consumidores internos existentes. */
  private async purchaseViaAppleIap(options: PaymentRedirectOptions): Promise<void> {
    await this.purchaseViaNativeIap(options);
  }
}
