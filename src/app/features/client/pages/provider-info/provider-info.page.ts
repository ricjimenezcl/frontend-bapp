// src/app/client/pages/provider-info/provider-info.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule, ToastController, LoadingController, AlertController, ModalController, IonDatetime  } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { CoreService, ServiceProvider } from '../../../../shared/services/core.service'; // Keeping CoreService for provider info fetch
import { SelectionService } from '../../../../shared/services/selection.service';
import { AuthService } from '../../../../features/auth/services/auth.service';
import { StateService } from '../../../../shared/services/state.service';
import { Subject, forkJoin, of, timer } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { MapboxService } from '../../../../shared/services/mapbox.service';

// New Service & Models
import { ClientBookingService } from '../../services/client-booking.service';
import { BookingCreate } from '../../../../core/models/booking.model';
import { ChatService } from '../../../../core/services/chat.service';
import { Review, TimeSlot } from '../../../../shared/services/core.service';
import { ReportButtonComponent } from '../../../../shared/components/report-button/report-button.component';
import { ReportedEntityType } from '../../../../core/models/report.model';
import { ContentFilterService } from '../../../../shared/services/content-filter.service';
import { PaymentRedirectService } from '../../../../services/payment-redirect.service';
import { ProductService } from '../../../../services/product.service';
import { ContactLimitService } from '../../../../core/services/contact-limit.service';
import { AccessAuthModalComponent } from '../../../../shared/components/access-auth-modal/access-auth-modal.component';

@Component({
  selector: 'app-provider-info',
  templateUrl: './provider-info.page.html',
  styleUrls: ['./provider-info.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, ReportButtonComponent]
})
export class ProviderInfoPage implements OnInit {

  // Exponer enum para el template
  readonly ReportedEntityType = ReportedEntityType;

  provider: ServiceProvider | null = null;
  providerServices: ServiceProvider[] = [];
  portfolioImages: string[] = [];
  activeTab: 'profile' | 'reviews' | 'contact' = 'profile';
  isLoading = true;
  reviews: Review[] = [];
  isLoadingReviews = false;

  // Slots de disponibilidad por servicio
  slots: TimeSlot[] = [];
  isLoadingSlots = false;

  // Form Booking Data
  selectedDate: string = '';
  selectedTime: string = '';
  description: string = '';
  locationAddress: string = '';
  selectedService: any = null;  // Selected service for booking
  selectedServiceId: number = 1; // Service ID from queryParams or default
  serviceHourlyRate: number = 0;
  showDateTimeModal: boolean = false;
  showBookingModal: boolean = false;

  userLocation: { lat: number; lng: number } | null = null;

  // ── Lightbox de portafolio ──
  lightboxOpen = false;
  lightboxImages: string[] = [];
  lightboxIndex = 0;

  // Address autocomplete variables
  selectedAddressText: string = '';
  selectedAddressObject: any = null;
  addressSuggestions: any[] = [];
  showAddressSuggestions: boolean = false;
  private searchTerms = new Subject<string>();
  isSearching: boolean = false;

  // Control flags for location flow
  private hasShownLocationPrompt: boolean = false;
  private useManualAddress: boolean = false;
  dateTime2: string = '';
  fechaHoraFormateada: string = '';

  // DateTime restrictions
  minDate: string = '';

  // Chat
  isStartingChat = false;
  private guestAccessModalPending = false;

  // Validación de reserva
  bookingAttempted = false;
  isBookingLoading = false;
  isCheckingDescription = false;
  descriptionError = '';

  get isBookingValid(): boolean {
    return !!this.selectedDate && !!this.selectedTime && !!this.locationAddress;
  }

  /** true si el cliente autenticado tiene un plan premium activo */
  get hasPremium(): boolean {
    return this.productService.hasActivePlanSync();
  }

  /** Número de teléfono del proveedor listo para link de WhatsApp (wa.me) */
  get providerWhatsappLink(): string | null {
    const digits = (this.provider?.phone || '').replace(/\D/g, '');
    if (!digits) return null;
    // wa.me requiere código de país; si el número viene sin +56, se antepone (Chile)
    const withCountryCode = digits.startsWith('56') ? digits : `56${digits.replace(/^0+/, '')}`;
    return `https://wa.me/${withCountryCode}`;
  }

  goToPremium(): void {
    this.paymentRedirect.openClientUnlock30(this.router.url);
  }

  /** true si el visitante no ha iniciado sesión */
  get isGuest(): boolean {
    return !this.authService.isAuthenticated();
  }

  /** Abre el acceso (registro) desde el aviso de restricción inicial */
  openGuestAuth(): void {
    void this.presentGuestAccessModal({
      message: 'Crea tu cuenta de cliente para reservar, enviar mensajes y ver el contacto.'
    });
  }

  async presentGuestAccessModal(options?: {
    message?: string;
    registerRoute?: string;
    loginRoute?: string;
  }) {
    if (this.guestAccessModalPending) return;
    this.guestAccessModalPending = true;
    try {
      const modal = await this.modalCtrl.create({
        component: AccessAuthModalComponent,
        componentProps: { externallyPresented: true, mode: 'register', role: 'client' },
        backdropDismiss: true,
        cssClass: 'access-auth-modal'
      });
      await modal.present();
      await modal.onDidDismiss();
    } finally {
      this.guestAccessModalPending = false;
    }
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private coreService: CoreService,
    private clientBookingService: ClientBookingService,
    private stateService: StateService,
    private selectionService: SelectionService,
    private authService: AuthService,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private mapboxService: MapboxService,
    private chatService: ChatService,
    private modalCtrl: ModalController,
    private contentFilterService: ContentFilterService,
    private paymentRedirect: PaymentRedirectService,
    private productService: ProductService,
    private location: Location,
    private contactLimitService: ContactLimitService
  ) { }

  ngOnInit() {

    this.productService.refreshActivePlan().subscribe();

    const providerId = this.route.snapshot.paramMap.get('id');
    let serviceId: number | null = null;

    // Capturar service_id de queryParams o usar el de selectedProvider
    this.route.queryParams.subscribe(params => {
      if (params['service_id']) {
        serviceId = parseInt(params['service_id']);
        this.selectedServiceId = serviceId;
      }
    });

    

    // Load Provider
    if (providerId) {
      this.loadProvider(parseInt(providerId), serviceId);
    } else {
      const selected = this.coreService.selectedProvider();
      if (selected) {
        // Mostrar datos básicos del proveedor mientras carga el perfil completo
        this.provider = selected;
        // Cargar datos completos usando provider_id (providers.id) o id como fallback
        const fullProviderId = (selected as any).provider_id ?? selected.id;
        if (fullProviderId) {
          this.loadProvider(Number(fullProviderId), serviceId);
        } else {
          this.isLoading = false;
        }
      } else {
        this.isLoading = false;
      }
    }

    // Default Date (Tomorrow)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.selectedDate = tomorrow.toISOString();
    this.minDate = tomorrow.toISOString(); // Set minimum date for datetime picker

    // Setup address autocomplete subscription (always active, but controlled by useManualAddress flag)
    this.setupAutocomplete();
  }

  

  private setupAutocomplete() {
    console.log('[DEBUG] setupAutocomplete() called - subscription created');
    
    this.searchTerms.pipe(
      distinctUntilChanged(),
      switchMap((term: string) => {
        console.log('[DEBUG] searchTerms received term:', term);
        this.addressSuggestions = [];
        this.showAddressSuggestions = false;
        if (term.trim().length < 4) {
          this.addressSuggestions = [];
          this.showAddressSuggestions = false;
          this.isSearching = false;
          return of([]);
        }
        this.isSearching = true;
        console.log('[DEBUG] Calling mapboxService.autocompleteChile()');
        return timer(400).pipe(switchMap(() => this.mapboxService.autocompleteChile(term)), catchError(() => of([])));
      })
    ).subscribe({
      next: (suggestions: any[]) => {
        console.log('[DEBUG] Suggestions received:', suggestions.length, suggestions);
        this.addressSuggestions = suggestions;
        this.showAddressSuggestions = suggestions.length > 0;
        this.isSearching = false;
        console.log('[DEBUG] showAddressSuggestions:', this.showAddressSuggestions);
      },
      error: (error) => {
        console.error('[DEBUG] Error en autocompletado:', error);
        this.addressSuggestions = [];
        this.showAddressSuggestions = false;
        this.isSearching = false;
      }
    });
  }

  async askForLocationUsage() {
    console.log('[DEBUG] askForLocationUsage() called');
    
    const alert = await this.alertCtrl.create({
      header: 'Ubicación del servicio',
      message: '¿Deseas usar tu ubicación actual o agregar una dirección?',
      backdropDismiss: false,
      buttons: [
        {
          text: 'Usar ubicación actual',
          handler: () => {
            console.log('[DEBUG] User selected: Usar ubicación actual');
            this.useManualAddress = false;
            this.useCurrentLocation();
          }
        },
        {
          text: 'Agregar dirección',
          handler: () => {
            console.log('[DEBUG] User selected: Agregar dirección');
            this.useManualAddress = true;
            this.locationAddress = '';
            this.selectedAddressText = '';
            console.log('[DEBUG] useManualAddress set to:', this.useManualAddress);
          }
        }
      ]
    });
    await alert.present();
  }

  useCurrentLocation() {
    if (!this.userLocation) return;
    
    this.locationAddress = 'Mi ubicación actual';
    this.selectedAddressText = 'Mi ubicación actual';
    this.selectedAddressObject = {
      center: [this.userLocation.lng, this.userLocation.lat],
      place_name: 'Mi ubicación actual'
    };
  }

  loadProvider(providerId: number, serviceId: number | null = null) {
    this.isLoading = true;

    // Siempre usar /detailed para obtener email + address + servicios completos
    forkJoin({
      providerData: this.coreService.getProviderById(providerId).pipe(catchError(() => of(null))),
      reviews: this.coreService.getProviderReviews(providerId).pipe(catchError(() => of([])))
    }).subscribe({
      next: ({ providerData, reviews }) => {
        if (providerData) {
          const pd: any = providerData;
          const services: ServiceProvider[] = Array.isArray(pd.services) ? pd.services : [];
          this.providerServices = services;

          // Consolidar portafolio de todos los servicios (sin duplicados)
          const allPortfolio: string[] = services.flatMap((svc: any) => {
            const raw = svc?.portfolio_images;
            if (!raw) return [];
            if (Array.isArray(raw)) {
              return raw.map((img: any) => (typeof img === 'string' ? img : (img?.url ?? ''))).filter(Boolean);
            }
            if (typeof raw === 'string') {
              try { 
                const parsed = JSON.parse(raw);
                return Array.isArray(parsed) 
                  ? parsed.map((img: any) => (typeof img === 'string' ? img : (img?.url ?? ''))).filter(Boolean)
                  : [];
              } catch { return []; }
            }
            return [];
          });
          this.portfolioImages = [...new Set(allPortfolio)];

          // Buscar el servicio específico o usar el primero disponible
          const targetService = serviceId
            ? (services.find((s: any) => s.service_id === serviceId || s.id === serviceId) || services[0])
            : services[0];

          if (targetService) {
            this.provider = {
              ...targetService,
              provider_id: targetService.provider_id || pd.id,
              user_id: pd.user_id || targetService.user_id,
              avatar: pd.avatar || targetService.avatar,
              rating: pd.rating_avg || targetService.rating_avg || 0,
              total_reviews: pd.total_reviews || targetService.total_reviews || 0,
              email: pd.email || '',
              phone: targetService.phone,
              business_name: targetService.business_name,
              address: targetService.address,
              description: targetService.description,
              hourly_rate: targetService.hourly_rate,
              portfolio_images: targetService.portfolio_images || []
            } as ServiceProvider;

            const targetServiceAny = targetService as any;
            const svcId = targetServiceAny.service_id || targetServiceAny.service_category_id || targetServiceAny.id;
            if (svcId) this.selectedServiceId = Number(svcId);
          } else {
            this.provider = { ...pd, email: pd.email || '' } as ServiceProvider;
          }
        }

        this.reviews = reviews as Review[];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.showToast('Error al cargar información del proveedor');
      }
    });
  }

  // ── Métodos del lightbox de portafolio ──────────────────────────

  setActiveTab(tab: 'profile' | 'reviews' | 'contact', segment?: HTMLIonSegmentElement) {
    if (tab === 'contact' && this.isGuest) {
      if (segment) segment.value = this.activeTab;
      this.openGuestAuth();
      return;
    }
    this.activeTab = tab;
  }

  get providerDescription(): string {
    if (this.provider?.description) return this.provider.description;
    if (this.provider?.bio) return this.provider.bio;
    return 'Proveedor de servicios profesional. Contacta para más información.';
  }

  get hasPortfolio(): boolean {
    return this.portfolioImages.length > 0;
  }

  openLightbox(images: string[], index: number) {
    this.lightboxImages = images;
    this.lightboxIndex  = index;
    this.lightboxOpen   = true;
  }

  closeLightbox() {
    this.lightboxOpen = false;
  }

  lightboxNext() {
    this.lightboxIndex = (this.lightboxIndex + 1) % this.lightboxImages.length;
  }

  lightboxPrev() {
    this.lightboxIndex = (this.lightboxIndex - 1 + this.lightboxImages.length) % this.lightboxImages.length;
  }

  // ────────────────────────────────────────────────────────────────

  selectTime(time: string) {
    this.selectedTime = time;
  }

  onAddressFocus() {
    console.log('[DEBUG] onAddressFocus() - hasShownLocationPrompt:', this.hasShownLocationPrompt, 'useManualAddress:', this.useManualAddress);
    
    // First interaction: show location prompt
    if (!this.hasShownLocationPrompt) {
      this.hasShownLocationPrompt = true;
      
      // Load user location from state
      const savedLoc = this.stateService.getUserLocation();
      console.log('[DEBUG] savedLoc from stateService:', savedLoc);
      if (savedLoc) {
        this.userLocation = { lat: savedLoc.latitude, lng: savedLoc.longitude };
      }
      
      this.askForLocationUsage();
      return;
    }

    // Subsequent interactions: only show suggestions if manual address mode
    if (this.useManualAddress && this.addressSuggestions.length > 0) {
      this.showAddressSuggestions = true;
      console.log('[DEBUG] Showing existing suggestions');
    }
  }

  onAddressInput(event: any) {
    console.log('[DEBUG] onAddressInput() - useManualAddress:', this.useManualAddress);
    
    // Only process if manual address mode is active
    if (!this.useManualAddress) {
      console.log('[DEBUG] Returning early - useManualAddress is false');
      return;
    }

    const query = event.target.value;
    console.log('[DEBUG] Query value:', query, 'length:', query.length);
    
    this.selectedAddressText = query;
    this.locationAddress = query;
    
    if (this.selectedAddressObject && query !== this.getSuggestionDisplayText(this.selectedAddressObject)) {
      this.selectedAddressObject = null;
      this.userLocation = null;
    }
    
    this.searchTerms.next(query);
    if (query.trim().length >= 4) {
      console.log('[DEBUG] Query >= 3 chars, emitting to searchTerms');
      this.isSearching = true;
      this.showAddressSuggestions = true;
    } else {
      this.isSearching = false;
      this.showAddressSuggestions = false;
      this.addressSuggestions = [];
    }
  }

  onAddressBlur() {
    // Only process if manual address mode is active
    if (!this.useManualAddress) {
      return;
    }

    setTimeout(() => {
      const active = document.activeElement as HTMLElement | null;
      if (active?.closest('#provider-info-booking-address')) return;
      if (this.selectedAddressObject && !this.selectedAddressText) {
        this.selectedAddressText = this.getSuggestionDisplayText(this.selectedAddressObject);
        this.locationAddress = this.selectedAddressText;
      }
      this.showAddressSuggestions = false;
    }, 200);
  }

  selectAddressSuggestion(suggestion: any) {
    this.searchTerms.next('');
    this.selectedAddressObject = suggestion;
    this.selectedAddressText = this.getSuggestionDisplayText(suggestion);
    this.locationAddress = this.selectedAddressText;
    
    if (suggestion.center) {
      const [lng, lat] = suggestion.center;
      this.userLocation = { lat, lng };
    }
    
    this.showAddressSuggestions = false;
    this.addressSuggestions = [];
  }

  clearAddress() {
    this.searchTerms.next('');
    this.selectedAddressText = '';
    this.locationAddress = '';
    this.selectedAddressObject = null;
    this.userLocation = null;
    this.addressSuggestions = [];
    this.showAddressSuggestions = false;
    this.useManualAddress = false;
    this.hasShownLocationPrompt = false;
    console.log('[DEBUG] clearAddress() - Reset all address state variables');
  }

  getSuggestionIcon(suggestion: any): string {
    const types = suggestion.place_type || [];
    if (types.includes('place')) return 'business';
    if (types.includes('locality')) return 'location';
    if (types.includes('region')) return 'map';
    if (types.includes('address')) return 'home';
    if (types.includes('poi')) return 'flag';
    return 'pin';
  }

  getSuggestionColor(suggestion: any): string {
    const types = suggestion.place_type || [];
    if (types.includes('place')) return 'primary';
    if (types.includes('locality')) return 'secondary';
    if (types.includes('region')) return 'tertiary';
    if (types.includes('address')) return 'success';
    return 'medium';
  }

  getSuggestionContext(suggestion: any): string {
    if (suggestion.place_name && suggestion.text) {
      const parts = suggestion.place_name.split(',');
      if (parts.length > 1) {
        return parts.slice(1).join(',').trim();
      }
    }
    return '';
  }

  getSuggestionDisplayText(suggestion: any): string {
    if (suggestion.text && suggestion.address) {
      return `${suggestion.text} ${suggestion.address}`;
    }
    if (suggestion.place_name) {
      return suggestion.place_name;
    }
    if (suggestion.text) {
      return suggestion.text;
    }
    return 'Dirección desconocida';
  }

  // async bookService() {
  //   if (!this.provider) {
  //     this.showToast('No se ha seleccionado un proveedor');
  //     return;
  //   }

  //   if (!this.selectedDate || !this.selectedTime) {
  //     this.showToast('Por favor selecciona fecha y hora');
  //     return;
  //   }

  //   if (!this.locationAddress) {
  //     this.showToast('Por favor ingresa una dirección');
  //     return;
  //   }
  // }
  
  openDateTimeModal() {
    this.showDateTimeModal = true;
  }

  closeDateTimeModal() {
    this.showDateTimeModal = false;
  }

  confirmDateTime() {
    // Validate that date and time are selected
    if (!this.selectedDate || !this.selectedTime) {
      this.showToast('Por favor selecciona fecha y hora', 'warning');
      return;
    }
    this.closeDateTimeModal();
  }

  bookService = async () => {
    this.bookingAttempted = true;
    this.descriptionError = '';

    // Check auth
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      await this.presentGuestAccessModal({
        message: 'Para reservar este servicio debes continuar con el acceso desde el modal de autenticación.',
        registerRoute: '/auth/login',
        loginRoute: '/auth/login'
      });
      return;
    }

    if (!this.hasPremium && this.provider) {
      const providerId = Number(this.provider.provider_id || this.provider.id || 0);
      if (!this.contactLimitService.isProviderContactedToday(providerId) && this.contactLimitService.hasReachedDailyContactLimit()) {
        const alert = await this.alertCtrl.create({
          header: 'Límite diario alcanzado',
          message: `Ya contactaste a 3 proveedores distintos hoy. Podrás volver a contactar en ${this.contactLimitService.resetRemainingLabel()} cuando se restablezca la cuota diaria.`,
          buttons: [{ text: 'Entendido', role: 'cancel' }],
        });
        await alert.present();
        return;
      }
    }

    // Validate provider
    if (!this.provider) {
      this.showToast('No se ha seleccionado un proveedor');
      return;
    }

    // Validate required fields
    if (!this.selectedDate || !this.selectedTime) {
      this.showToast('Por favor completa fecha y hora', 'warning');
      return;
    }

    const description = this.description.trim();
    if (description.length >= 2) {
      this.isCheckingDescription = true;
      try {
        const result = await firstValueFrom(this.contentFilterService.validateText(description, 'generic'));
        if (result.blocked) {
          this.isCheckingDescription = false;
          this.descriptionError = 'Las notas contienen lenguaje no permitido.';
          this.showToast('Corrige las notas antes de continuar', 'warning');
          return;
        }
      } catch {
        // fail-open
      } finally {
        this.isCheckingDescription = false;
      }
    }

    this.isBookingLoading = true;

    try {
      // Extract date part (YYYY-MM-DD format)
      const datePart = this.selectedDate.includes('T')
        ? this.selectedDate.split('T')[0]
        : this.selectedDate;

      // Ensure time format is HH:mm:ss (exact format backend expects)
      let timePart = this.selectedTime;
      if (timePart.length === 5) {
        timePart = `${timePart}:00`;
      }

      const duration = 60;
      const totalPrice = (this.provider?.hourly_rate || 0) * (duration / 60);

      const resolvedProviderId = Number(
        this.provider.provider_id || this.provider.id || 0
      );

      const providerAny = this.provider as any;
      const resolvedServiceId = this.selectedServiceId > 1
        ? this.selectedServiceId
        : Number(providerAny.service_id || providerAny.service_category_id || this.selectedServiceId);

      if (!resolvedProviderId || resolvedProviderId <= 0) {
        this.isBookingLoading = false;
        this.showToast('Error: No se pudo identificar al proveedor', 'danger');
        console.error('provider_id is invalid:', { provider_id: this.provider.provider_id, id: this.provider.id });
        return;
      }

      if (!resolvedServiceId || resolvedServiceId <= 0) {
        this.isBookingLoading = false;
        this.showToast('Error: No se pudo identificar el servicio', 'danger');
        console.error('service_id is invalid:', { selectedServiceId: this.selectedServiceId, provider: this.provider });
        return;
      }

      const resolvedServiceProviderId = Number(
        (this.provider as any).service_provider_id || this.provider.id || 0
      );

      const rawCategory = (this.provider as any).service_category_name
        || (this.provider as any).category_name
        || (this.provider as any).service_category;
      const resolvedServiceCategory = typeof rawCategory === 'object' && rawCategory?.name
        ? rawCategory.name
        : (typeof rawCategory === 'string' ? rawCategory : 'GENERAL');

      const bookingData: BookingCreate = {
        provider_id: resolvedProviderId,
        service_id: resolvedServiceId,
        service_provider_id: resolvedServiceProviderId > 0 ? resolvedServiceProviderId : undefined,
        scheduled_date: datePart,
        scheduled_time: timePart,
        duration: duration,
        total_price: totalPrice,
        description: this.description || 'Sin descripción',
        location_address: this.locationAddress || 'Mi ubicación actual',
        location_lat: this.userLocation?.lat || undefined,
        location_lng: this.userLocation?.lng || undefined,
        service_category: resolvedServiceCategory
      };

      console.log('📤 Sending booking data:', JSON.stringify(bookingData, null, 2));

      this.clientBookingService.createBooking(bookingData).subscribe({
        next: async (response) => {
          this.isBookingLoading = false;
          console.log('✅ Booking created successfully:', response);
          this.showBookingModal = false;
          this.bookingAttempted = false;
          this.selectionService.clearAll();
          this.contactLimitService.recordDailyContact(resolvedProviderId);
          await this.showAlert('¡Reserva enviada!', 'Tu solicitud fue enviada exitosamente al proveedor.');
          this.router.navigate(['/client/tabs']);
        },
        error: async (err) => {
          this.isBookingLoading = false;
          console.error('❌ Booking error:', err);
          let errorMsg = 'Error al crear la reserva';
          if (err.error?.detail) errorMsg = err.error.detail;
          else if (err.error?.message) errorMsg = err.error.message;
          else if (typeof err.error === 'string') errorMsg = err.error;
          await this.showAlert('Error', errorMsg);
        }
      });

    } catch (e) {
      this.isBookingLoading = false;
      console.error('❌ Exception:', e);
      this.showToast('Error procesando la solicitud', 'danger');
    }
  }

  async startChat() {
    if (!this.provider) {
      this.showToast('Error: Proveedor no disponible', 'danger');
      return;
    }

    if (!this.authService.isAuthenticated()) {
      await this.presentGuestAccessModal({
        message: 'Para abrir el chat con un proveedor debes continuar desde el modal de autenticación.',
        registerRoute: '/auth/login',
        loginRoute: '/auth/login'
      });
      return;
    }

    console.log('🔍 [startChat] Provider object:', this.provider);
    console.log('🔍 [startChat] provider.provider_id:', this.provider.provider_id);
    console.log('🔍 [startChat] provider.user_id:', this.provider.user_id);

    if (!this.provider.provider_id) {
      console.error('❌ [startChat] ERROR: provider_id is undefined or null');
      this.showToast('Error: ID de proveedor no disponible', 'danger');
      return;
    }

    this.isStartingChat = true;

    try {
      // Start conversation with provider using provider_id (OPCIÓN B: providers.id, not user_id)
      console.log(`📞 [startChat] Iniciando conversación con provider_id=${this.provider.provider_id}`);
      const conversation = await this.chatService.startConversationWithProvider(this.provider.provider_id).toPromise();
      
      if (conversation && conversation.id) {
        this.contactLimitService.recordDailyContact(Number(this.provider?.provider_id || this.provider?.id || 0));
        this.showToast('Chat abierto', 'success');
        
        // Navigate to chat page
        setTimeout(() => {
          this.router.navigate(['/client/chat', conversation.id]);
        }, 500);
      }
    } catch (error) {
      console.error('❌ Error starting chat:', error);
      await this.presentGuestAccessModal({
        message: 'No pudimos abrir el chat. Puedes continuar con el modal de autenticación para ingresar o registrarte.',
        registerRoute: '/auth/login',
        loginRoute: '/auth/login'
      });
    } finally {
      this.isStartingChat = false;
    }
  }

  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color,
      position: 'bottom'
    });
    await toast.present();
  }

  async showAlert(header: string, message: string): Promise<void> {
    const alert = await this.alertCtrl.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }

  goBack() {
    // Si hay historial de navegación previo (venimos de otra pantalla dentro de la app),
    // regresamos a esa pantalla en lugar de forzar siempre el home de tabs.
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/client/tabs']);
    }
  }

  // ==================== BOOKING MODAL METHODS ====================

  openBookingActionSheet() {
    if (this.isGuest) {
      this.openGuestAuth();
      return;
    }
    console.log('📋 Opening booking modal');
    this.showBookingModal = true;
    // Cargar slots para la fecha actualmente seleccionada
    this.loadAvailableSlots();
  }

  onDateChange() {
    this.selectedTime = '';
    this.loadAvailableSlots();
  }

  private loadAvailableSlots() {
    if (!this.selectedDate || !this.provider) return;

    const providerId = Number((this.provider as any).provider_id || this.provider.id || 0);
    const spId = Number((this.provider as any).service_provider_id || this.provider.id || 0);
    if (!providerId || !spId) return;

    // Formato YYYY-MM-DD
    const datePart = this.selectedDate.includes('T')
      ? this.selectedDate.split('T')[0]
      : this.selectedDate;

    this.isLoadingSlots = true;
    this.slots = [];
    this.coreService.getAvailableSlots(providerId, spId, datePart).subscribe({
      next: (response) => {
        this.slots = response.slots;
        this.isLoadingSlots = false;
      },
      error: () => {
        this.slots = [];
        this.isLoadingSlots = false;
      }
    });
  }

  closeBookingActionSheet() {
    console.log('📋 Closing booking modal');
    this.showBookingModal = false;
    this.bookingAttempted = false; // Reset validation flag
  }

  confirmBookingFromSheet() {
    console.log('📋 Confirming booking from modal');
    this.bookService(); // Reutiliza el método existente
    // Si bookService() es exitoso, el modal se cierra automáticamente
    // porque navega a /client/tabs
  }
}