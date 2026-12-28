// src/app/client/pages/main-categories/main-categories.page.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AlertController, IonicModule } from '@ionic/angular';
import { CoreService, MainCategory, ServiceCategory, Subcategory } from '../../../../shared/services/core.service';
import { SelectionService } from '../../../../shared/services/selection.service';
import { StateService } from '../../../../shared/services/state.service';
import { GeoLocationService } from '../../../../shared/services/geo-location.service';
import { MapboxService } from '../../../../shared/services/mapbox.service';
import { MapPickerComponent } from '../../../../shared/components/map-picker/map-picker.component';
import { Subject, of, timer } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { AuthService } from '../../../../features/auth/services/auth.service';
import { PaymentRedirectService } from '../../../../services/payment-redirect.service';
import { PlatformDetectionService } from '../../../../services/platform-detection.service';
import { ProductService } from '../../../../services/product.service';
import { IconifyIconComponent } from '../../../../shared/components/iconify-icon/iconify-icon.component';
import { isFontAwesomeIcon, isIconifyName, isImageIcon } from '../../../../shared/utils/icon-kind.util';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-main-categories',
  templateUrl: './main-categories.page.html',
  styleUrls: ['./main-categories.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, MapPickerComponent, IconifyIconComponent],
})
export class MainCategoriesPage implements OnInit, OnDestroy {

  categories: MainCategory[] = [];
  mainCategories: MainCategory[] = [];
  selectedServices: ServiceCategory[] = [];
  selectedMainCategory: MainCategory | null = null;
  subcategoryOptions: Subcategory[] = [];
  selectedSubcategory: Subcategory | null = null;
  subcategories: ServiceCategory[] = [];
  isLoading = true;

  // Text search (in-memory filter over service categories)
  searchQuery = '';
  allCategories: ServiceCategory[] = [];
  filteredCategories: ServiceCategory[] = [];

  // Location search
  showLocationSearch = false;
  locationQuery = '';
  locationSuggestions: any[] = [];
  selectedLocationName = 'Tu ubicación actual';
  isLocationSearching = false;
  private locationSearch$ = new Subject<string>();
  private catalogSearchTimeout?: ReturnType<typeof setTimeout>;

  // Map picker
  showMapPicker = false;
  mapPickerInitialLat = -33.4489;  // Santiago Centro por defecto
  mapPickerInitialLng = -70.6693;
  readonly maxFreeServices = 3;
  readonly freeDailySearchLimit = 3;

  /** Búsquedas realizadas hoy (solo cliente autenticado sin plan) */
  searchesToday: number | null = null;
  private dailySearchLimit: number | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient,
    private alertCtrl: AlertController,
    private coreService: CoreService,
    private selectionService: SelectionService,
    private stateService: StateService,
    private geoLocationService: GeoLocationService,
    private mapboxService: MapboxService,
    private authService: AuthService,
    private paymentRedirect: PaymentRedirectService,
    private platformDetection: PlatformDetectionService,
    private productService: ProductService
  ) {}

  // ══════════════════════════════════════════════════════════════════════════
  // HELPER METHODS — homologado con web
  // ══════════════════════════════════════════════════════════════════════════

  /**
   * Verifica si el icono es una URL de imagen (http/https)
   * Si no lo es, se asume que es un nombre de ion-icon o de Font Awesome
   */
  isImageUrl(icon: string | null | undefined): boolean {
    return isImageIcon(icon);
  }

  /** true cuando el icono viene como clase(s) de Font Awesome (ej. "fa-solid fa-house") */
  isFontAwesomeIcon(icon: string | null | undefined): boolean {
    return isFontAwesomeIcon(icon);
  }

  /** true cuando el icono viene como nombre Iconify con prefijo (ej. "mdi:spa") */
  isIconifyIcon(icon: string | null | undefined): boolean {
    return isIconifyName(icon);
  }

  ngOnInit() {
    this.productService.refreshActivePlan().subscribe();
    this.handlePremiumReasonFromQuery();

    this.loadMainCategories();
    this.coreService.getServiceCategories().subscribe({
      next: (cats) => {
        this.allCategories = cats;
        this.applySearchFilter();
      },
      error: () => {}
    });

    this.locationSearch$.pipe(
      distinctUntilChanged(),
      switchMap(query => {
        this.locationSuggestions = [];
        if (query.trim().length < 4) {
          this.locationSuggestions = [];
          this.isLocationSearching = false;
          return of([] as any[]);
        }
        this.isLocationSearching = true;
        return timer(400).pipe(
          switchMap(() => this.mapboxService.autocompleteChile(query)),
          catchError(() => {
            this.locationSuggestions = [];
            this.isLocationSearching = false;
            return of([] as any[]);
          })
        );
      })
    ).subscribe({
      next: (features) => {
        this.locationSuggestions = features.map((feature: any) => ({
          ...feature,
          text: feature.text,
          place_name: feature.place_name,
          lat: Number(feature.center?.[1] ?? feature.lat),
          lon: Number(feature.center?.[0] ?? feature.lon),
        })).filter((suggestion: any) => Number.isFinite(suggestion.lat) && Number.isFinite(suggestion.lon));
        this.isLocationSearching = false;
      },
      error: () => { this.isLocationSearching = false; }
    });
  }

  ngOnDestroy() {
    this.locationSearch$.complete();
  }

  ionViewWillEnter() {
    this.selectedLocationName = this.stateService.getAlternateLocation()?.address || 'Tu ubicación actual';
    // Limpiar selecciones previas al entrar
    this.selectionService.clearSelectedServices();
    // Restricciones del plan gratuito: se informan al inicio del flujo, no al final
    this.loadSearchStats();
  }

  /** Cliente autenticado sin plan activo (aplican límites del plan gratuito) */
  get isFreeClient(): boolean {
    return this.authService.isAuthenticated() && !this.hasPremiumAccess();
  }

  /** true cuando el cliente gratuito ya agotó sus búsquedas diarias */
  get isDailyLimitBlocked(): boolean {
    return this.isFreeClient
      && this.dailySearchLimit !== null
      && this.searchesToday !== null
      && this.searchesToday >= this.dailySearchLimit;
  }

  get remainingSearches(): number | null {
    if (this.dailySearchLimit === null || this.searchesToday === null) return null;
    return Math.max(0, this.dailySearchLimit - this.searchesToday);
  }

  private loadSearchStats(): void {
    if (!this.authService.isAuthenticated()) return;

    this.http
      .get<{ searches_today: number; daily_limit: number | null }>(`${environment.apiUrl}/users/me/search-stats`)
      .subscribe({
        next: (res) => {
          this.searchesToday = res?.searches_today ?? 0;
          this.dailySearchLimit = res?.daily_limit ?? null;
          // Si llegó por redirección ya se muestra el aviso desde el query param
          const fromRedirect = !!this.route.snapshot.queryParamMap.get('premium_reason');
          if (this.isDailyLimitBlocked && !fromRedirect) {
            void this.presentPremiumLimitAlert('DAILY_SEARCH_LIMIT_REACHED');
          }
        },
        error: () => {
          // Sin datos de uso: el backend sigue validando el límite al buscar
        }
      });
  }

  async loadMainCategories() {
    this.isLoading = true;
    
    this.coreService.getMainCategories().subscribe({
      next: (categories) => {
        this.mainCategories = categories;
        this.isLoading = false;
        console.log('Categorías cargadas:', categories?.length);
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.isLoading = false;
  
      }
    });
  }

  selectCategory(category: MainCategory) {
    this.selectionService.setCategoryId(category.id);
    this.router.navigate(['/client/tabs'], {
      queryParams: { categoryId: category.id, categoryName: category.name }
    });
  }

  selectMainCategory(category: MainCategory) {
    this.selectedMainCategory = category;
    this.selectedSubcategory = null;
    this.subcategoryOptions = [];
    this.subcategories = [];
    this.selectedServices = [];
    this.isLoading = true;

    // Homologado con web (CategoriesComponent.select): primero se cargan las
    // subcategorías reales de esta categoría principal (tabla `subcategories`).
    this.coreService.getSubcategories(category.id).subscribe({
      next: (subs) => {
        this.subcategoryOptions = subs;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  onSubcategoryChange(subcategoryId: number) {
    if (!subcategoryId) {
      this.selectedSubcategory = null;
      this.subcategories = [];
      this.selectedServices = [];
      return;
    }
    this.selectedSubcategory = this.subcategoryOptions.find(s => s.id === subcategoryId) ?? null;
    this.subcategories = [];
    this.selectedServices = [];
    this.isLoading = true;

    // Homologado con web (CategoriesComponent.onSubcategoryChange): servicios
    // reales de la subcategoría seleccionada (tabla `services`), no el endpoint
    // legado que ignoraba la subcategoría.
    this.coreService.getServicesBySubcategory(subcategoryId).subscribe({
      next: (services) => {
        this.subcategories = services.map(s => ({
          id: s.service_category_id ?? s.id,
          name: s.name,
          description: s.description ?? '',
          icon: s.icon ?? '',
          main_category_id: this.selectedMainCategory?.id ?? 0,
          is_active: true,
          created_at: ''
        }));
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }

  clearSubcategory() {
    this.selectedSubcategory = null;
    this.subcategories = [];
    this.selectedServices = [];
  }

  loadSubcategories(mainCategoryId: number) {
    // Mantenido por compatibilidad — ya no se usa en el flujo principal
    this.coreService.getSubcategories(mainCategoryId).subscribe({
      next: (subs) => { this.subcategoryOptions = subs; this.isLoading = false; },
      error: () => { this.isLoading = false; }
    });
  }

 getCategoryIcon(categoryName: string): string {
    const iconMap: {[key: string]: string} = {
      'construcción': 'hammer',
      'fontanería': 'water',
      'electricidad': 'flash',
      'carpintería': 'construct',
      'jardinería': 'leaf',
      'limpieza': 'sparkles',
      'mascotas': 'paw',
      'reparaciones': 'build',
      'belleza': 'cut',
      'salud': 'medkit',
      'educación': 'school',
      'transporte': 'car',
      'eventos': 'calendar',
      'tecnología': 'laptop',
      'alimentos': 'restaurant'
    };
    
    const lowerName = categoryName.toLowerCase();
    for (const [key, icon] of Object.entries(iconMap)) {
      if (lowerName.includes(key)) {
        return icon;
      }
    }
    
    return 'build';
  }

  getCategoryIconifyName(categoryName: string): string {
    const name = categoryName.toLowerCase();
    if (name.includes('construcción')) return 'mdi:hammer-wrench';
    if (name.includes('fontanería')) return 'mdi:water-pump';
    if (name.includes('electricidad')) return 'mdi:lightning-bolt';
    if (name.includes('carpintería')) return 'mdi:saw-blade';
    if (name.includes('jardinería')) return 'mdi:leaf';
    if (name.includes('limpieza')) return 'mdi:broom';
    if (name.includes('mascotas')) return 'mdi:paw';
    if (name.includes('reparaciones')) return 'mdi:tools';
    if (name.includes('belleza')) return 'mdi:content-cut';
    if (name.includes('salud')) return 'mdi:medical-bag';
    if (name.includes('educación')) return 'mdi:school';
    if (name.includes('transporte')) return 'mdi:car-wrench';
    if (name.includes('eventos')) return 'mdi:calendar-star';
    if (name.includes('tecnología')) return 'mdi:laptop';
    if (name.includes('alimentos')) return 'mdi:food';
    return 'mdi:toolbox';
  }

   toggleService(service: ServiceCategory) {
    const index = this.selectedServices.findIndex(s => s.id === service.id);
    if (index >= 0) {
      this.selectedServices.splice(index, 1);
    } else {
      if (!this.hasPremiumAccess() && this.selectedServices.length >= this.maxFreeServices) {
        this.presentPremiumLimitAlert('FREE_SERVICE_SELECTION_LIMIT');
        return;
      }
      this.selectedServices.push(service);
    }
    console.log('Servicios seleccionados:', this.selectedServices);
  }

  private hasPremiumAccess(): boolean {
    return this.productService.hasActivePlanSync();
  }

  private handlePremiumReasonFromQuery(): void {
    this.route.queryParamMap.subscribe((params) => {
      const reason = params.get('premium_reason');
      if (!this.hasPremiumAccess() && (reason === 'DAILY_SEARCH_LIMIT_REACHED' || reason === 'FREE_SERVICE_SELECTION_LIMIT')) {
        this.presentPremiumLimitAlert(reason);
      }
    });
  }

  private async presentPremiumLimitAlert(
    reason: 'DAILY_SEARCH_LIMIT_REACHED' | 'FREE_SERVICE_SELECTION_LIMIT'
  ): Promise<void> {
    const isDailyLimit = reason === 'DAILY_SEARCH_LIMIT_REACHED';
    const header = isDailyLimit ? 'Límite diario alcanzado' : 'Límite de selección gratuita';
    const message = isDailyLimit
      ? `Ya usaste tus ${this.freeDailySearchLimit} búsquedas gratuitas del día. Podrás buscar nuevamente en ${this.remainingSearchResetLabel}. Desbloquea Premium para seguir buscando sin esperas.`
      : `Con plan gratuito puedes seleccionar hasta ${this.maxFreeServices} servicios. Desbloquea Premium para seleccionar más.`;

    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: [
        {
          text: 'Más tarde',
          role: 'cancel',
          handler: () => this.clearPremiumReasonQueryParam(),
        },
        // Apple Guideline 3.1.1 — sin CTA de compra en iOS
        ...(this.platformDetection.canPurchaseInApp()
          ? [{
              text: 'Desbloquear Premium',
              handler: () => {
                this.clearPremiumReasonQueryParam();
                this.paymentRedirect.openClientUnlock('/client/tabs/categories');
              },
            }]
          : []),
      ],
    });

    await alert.present();
  }

  private clearPremiumReasonQueryParam(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { premium_reason: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  isServiceSelected(service: ServiceCategory): boolean {
    return this.selectedServices.some(s => s.id === service.id);
  }


  async confirmSelection() {
    if (!this.selectedMainCategory || this.selectedServices.length === 0) {
      return;
    }

    if (this.isDailyLimitBlocked) {
      await this.presentPremiumLimitAlert('DAILY_SEARCH_LIMIT_REACHED');
      return;
    }

    // Convertir a SelectedService para el SelectionService
    const selectedServicesData = this.selectedServices.map(service => ({
      id: service.id,
      name: service.name,
      description: service.description,
      main_category_id: this.selectedMainCategory!.id,
      mainCategoryName: this.selectedMainCategory!.name
    }));

    // Guardar en el servicio compartido
    this.stateService.setSelectedServices(selectedServicesData);

    // Obtener y guardar ubicación actual del usuario
    try {
      const position = await this.geoLocationService.getCurrentLocation();
      this.stateService.setUserLocation({
        latitude: position.latitude,
        longitude: position.longitude,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error('Error obteniendo ubicación:', error);
      // Si el GPS falla, seguimos con Santiago Centro como fallback para no bloquear la búsqueda.
      this.stateService.setUserLocation({
        latitude: -33.4489,
        longitude: -70.6693,
        timestamp: Date.now()
      });
    }

    // Navegar directo a los resultados de búsqueda (siempre, independiente de si la ubicación falló)
    this.router.navigate(['/client/tabs/service-search'], { replaceUrl: true });
  }

  // ── Location search ──────────────────────────────────────────────────
  toggleLocationSearch() {
    this.showLocationSearch = !this.showLocationSearch;
    if (!this.showLocationSearch) {
      this.locationSearch$.next('');
      this.locationSuggestions = [];
      this.locationQuery = '';
    }
  }

  onLocationInput(event: any) {
    const q = (event.target?.value ?? '').trim();
    this.locationQuery = q;
    this.locationSearch$.next(q);
  }

  selectLocation(feature: any) {
    this.locationSearch$.next('');
    const [lng, lat] = feature.center;
    const address = feature.place_name || feature.text;
    this.stateService.setAlternateLocation({ latitude: lat, longitude: lng, address });
    this.selectedLocationName = address;
    this.showLocationSearch = false;
    this.locationSuggestions = [];
    this.locationQuery = '';
  }

  clearLocation() {
    this.locationSearch$.next('');
    this.stateService.setAlternateLocation(null);
    this.selectedLocationName = 'Tu ubicación actual';
    this.showLocationSearch = false;
    this.locationSuggestions = [];
    this.locationQuery = '';
  }

  // ── Map picker methods ───────────────────────────────────────────────
  async openMapPicker() {
    this.locationSearch$.next('');
    console.log('🗺️ Abriendo map picker');
    
    // Priorizar ubicación alternativa, luego ubicación del usuario, finalmente default Santiago
    const altLocation = this.stateService.getAlternateLocation();
    if (altLocation) {
      this.mapPickerInitialLat = altLocation.latitude;
      this.mapPickerInitialLng = altLocation.longitude;
    } else {
      const userLocation = this.stateService.getUserLocation();
      if (userLocation) {
        this.mapPickerInitialLat = userLocation.latitude;
        this.mapPickerInitialLng = userLocation.longitude;
      } else {
        // Intentar obtener ubicación GPS actual
        const position = await this.geoLocationService.getCurrentLocation().catch(() => null);
        if (position) {
          this.mapPickerInitialLat = position.latitude;
          this.mapPickerInitialLng = position.longitude;
        } else {
          console.log('No se pudo obtener ubicación GPS, usando Santiago Centro');
        }
      }
    }
    
    this.showMapPicker = true;
    this.showLocationSearch = false;
  }

  onLocationSelected(location: { lat: number; lng: number; address: string }) {
    console.log('📍 Ubicación seleccionada desde mapa:', location);
    this.stateService.setAlternateLocation({
      latitude: location.lat,
      longitude: location.lng,
      address: location.address
    });
    this.selectedLocationName = location.address;
    this.showMapPicker = false;
  }

  onMapPickerClose() {
    console.log('🗺️ Cerrando map picker');
    this.showMapPicker = false;
  }

  onSearchInput(event: any) {
    const q = String(event?.detail?.value ?? event?.target?.value ?? '')
      .trim();
    this.searchQuery = q;

    if (this.catalogSearchTimeout) {
      clearTimeout(this.catalogSearchTimeout);
    }

    if (q.length >= 2) {
      this.catalogSearchTimeout = globalThis.setTimeout(() => {
        this.coreService.getServiceCategories().subscribe({
          next: (cats) => {
            this.allCategories = cats;
            this.applySearchFilter();
          },
          error: () => {
            this.applySearchFilter();
          }
        });
      }, 250);
      return;
    }

    this.applySearchFilter();
  }

  clearSearch() {
    this.searchQuery = '';
    this.applySearchFilter();
  }

  private applySearchFilter(): void {
    const q = this.normalizeSearchText(this.searchQuery).trim();
    if (q.length < 2) {
      this.filteredCategories = [];
      return;
    }

    this.filteredCategories = this.allCategories
      .filter(c =>
        this.normalizeSearchText(c.name).includes(q) ||
        this.normalizeSearchText(c.description).includes(q)
      )
      .slice(0, 8);
  }

  private normalizeSearchText(value: string | null | undefined): string {
    return (value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  selectServiceCategory(cat: ServiceCategory) {
    this.searchQuery = '';
    this.filteredCategories = [];

    // Homologado con web (CategoriesComponent.selectServiceCategory): la página de
    // resultados en mobile (ServiceSearchPage) no lee queryParams, solo
    // stateService.selectedServices$, así que hay que poblarlo aquí — igual que
    // hace confirmSelection() en el flujo de categoría → subcategoría → servicios.
    const mainCategoryName = this.mainCategories.find(m => m.id === cat.main_category_id)?.name ?? '';
    this.stateService.setSelectedServices([{
      id: cat.id,
      name: cat.name,
      description: cat.description,
      main_category_id: cat.main_category_id,
      mainCategoryName
    }]);

    // Ruta real registrada es '/client/tabs/service-search' (antes apuntaba a
    // '/client/service-search', que no existe).
    this.router.navigate(['/client/tabs/service-search']);
  }

  cancel() {
    // Navegar atrás al home del cliente
    this.router.navigate(['/client/tabs/home']);
  }
  doRefresh(event: any) {
    this.coreService.getMainCategories().subscribe({
      next: (data) => {
        this.categories = data;
        event.target.complete();
      },
      error: () => {
        event.target.complete();
      }
    });
  }

  get remainingSearchResetLabel(): string {
    const now = new Date();
    const next = new Date(now);
    next.setUTCHours(24, 0, 0, 0);
    const seconds = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.max(0, Math.ceil((seconds % 3600) / 60));
    return hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`;
  }
}
