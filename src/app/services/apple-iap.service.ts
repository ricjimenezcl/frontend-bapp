/**
 * AppleIapService
 *
 * Envuelve el SDK de RevenueCat (@revenuecat/purchases-capacitor) para
 * habilitar compras In-App reales en iOS, cumpliendo Apple Guideline 3.1.1
 * (los pagos de productos digitales dentro de la app deben usar StoreKit).
 *
 * RevenueCat valida los recibos con Apple y gestiona los "entitlements";
 * el backend recibe la confirmación vía webhook de RevenueCat (ver
 * docs.revenuecat.com/docs/webhooks) para activar el premium del usuario.
 *
 * Este servicio SOLO se activa en iOS nativo. En Android/Web no hace nada
 * (el flujo sigue usando PaymentRedirectService → Transbank/Mercado Pago).
 */

import { Injectable, InjectionToken, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Purchases, LOG_LEVEL, type CustomerInfo, type PurchasesStoreProduct } from '@revenuecat/purchases-capacitor';
import { environment } from '../../environments/environment';
import { AuthService } from '../features/auth/services/auth.service';
import { ProductType } from '../core/models/payment.model';

/**
 * Mapeo de ProductType (backend) a Product ID configurado en
 * App Store Connect + RevenueCat. Solo los productos aquí listados
 * están disponibles como compra In-App en iOS.
 *
 * NOTA: sufijo "_v2" porque los IDs originales (sin sufijo) se crearon
 * primero como "No consumible" y luego se eliminaron para recrearlos como
 * "Consumible" — Apple reserva un Product ID para siempre una vez usado,
 * incluso borrado, por lo que no se pueden reutilizar los nombres antiguos.
 */
const IOS_PRODUCT_ID_MAP: Partial<Record<ProductType, string>> = {
  CLIENT_UNLOCK_7: 'bapp_client_unlock_7_v2',
  CLIENT_UNLOCK_30: 'bapp_client_unlock_30_v2',
  PROVIDER_PLAN_7D: 'bapp_provider_plan_7d_v2',
  PROVIDER_PLAN_MONTHLY: 'bapp_provider_plan_monthly_v2',
  PROVIDER_PLAN_ANNUAL: 'bapp_provider_plan_annual_v2',
};

const ANDROID_PRODUCT_ID_MAP: Partial<Record<ProductType, string>> = {
  CLIENT_UNLOCK_7: 'bapp_client_unlock_7',
  CLIENT_UNLOCK_30: 'bapp_client_unlock_30',
  PROVIDER_PLAN_7D: 'bapp_provider_plan_7d',
  PROVIDER_PLAN_MONTHLY: 'bapp_provider_plan_monthly',
  PROVIDER_PLAN_ANNUAL: 'bapp_provider_plan_annual',
};

export interface AppleIapPurchaseResult {
  success: boolean;
  /** true si el usuario canceló el diálogo de compra (no es un error real) */
  cancelled?: boolean;
  customerInfo?: CustomerInfo;
  error?: string;
}

type PurchasesPort = Pick<typeof Purchases, 'configure' | 'isConfigured' | 'getAppUserID' | 'setLogLevel' | 'getProducts' | 'purchaseStoreProduct' | 'restorePurchases'>;

export const APPLE_PURCHASES_PORT = new InjectionToken<PurchasesPort>('APPLE_PURCHASES_PORT', {
  providedIn: 'root',
  // El proxy de Capacitor responde a propiedades arbitrarias, incluidas las
  // que Angular consulta para ciclos de vida. Exponer solo métodos reales.
  factory: () => ({
    configure: options => Purchases.configure(options),
    isConfigured: () => Purchases.isConfigured(),
    getAppUserID: () => Purchases.getAppUserID(),
    setLogLevel: options => Purchases.setLogLevel(options),
    getProducts: options => Purchases.getProducts(options),
    purchaseStoreProduct: options => Purchases.purchaseStoreProduct(options),
    restorePurchases: () => Purchases.restorePurchases(),
  }),
});

@Injectable({ providedIn: 'root' })
export class AppleIapService {
  private readonly auth = inject(AuthService);
  private readonly purchases = inject(APPLE_PURCHASES_PORT);
  private operationInProgress = false;

  /** Devuelve el Product ID configurado para la plataforma nativa activa. */
  getNativeProductId(productType: ProductType): string | undefined {
    if (this.isAndroid()) return ANDROID_PRODUCT_ID_MAP[productType];
    return IOS_PRODUCT_ID_MAP[productType];
  }

  /** Compatibilidad con llamadas existentes que consultan el SKU iOS. */
  getIosProductId(productType: ProductType): string | undefined {
    return IOS_PRODUCT_ID_MAP[productType];
  }

  /** true si el producto tiene compra In-App disponible en iOS o Android. */
  isAvailableOnPlatform(productType: ProductType): boolean {
    return !!this.getNativeProductId(productType);
  }

  /** true si el producto tiene compra In-App disponible en iOS. */
  isAvailableOnIos(productType: ProductType): boolean {
    return !!IOS_PRODUCT_ID_MAP[productType];
  }

  /** true si el producto tiene compra In-App disponible en Android. */
  isAvailableOnAndroid(productType: ProductType): boolean {
    return !!ANDROID_PRODUCT_ID_MAP[productType];
  }

  private isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  private isIos(): boolean {
    return this.isNative() && Capacitor.getPlatform() === 'ios';
  }

  private isAndroid(): boolean {
    return this.isNative() && Capacitor.getPlatform() === 'android';
  }

  private currentUserId(): string | null {
    if (!this.auth.isAuthenticated()) return null;
    const user = this.auth.getCurrentUser();
    if (!user) return null;
    // Para proveedores, `id` puede ser el ID del perfil, no el ID del usuario.
    const id = user.user_id ?? (user.role?.toUpperCase() === 'CLIENT' ? user.id : undefined);
    const value = typeof id === 'string' || typeof id === 'number' ? String(id) : '';
    return /^[1-9]\d*$/.test(value) ? value : null;
  }

  /** Exige identidad de usuario consistente antes de acceder al SDK. */
  private async ensureConfigured(): Promise<string> {
    if (!this.isIos() && !this.isAndroid()) throw new Error('native-platform-required');
    const appUserID = this.currentUserId();
    if (!appUserID) throw new Error('authentication-required');
    const apiKey = this.isAndroid()
      ? environment.revenueCatApiKeyAndroid
      : environment.revenueCatApiKeyIos;
    if (!apiKey) throw new Error('configuration-unavailable');

    const { isConfigured } = await this.purchases.isConfigured();
    this.assertCurrentUser(appUserID);
    if (!isConfigured) {
      await this.purchases.configure({ apiKey, appUserID });
      if (!environment.production) {
        await this.purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
      }
    }
    this.assertCurrentUser(appUserID);
    const actual = await this.purchases.getAppUserID();
    this.assertCurrentUser(appUserID);
    // No cambiar automáticamente de identidad: la política de alias/restauración
    // debe validarse en sandbox antes de habilitar transiciones entre cuentas.
    if (actual.appUserID !== appUserID) throw new Error('purchase-identity-mismatch');
    return appUserID;
  }

  private assertCurrentUser(expected: string): void {
    if (this.currentUserId() !== expected) throw new Error('purchase-identity-changed');
  }

  /**
   * Compra un producto vía StoreKit/RevenueCat.
   * Retorna cancelled=true si el usuario cierra el diálogo (no mostrar error en ese caso).
   */
  async purchase(productType: ProductType): Promise<AppleIapPurchaseResult> {
    const productId = this.getNativeProductId(productType);
    if (!productId) {
      return { success: false, error: 'not-available-on-ios' };
    }
    if (this.operationInProgress) return { success: false, error: 'purchase-in-progress' };
    this.operationInProgress = true;

    try {
      const appUserID = await this.ensureConfigured();

      const { products } = await this.purchases.getProducts({ productIdentifiers: [productId] });
      this.assertCurrentUser(appUserID);
      const product: PurchasesStoreProduct | undefined = products[0];
      if (!product) {
        return { success: false, error: 'product-not-found' };
      }

      const result = await this.purchases.purchaseStoreProduct({ product });
      this.assertCurrentUser(appUserID);
      return { success: true, customerInfo: result.customerInfo };
    } catch (error: any) {
      if (error?.userCancelled) {
        return { success: false, cancelled: true };
      }
      console.error('[AppleIapService] Error en compra');
      return { success: false, error: error?.message ?? 'purchase-failed' };
    } finally {
      this.operationInProgress = false;
    }
  }

  /** Restaura compras previas (requerido por Apple para no-consumibles/suscripciones) */
  async restorePurchases(): Promise<AppleIapPurchaseResult> {
    if (this.operationInProgress) return { success: false, error: 'purchase-in-progress' };
    this.operationInProgress = true;
    try {
      const appUserID = await this.ensureConfigured();
      const { customerInfo } = await this.purchases.restorePurchases();
      this.assertCurrentUser(appUserID);
      return { success: true, customerInfo };
    } catch (error: any) {
      console.error('[AppleIapService] Error al restaurar compras');
      return { success: false, error: error?.message ?? 'restore-failed' };
    } finally {
      this.operationInProgress = false;
    }
  }
}
