// auth.service.ts (versión corregida)
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, forkJoin, throwError, from } from 'rxjs';
import { tap, catchError, map, concatMap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { SocialAuthService, SocialUser } from '@abacritt/angularx-social-login';
import { ProviderService, ProviderProfile, ServiceProviderData } from '../../../features/provider/services/provider.service';
import { ProfileCompletionService } from '../../../core/services/profile-completion.service';
import { StorageService } from '../../../core/storage/storage.service';
import { Capacitor } from '@capacitor/core';
import { NATIVE_CREDENTIAL_INTEGRATION } from '../../../core/storage/native-credential-integration';
import { SecureSessionCoordinator } from '../../../core/storage/secure-session-coordinator';

// Interfaces exportadas
export interface User {
  id: string | number;
  email: string;
  role: string;
  access_token: string;
  user_id?: string | number;
  provider_id?: string | number;
  client_id?: string | number;
  name?: string;
  picture?: string;
  verified?: boolean;
  status?: string;
  token?: string;
  refresh_token?: string;
  terms_accepted?: boolean;
  is_new_user?: boolean;
  has_premium?: boolean;
}

export interface UserProfile extends User {
  id_contacto?: number;
  full_name: string;
  phone: string;
  run?: string;
  bio?: string;
  avatar?: string | null;
  rating_avg?: number;
  created_at?: string;
  updated_at?: string;
}

export interface LoginRolesResponse {
  email: string;
  roles: Array<'CLIENT' | 'PROVIDER'>;
  multiple_roles: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;
  private readonly storageService = inject(StorageService);
  private readonly socialAuthService = inject(SocialAuthService);
  private readonly nativeCredentialIntegration = inject(NATIVE_CREDENTIAL_INTEGRATION);
  private secureSessionCoordinator: SecureSessionCoordinator | null = null;
  private secureSessionQueue: Promise<void> = Promise.resolve();
  private secureSessionReady: Promise<void> = Promise.resolve();
  private secureModeReady = false;
  private secureModeInitError: Error | null = null;
  private secureModeFailed = false;
  private secureModeInitialized = false;
  private nativeLogoutPending = false;
  private requiresReauthentication = false;
  private readonly reauthenticationRequiredSubject = new BehaviorSubject<boolean>(false);
  readonly reauthenticationRequired$ = this.reauthenticationRequiredSubject.asObservable();
  private sessionGeneration = 0;
  private readonly sessionReady: Promise<void>;
  private readonly secureNativeMode: boolean;
  private readonly initializationBarrier: Promise<void>;
  private userSessionCredentials: { accessToken: string; refreshToken?: string } | null = null;
  private profileTokenAccessors = new WeakMap<UserProfile, { accessToken: string; refreshToken?: string }>();
  private profileCredentialViews = new WeakSet<UserProfile>();
  private profileRestoreSafeValues = new WeakMap<UserProfile, Pick<UserProfile, 'token' | 'access_token'>>();

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private userProfileSubject = new BehaviorSubject<UserProfile | null>(null);
  public userProfile$ = this.userProfileSubject.asObservable();
  private providerServicesSubject = new BehaviorSubject<ServiceProviderData[]>([]);
  public providerServices$ = this.providerServicesSubject.asObservable();
  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoadingSubject.asObservable();

  constructor(
    private http: HttpClient,
    private profileCompletion: ProfileCompletionService
  ) {
    this.secureNativeMode = Capacitor.isNativePlatform() && this.nativeCredentialIntegration.isEnabled();
    if (this.secureNativeMode) this.storageService.bindSecureModeWithoutCoordinator();
    this.sessionReady = this.loadUserFromStorage();
    this.initializationBarrier = this.sessionReady;
  }

  private loadUserFromStorage(): Promise<void> {
    const secureNativeMode = this.secureNativeMode;
    const userData = localStorage.getItem('user_data');
    const token = localStorage.getItem('token');
    let restored = Promise.resolve();

    if (secureNativeMode) {
      restored = this.restoreNativeSecureSession();
    } else {
      if (userData && token) {
        try {
          const user = JSON.parse(userData) as User;
          this.currentUserSubject.next({ ...user, token, access_token: token });
        } catch {
          this.clearLocalStorage();
        }
      } else if (userData) {
        const generation = this.sessionGeneration;
        restored = this.storageService.initialize()
          .then(() => this.storageService.getAccessToken())
          .then(storedToken => {
            if (!storedToken || this.currentUserSubject.value || generation !== this.sessionGeneration) return;
            try {
              const user = JSON.parse(userData) as User;
              this.currentUserSubject.next({ ...user, token: storedToken, access_token: storedToken });
            } catch { /* datos de perfil inválidos */ }
          }).catch(() => undefined);
      }
    }

    if (!secureNativeMode) {
      const profileData = localStorage.getItem('user_profile');
      if (profileData) {
        try { this.userProfileSubject.next(JSON.parse(profileData) as UserProfile); }
        catch { localStorage.removeItem('user_profile'); }
      }
      const servicesData = localStorage.getItem('provider_services');
      if (servicesData) {
        try { this.providerServicesSubject.next(JSON.parse(servicesData) as ServiceProviderData[]); }
        catch { localStorage.removeItem('provider_services'); }
      }
    }
    return restored;
  }

  /** Espera la restauración inicial antes de evaluar rutas protegidas. */
  waitForSessionReady(): Promise<void> {
    return Promise.all([this.sessionReady, this.secureSessionQueue]).then(() => undefined);
  }

  private restoreNativeSecureSession(): Promise<void> {
    this.secureSessionReady = (async () => {
      await this.storageService.initialize();
      const coordinator = await this.nativeCredentialIntegration.openSession();
      this.secureSessionCoordinator = coordinator;
      this.storageService.bindSecureSessionCoordinator(coordinator, true);
      const hasLegacyCredentials = await this.storageService.hasLegacyCredentials();
      try {
        await coordinator.restore();
      } catch {
        this.secureModeFailed = true;
        this.secureModeInitError = new Error('No se pudo restaurar la sesión segura');
        this.requiresReauthentication = true;
        this.reauthenticationRequiredSubject.next(true);
        this.sessionGeneration++;
        try {
          await coordinator.requireReauthentication();
        } catch {
          // Mantener modo seguro fallido y no exponer credenciales legacy.
        }
        await this.clearLegacyCredentialCopies();
        this.secureModeInitialized = true;
        this.secureModeReady = true;
        this.storageService.completeSecureModeInitialization();
        return;
      }

      if (coordinator.getState() === 'authenticated') {
        const storedUser = localStorage.getItem('user_data');
        const credentials = coordinator.getCredentials();
        const [legacyCopiesPresent, sqliteUser] = await Promise.all([
          this.storageService.hasLegacyCredentials(), this.storageService.getCurrentUser(),
        ]);
        if (!credentials) {
          this.requiresReauthentication = true;
          this.reauthenticationRequiredSubject.next(true);
          await coordinator.requireReauthentication();
          await this.clearLegacyCredentialCopies();
          this.secureModeInitialized = true;
          this.secureModeReady = true;
          this.storageService.completeSecureModeInitialization();
          return;
        }
        try {
          const user = storedUser
            ? JSON.parse(storedUser) as User
            : sqliteUser ? { ...sqliteUser, id: sqliteUser.id, email: sqliteUser.email, role: sqliteUser.role } as User : null;
          this.userSessionCredentials = credentials;
          if (legacyCopiesPresent) await this.clearLegacyCredentialCopiesExceptUser();
          if (user) {
            const { token: _token, access_token: _accessToken, refresh_token: _refreshToken, ...persistedUser } = user;
            localStorage.setItem('user_data', JSON.stringify(persistedUser));
            this.currentUserSubject.next({ ...persistedUser, token: '', access_token: '' });
            const profileJson = localStorage.getItem('user_profile');
            if (profileJson) {
              const profile = { ...(JSON.parse(profileJson) as UserProfile), token: '', access_token: '' };
              this.userProfileSubject.next(profile);
              this.profileRestoreSafeValues.set(profile, { token: '', access_token: '' });
            }
          } else {
            this.currentUserSubject.next(null);
          }
        } catch {
          this.requiresReauthentication = true;
          this.reauthenticationRequiredSubject.next(true);
          await coordinator.requireReauthentication();
          await this.clearLegacyCredentialCopies();
        }
      } else if (hasLegacyCredentials) {
        this.requiresReauthentication = true;
        this.reauthenticationRequiredSubject.next(true);
        await coordinator.requireReauthentication();
        await this.clearLegacyCredentialCopies();
      } else if (coordinator.requiresUserReauthentication()) {
        this.requiresReauthentication = true;
        this.reauthenticationRequiredSubject.next(true);
      }
      this.secureModeInitialized = true;
      this.secureModeReady = true;
      this.storageService.completeSecureModeInitialization();
    })().catch(async () => {
      this.secureModeFailed = true;
      this.requiresReauthentication = true;
      this.reauthenticationRequiredSubject.next(true);
      this.currentUserSubject.next(null);
      await this.clearLegacyCredentialCopies().catch(() => undefined);
      this.secureModeInitialized = true;
      this.secureModeReady = false;
    });
    return this.secureSessionReady;
  }

  private async clearLegacyCredentialCopies(): Promise<void> {
    try {
      await this.storageService.clearLegacyCredentials();
    } finally {
      for (const key of ['token', 'refresh_token', 'auth_access_token', 'auth_refresh_token', 'user_data', 'user_profile']) {
        localStorage.removeItem(key);
      }
      localStorage.removeItem('provider_services');
      this.clearPersistedStateToken();
      this.profileTokenAccessors = new WeakMap();
      this.profileCredentialViews = new WeakSet();
      this.profileRestoreSafeValues = new WeakMap();
    }
  }

  getSecureSessionInitializationError(): Error | null {
    return this.secureModeInitError;
  }

  private async clearLegacyCredentialCopiesExceptUser(): Promise<void> {
    await this.storageService.clearLegacyCredentials();
    for (const key of ['token', 'refresh_token', 'auth_access_token', 'auth_refresh_token']) {
      localStorage.removeItem(key);
    }
    for (const key of ['user_current_user', 'user_user_profile', 'user_provider_services']) {
      localStorage.removeItem(key);
    }
    this.clearPersistedStateToken();
    this.profileTokenAccessors = new WeakMap();
    this.profileCredentialViews = new WeakSet();
    this.profileRestoreSafeValues = new WeakMap();
  }

  private clearPersistedStateToken(): void {
    const storedState = localStorage.getItem('app-state');
    if (!storedState) return;
    try {
      const state = JSON.parse(storedState);
      delete state.token;
      localStorage.setItem('app-state', JSON.stringify(state));
    } catch {
      localStorage.removeItem('app-state');
    }
  }

  needsReauthentication(): boolean {
    return this.requiresReauthentication;
  }

  async requireNativeReauthentication(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    this.requiresReauthentication = true;
    this.reauthenticationRequiredSubject.next(true);
    this.sessionGeneration++;
    this.currentUserSubject.next(null);
    this.userProfileSubject.next(null);
    this.providerServicesSubject.next([]);
    if (!this.secureSessionCoordinator) {
      this.secureSessionCoordinator = await this.nativeCredentialIntegration.openSession();
      this.storageService.bindSecureSessionCoordinator(this.secureSessionCoordinator, true);
      this.secureModeReady = true;
    }
    await this.secureSessionCoordinator.requireReauthentication();
    await this.clearLegacyCredentialCopies();
    void this.socialAuthService.signOut().catch(() => undefined);
    this.profileCompletion.reset();
  }

  /**
   * Establece los datos del usuario (login)
   */
  setUser(user: User, token?: string): void {
    if (!user) return;
    this.sessionGeneration++;
    const userWithToken: User = {
      ...user,
      token: token || user.token || user.access_token,
      access_token: token || user.access_token || user.token || ''
    };
    const accessToken = token || userWithToken.access_token || userWithToken.token;
    const secureNativeMode = this.secureNativeMode;
    if (secureNativeMode && this.nativeLogoutPending) return;
    if (secureNativeMode && this.requiresReauthentication && !accessToken) return;
    if (secureNativeMode) {
      const generation = this.sessionGeneration;
      const { token: _token, access_token: _accessToken, refresh_token: _refreshToken, ...persistedUser } = userWithToken;
      this.secureSessionQueue = this.secureSessionQueue.catch(() => undefined)
        .then(async () => {
          await this.initializationBarrier;
          if (generation !== this.sessionGeneration) throw new Error('Operación de sesión cancelada');
          if (!this.secureSessionCoordinator) {
            this.secureSessionCoordinator = await this.nativeCredentialIntegration.openSession();
            this.storageService.bindSecureSessionCoordinator(this.secureSessionCoordinator, true);
          }
          const currentCredentials = this.secureSessionCoordinator.getCredentials();
          const nextAccessToken = accessToken || currentCredentials?.accessToken;
          if (!nextAccessToken) throw new Error('No hay sesión segura activa');
          const refreshToken = userWithToken.refresh_token || currentCredentials?.refreshToken;
          const credentials = refreshToken ? { accessToken: nextAccessToken, refreshToken } : { accessToken: nextAccessToken };
          await this.storageService.setSecureSession(credentials);
          if (generation !== this.sessionGeneration || !this.secureSessionCoordinator.getAccessToken()) {
            throw new Error('Operación de sesión cancelada');
          }
          await this.clearLegacyCredentialCopiesExceptUser();
          if (generation !== this.sessionGeneration) throw new Error('Operación de sesión cancelada');
          localStorage.setItem('user_data', JSON.stringify(persistedUser));
          this.requiresReauthentication = false;
          this.secureModeFailed = false;
          this.secureModeReady = true;
          this.storageService.completeSecureModeInitialization();
          this.reauthenticationRequiredSubject.next(false);
          this.userSessionCredentials = credentials;
          this.currentUserSubject.next({ ...persistedUser, token: '', access_token: '' });
        })
        .catch(async () => {
          if (generation !== this.sessionGeneration) throw new Error('Operación de sesión cancelada');
          this.requiresReauthentication = true;
          this.reauthenticationRequiredSubject.next(true);
          this.currentUserSubject.next(null);
          await this.secureSessionCoordinator?.requireReauthentication().catch(() => undefined);
          await this.clearLegacyCredentialCopies();
          throw new Error('No se pudo guardar la sesión segura');
        });
      return;
    }

    const { token: _token, access_token: _accessToken, refresh_token: _refreshToken, ...persistedUser } = userWithToken;
    localStorage.setItem('user_data', JSON.stringify(persistedUser));
    if (accessToken) this.persistTokens(accessToken, userWithToken.refresh_token);
    this.currentUserSubject.next(userWithToken);
  }

  /**
   * Establece los datos completos del perfil
   */
  setUserProfile(profile: Partial<UserProfile>): UserProfile {
    if (!profile) {
      console.error('Intento de establecer perfil null');
      throw new Error('Perfil no puede ser null');
    }

    // Combinar con usuario actual
    const currentUser = this.getCurrentUser();
    
    // Asegurar valores requeridos
    const updatedProfile: UserProfile = {
      id: profile.id || currentUser?.id || 0,
      email: profile.email || currentUser?.email || '',
      role: profile.role || currentUser?.role || '',
      access_token: currentUser?.access_token || currentUser?.token || '',
      user_id: profile.user_id || currentUser?.user_id,
      provider_id: profile.provider_id || currentUser?.provider_id,
      client_id: profile.client_id || currentUser?.client_id,
      name: profile.name || currentUser?.name,
      picture: profile.picture || currentUser?.picture,
      verified: profile.verified || currentUser?.verified,
      token: currentUser?.token || currentUser?.access_token,
      
      // Campos específicos de UserProfile
      id_contacto: profile.id_contacto ? Number(profile.id_contacto) : 
                  currentUser?.provider_id ? Number(currentUser.provider_id) : 
                  currentUser?.id ? Number(currentUser.id) : undefined,
      full_name: profile.full_name || '',
      phone: profile.phone || '',
      run: profile.run,
      bio: profile.bio,
      avatar: profile.avatar,
      rating_avg: profile.rating_avg,
      status: profile.status,
      created_at: profile.created_at,
      updated_at: profile.updated_at
    };

    if (Capacitor.isNativePlatform() && this.nativeCredentialIntegration.isEnabled()) {
      const { token: _token, access_token: _accessToken, refresh_token: _refreshToken, ...profileWithoutCredentials } = updatedProfile;
      const safeProfile = profileWithoutCredentials as UserProfile;
      if (this.userSessionCredentials) this.profileTokenAccessors.set(safeProfile, this.userSessionCredentials);
      this.profileCredentialViews.add(safeProfile);
      localStorage.setItem('user_profile', JSON.stringify(profileWithoutCredentials));
      this.userProfileSubject.next(safeProfile);
      return safeProfile;
    }

    const { token: _token, access_token: _accessToken, refresh_token: _refreshToken, ...persistedProfile } = updatedProfile;
    localStorage.setItem('user_profile', JSON.stringify(persistedProfile));
    this.userProfileSubject.next(updatedProfile);
    
    return updatedProfile;
  }

  /**
   * Obtiene el perfil completo del usuario desde la API y lo almacena
   */
  fetchUserProfileFromApi(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/users/me`).pipe(
      tap((response: any) => {
        if (response?.profile) {
          this.setUserProfile({
            full_name: response.profile.full_name || '',
            phone: response.profile.phone || '',
            avatar: response.profile.avatar,
            bio: response.profile.bio
          });
        }
      })
    );
  }

  /**
   * Establece los servicios del proveedor
   */
  setProviderServices(services: ServiceProviderData[]): void {
    console.log('Estableciendo servicios:', services.length, 'servicios');
    
    localStorage.setItem('provider_services', JSON.stringify(services));
    this.providerServicesSubject.next(services);
  }

  /**
   * Carga datos completos del proveedor (perfil + servicios)
   */
  loadCompleteProviderData(providerService: ProviderService): Observable<{ profile: ProviderProfile; services: ServiceProviderData[] }> {
    this.isLoadingSubject.next(true);
    
    const currentUser = this.getCurrentUser();
    const providerId = currentUser?.provider_id || currentUser?.id;
    
    if (!providerId) {
      this.isLoadingSubject.next(false);
      throw new Error('Usuario no autenticado o sin ID de proveedor');
    }
    
    return forkJoin({
      profile: providerService.getProviderProfile(providerId.toString()),
      services: providerService.getProviderServices(providerId.toString())
    }).pipe(
      map((result) => ({
        profile: result.profile,
        services: result.services as unknown as ServiceProviderData[]
      })),
      tap({
        next: (results) => {
          // Crear perfil completo
          const userProfile: Partial<UserProfile> = {
            ...currentUser,
            ...results.profile,
            id_contacto: Number(providerId),
            token: currentUser?.token || currentUser?.access_token,
            access_token: currentUser?.access_token || currentUser?.token || ''
          };
          
          // Guardar en estado
          this.setUserProfile(userProfile);
          this.setProviderServices(results.services as ServiceProviderData[]);
          this.isLoadingSubject.next(false);
          
          console.log('Datos completos guardados exitosamente');
        },
        error: (error) => {
          console.error('Error en loadCompleteProviderData');
          this.isLoadingSubject.next(false);
        }
      }),
      catchError((error) => {
        this.isLoadingSubject.next(false);
        throw error;
      })
    );
  }

  /**
   * Obtiene el usuario actual (sincrónico)
   */
  getCurrentUser(): User | null {
    const user = this.currentUserSubject.value;
    if (!user || !this.secureNativeMode || !this.nativeCredentialIntegration.isEnabled()) return user;
    return { ...user, token: '', access_token: '', refresh_token: undefined };
  }

  /**
   * Obtiene el perfil completo del usuario (sincrónico)
   */
  getUserProfile(): UserProfile | null {
    let profile = this.userProfileSubject.value;
    if (!profile && this.secureNativeMode && this.nativeCredentialIntegration.isEnabled()) {
      const saved = localStorage.getItem('user_profile');
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as UserProfile;
          const safeProfile = { ...parsed, token: '', access_token: '' };
          const credentials = this.getEffectiveSessionCredentials();
          if (credentials) this.profileTokenAccessors.set(safeProfile, credentials);
          this.profileCredentialViews.add(safeProfile);
          this.userProfileSubject.next(safeProfile);
          profile = safeProfile;
        } catch { localStorage.removeItem('user_profile'); }
      }
    }
    if (!profile || !this.secureNativeMode || !this.nativeCredentialIntegration.isEnabled()) return profile;
    if (this.profileCredentialViews.has(profile)) return profile;
    const credentials = this.profileTokenAccessors.get(profile);
    return { ...profile, token: credentials?.accessToken || '', access_token: credentials?.accessToken || '', refresh_token: undefined };
  }

  /**
   * Obtiene los servicios del proveedor (sincrónico)
   */
  getProviderServices(): ServiceProviderData[] {
    return this.providerServicesSubject.value;
  }

  /**
   * Verifica si hay datos del perfil cargados
   */
  hasProfileData(): boolean {
    return this.userProfileSubject.value !== null;
  }

  /**
   * Verifica si hay servicios cargados
   */
  hasServicesData(): boolean {
    return this.providerServicesSubject.value.length > 0;
  }

  /**
   * Verifica si todos los datos están cargados
   */
  hasCompleteData(): boolean {
    return this.hasProfileData() && this.hasServicesData();
  }

  /**
   * Observables para suscribirse a cambios
   */
  getCurrentUserObservable(): Observable<User | null> {
    return this.secureNativeMode && this.nativeCredentialIntegration.isEnabled()
      ? this.currentUser$.pipe(map(user => user ? { ...user, token: '', access_token: '', refresh_token: undefined } : null))
      : this.currentUser$;
  }

  getUserProfileObservable(): Observable<UserProfile | null> {
    return this.secureNativeMode && this.nativeCredentialIntegration.isEnabled()
      ? this.userProfile$.pipe(map(profile => {
        if (!profile) return null;
        if (this.profileCredentialViews.has(profile)) return profile;
        const safeValues = this.profileRestoreSafeValues.get(profile);
        if (safeValues) return { ...profile, ...safeValues };
        const credentials = this.profileTokenAccessors.get(profile);
        return { ...profile, token: credentials?.accessToken || '', access_token: credentials?.accessToken || '', refresh_token: undefined };
      }))
      : this.userProfile$;
  }

  getProviderServicesObservable(): Observable<ServiceProviderData[]> {
    return this.providerServices$;
  }

  getIsLoadingObservable(): Observable<boolean> {
    return this.isLoading$;
  }

  /**
   * Limpia todos los datos (excepto datos básicos de autenticación)
   */
  clearProfileData(): void {
    console.log('Limpiando datos de perfil y servicios...');
    
    localStorage.removeItem('user_profile');
    localStorage.removeItem('provider_services');
    this.userProfileSubject.next(null);
    this.providerServicesSubject.next([]);
  }

  /**
   * Limpia todos los datos incluyendo autenticación
   */
  clearAllData(): void {
    console.log('Limpiando todos los datos...');
    this.sessionGeneration++;
    this.userSessionCredentials = null;
    this.clearLocalStorage();
    this.currentUserSubject.next(null);
    this.userProfileSubject.next(null);
    this.providerServicesSubject.next([]);
    this.isLoadingSubject.next(false);
  }

  private clearSecureSessionOnLogout(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return Promise.resolve();
    if (this.nativeCredentialIntegration.isEnabled()) this.nativeLogoutPending = true;
    if (this.nativeCredentialIntegration.isEnabled()) {
      this.requiresReauthentication = true;
      this.reauthenticationRequiredSubject.next(true);
    }
    const cleanup = async () => {
      if (this.nativeCredentialIntegration.isEnabled() && !this.secureSessionCoordinator) {
        this.secureSessionCoordinator = await this.nativeCredentialIntegration.openSession();
        this.storageService.bindSecureSessionCoordinator(this.secureSessionCoordinator, true);
        this.secureModeReady = true;
      }
      if (this.nativeCredentialIntegration.isEnabled() && this.secureSessionCoordinator) {
        await this.secureSessionCoordinator.logout();
      } else if (this.secureSessionCoordinator) {
        this.secureSessionCoordinator = null;
      }
      this.requiresReauthentication = false;
      this.secureModeFailed = false;
      this.reauthenticationRequiredSubject.next(false);
      await this.storageService.clearLegacyCredentials();
      if (this.nativeCredentialIntegration.isEnabled()) {
        this.secureModeReady = true;
        this.secureModeInitialized = true;
        this.storageService.completeSecureModeInitialization();
      }
      this.nativeLogoutPending = false;
    };
    this.secureSessionQueue = this.secureSessionQueue.catch(() => undefined).then(cleanup);
    return this.secureSessionQueue;
  }

  private clearLegacySessionData(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('auth_access_token');
    localStorage.removeItem('auth_refresh_token');
    localStorage.removeItem('app-state');
    localStorage.removeItem('user_data');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('provider_services');
    void this.storageService.clearLegacyCredentials().catch(() => undefined);
    this.clearPersistedStateToken();
  }

  /**
   * Limpia localStorage
   */
  private clearLocalStorage(): void {
    localStorage.removeItem('user_data');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('provider_services');
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('auth_access_token');
    localStorage.removeItem('auth_refresh_token');
    this.clearPersistedStateToken();

    if (Capacitor.isNativePlatform() && this.nativeCredentialIntegration.isEnabled()) {
      this.requiresReauthentication = true;
      this.currentUserSubject.next(null);
      void this.clearSecureSessionOnLogout().catch(() => undefined);
      return;
    }

    if (Capacitor.isNativePlatform() && this.secureSessionCoordinator) {
      const generation = this.sessionGeneration;
      this.requiresReauthentication = true;
      this.secureSessionQueue = this.secureSessionQueue
        .then(() => this.secureSessionCoordinator!.requireReauthentication())
        .then(() => this.storageService.clearLegacyCredentials())
        .catch(() => {
          if (generation === this.sessionGeneration) this.requiresReauthentication = true;
        });
    } else {
      this.storageService.removeAccessToken().catch(() => undefined);
      this.storageService.removeRefreshToken().catch(() => undefined);
    }
  }

  private persistTokens(accessToken: string, refreshToken?: string): void {
    if (Capacitor.isNativePlatform() && this.nativeCredentialIntegration.isEnabled()) return;

    // Legacy/web path remains unchanged while native storage is not opted in.
    if (!Capacitor.isNativePlatform()) localStorage.setItem('token', accessToken);
    this.storageService.setAccessToken(accessToken).catch(() => undefined);
    if (refreshToken) {
      if (!Capacitor.isNativePlatform()) localStorage.setItem('refresh_token', refreshToken);
      this.storageService.setRefreshToken(refreshToken).catch(() => undefined);
    }
  }

  async persistRefreshedCredentials(accessToken: string, refreshToken?: string, expectedAccessToken?: string): Promise<void> {
    if (Capacitor.isNativePlatform() && this.nativeCredentialIntegration.isEnabled()) {
      const generation = this.sessionGeneration;
      await this.waitForSessionReady();
      if (!this.secureSessionCoordinator || this.secureModeFailed || this.requiresReauthentication ||
          generation !== this.sessionGeneration || (expectedAccessToken && this.getToken() !== expectedAccessToken)) {
        throw new Error('Sesión segura nativa no inicializada');
      }
      const currentRefreshToken = refreshToken || this.secureSessionCoordinator.getCredentials()?.refreshToken;
      const credentials = currentRefreshToken ? { accessToken, refreshToken: currentRefreshToken } : { accessToken };
      await this.storageService.setSecureSession(credentials);
      if (generation !== this.sessionGeneration || this.secureSessionCoordinator.getAccessToken() !== accessToken) {
        throw new Error('Renovación de sesión cancelada');
      }
      this.userSessionCredentials = credentials;
      this.syncUserTokensInMemory(accessToken);
      this.secureModeFailed = false;
      this.storageService.syncSecureSessionState();
      return;
    }
    this.persistTokens(accessToken, refreshToken);
  }

  private syncUserTokensInMemory(accessToken: string): void {
    const refreshToken = this.getEffectiveSessionCredentials()?.refreshToken;
    const credentials = refreshToken ? { accessToken, refreshToken } : { accessToken };
    const user = this.currentUserSubject.value;
    if (user) this.currentUserSubject.next({ ...user, token: '', access_token: '' });
    const profile = this.userProfileSubject.value;
    if (profile) this.userProfileSubject.next({ ...profile, token: '', access_token: '' });
    this.userSessionCredentials = credentials;
    const updatedProfile = this.userProfileSubject.value;
    if (updatedProfile) this.profileTokenAccessors.set(updatedProfile, credentials);
  }

  private getEffectiveSessionCredentials(): { accessToken: string; refreshToken?: string } | null {
    return this.secureSessionCoordinator?.getCredentials() ?? this.userSessionCredentials;
  }

  private getEffectiveAccessToken(): string | null {
    return this.secureSessionCoordinator?.getAccessToken() ?? null;
  }

  /**
   * Métodos de autenticación existentes
   */

  getLoginRoles(email: string): Observable<LoginRolesResponse> {
    return this.http.get<LoginRolesResponse>(`${this.apiUrl}/auth/login-roles`, {
      params: { email: email.trim().toLowerCase() }
    });
  }

  loginClient(credentials: { email: string, password: string, role?: 'CLIENT' | 'PROVIDER' }): Observable<any> {
    // Enviar como JSON en lugar de URLSearchParams
    const body = {
      username: credentials.email,
      password: credentials.password,
      role: credentials.role,
    };

    return this.http.post(`${this.apiUrl}/auth/login`, body).pipe(
      tap((response: any) => {
        if (!response || typeof response !== 'object' || !response.access_token) {
          throw new HttpErrorResponse({
            status: 401,
            statusText: 'Unauthorized',
            url: `${this.apiUrl}/auth/login`,
            error: { detail: 'Email o contraseña incorrectos' }
          });
        }

        this.persistTokens(response.access_token, response.refresh_token);
        
        let tempUser: User;
      
        if (response.role === "PROVIDER") {
          tempUser = {
            id: response.provider_id || response.user_id,
            email: response.email,
            role: response.role,
            access_token: response.access_token,
            user_id: response.user_id,
            provider_id: response.provider_id
          };
        } else if (response.role === "CLIENT") {
          tempUser = {
            id: response.user_id,
            email: response.email,
            role: response.role,
            access_token: response.access_token,
            user_id: response.user_id,
            client_id: response.client_id
          };
        } else {
          tempUser = {
            id: response.user_id,
            email: response.email,
            role: response.role,
            access_token: response.access_token,
            user_id: response.user_id
          };
        }
        
        this.setUser({ ...tempUser, refresh_token: response.refresh_token }, response.access_token);
      }),
      concatMap((response: any) => from(this.waitForSessionReady()).pipe(map(() => response))),
      catchError((error) => {
        console.error('Error en login');
        return throwError(() => error);
      })
    );
  }

  loginWithGoogle(idToken: string, role: string = 'CLIENT'): Observable<any> {
    // Backend espera: { id_token: string, role: string }
    // Backend retorna: { access_token, user_id, role, provider_id, client_id, email, name, avatar_url, terms_accepted }
    return this.http.post(`${this.apiUrl}/auth/oauth/google`, { id_token: idToken, role }).pipe(
      tap((response: any) => {
        this.persistTokens(response.access_token, response.refresh_token);

        const googleUser: User = {
          id: response.user_id,
          email: response.email,
          role: response.role || 'CLIENT',
          access_token: response.access_token,
          user_id: response.user_id,
          provider_id: response.provider_id,
          client_id: response.client_id,
          name: response.name,
          picture: response.avatar_url,
          terms_accepted: response.terms_accepted,
          is_new_user: response.is_new_user,
        };

        this.setUser({ ...googleUser, refresh_token: response.refresh_token }, response.access_token);
      }),
      concatMap((response: any) => from(this.waitForSessionReady()).pipe(map(() => response))),
      catchError((error) => {
        console.error('Error en loginWithGoogle');
        throw error;
      })
    );
  }

  loginWithFacebook(accessToken: string, role: string = 'CLIENT', emailHint?: string): Observable<any> {
    // Backend espera: { access_token: string, role: string }
    // Backend retorna: { access_token, user_id, role, provider_id, client_id, email, name, avatar_url, terms_accepted }
    return this.http.post(`${this.apiUrl}/auth/oauth/facebook`, {
      access_token: accessToken,
      role,
      email_hint: emailHint?.trim().toLowerCase() || undefined,
    }).pipe(
      tap((response: any) => {
        this.persistTokens(response.access_token, response.refresh_token);
        const facebookUser: User = {
          id: response.user_id,
          email: response.email,
          role: response.role || 'CLIENT',
          access_token: response.access_token,
          user_id: response.user_id,
          provider_id: response.provider_id,
          client_id: response.client_id,
          name: response.name,
          picture: response.avatar_url,
          terms_accepted: response.terms_accepted,
          is_new_user: response.is_new_user,
        };
        this.setUser({ ...facebookUser, refresh_token: response.refresh_token }, response.access_token);
      }),
      concatMap((response: any) => from(this.waitForSessionReady()).pipe(map(() => response))),
      catchError((error) => {
        console.error('Error en loginWithFacebook');
        throw error;
      })
    );
  }

  loginWithApple(identityToken: string, role: string = 'CLIENT', fullName?: string, emailHint?: string): Observable<any> {
    // Backend espera: { identity_token: string, role: string, full_name?: string, email_hint?: string }
    // El backend debe decodificar el identity_token (JWT de Apple) para obtener email/sub.
    // Backend retorna: { access_token, user_id, role, provider_id, client_id, email, name, avatar_url, terms_accepted }
    return this.http.post(`${this.apiUrl}/auth/oauth/apple`, {
      identity_token: identityToken,
      role,
      full_name: fullName?.trim() || undefined,
      email_hint: emailHint?.trim().toLowerCase() || undefined,
    }).pipe(
      tap((response: any) => {
        this.persistTokens(response.access_token, response.refresh_token);
        const appleUser: User = {
          id: response.user_id,
          email: response.email,
          role: response.role || 'CLIENT',
          access_token: response.access_token,
          user_id: response.user_id,
          provider_id: response.provider_id,
          client_id: response.client_id,
          name: response.name,
          picture: response.avatar_url,
          terms_accepted: response.terms_accepted,
          is_new_user: response.is_new_user,
        };
        this.setUser({ ...appleUser, refresh_token: response.refresh_token }, response.access_token);
      }),
      concatMap((response: any) => from(this.waitForSessionReady()).pipe(map(() => response))),
      catchError((error) => {
        console.error('Error en loginWithApple');
        throw error;
      })
    );
  }

  acceptTerms(emailOptIn: boolean): Observable<any> {
    return this.http.patch(`${this.apiUrl}/auth/accept-terms`, { email_opt_in: emailOptIn }).pipe(
      tap(() => {
        const currentUser = this.getCurrentUser();
        if (currentUser) {
          const updated: User = { ...currentUser, terms_accepted: true };
          this.setUser(updated);
        }
      }),
      catchError((error) => {
        console.error('Error en acceptTerms');
        throw error;
      })
    );
  }

  handleGoogleSocialUser(socialUser: SocialUser): Observable<any> {
    const googleIdToken = socialUser?.idToken || socialUser?.authToken || (socialUser as any)?.response?.id_token;

    if (!socialUser || !googleIdToken) {
      throw new Error('Usuario de Google no válido');
    }

    return this.loginWithGoogle(googleIdToken);
  }

  logout(): Promise<void> {
    console.log('Ejecutando logout...');
    const accessToken = this.getToken();
    if (accessToken) {
      this.storageService.getRefreshToken()
        .then((refreshToken) => {
          this.http.post(`${this.apiUrl}/auth/logout`, {
            refresh_token: refreshToken || undefined,
          }).subscribe({ error: () => {} });
        })
        .catch(() => {
          this.http.post(`${this.apiUrl}/auth/logout`, {}).subscribe({ error: () => {} });
        });
    }

    void this.socialAuthService.signOut().catch(() => undefined);
    this.profileCompletion.reset();
    this.clearAllData();
    return (this.secureNativeMode ? this.secureSessionQueue : this.clearSecureSessionOnLogout()).catch(() => {
      this.requiresReauthentication = true;
      this.reauthenticationRequiredSubject.next(true);
      throw new Error('No se pudo completar la limpieza de la sesión segura');
    });
  }

  /**
   * Elimina la cuenta del usuario autenticado (Apple Guideline 5.1.1(v)).
   * Requiere que el backend exponga DELETE /users/me.
   */
  deleteAccount(): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/me`);
  }

  isAuthenticated(): boolean {
    if (Capacitor.isNativePlatform() && this.nativeCredentialIntegration.isEnabled()) {
      const authenticated = this.secureModeReady && !this.secureModeFailed && !this.requiresReauthentication && !!this.getEffectiveAccessToken() && !!this.currentUserSubject.value;
      this.storageService.syncSecureSessionState();
      return authenticated;
    }
    const hasToken = Capacitor.isNativePlatform() && this.secureSessionCoordinator
      ? !!this.secureSessionCoordinator.getAccessToken()
      : !!this.currentUserSubject.value?.access_token || !!this.currentUserSubject.value?.token || !!localStorage.getItem('token');
    const hasUser = !!this.currentUserSubject.value;
    return hasToken && hasUser;
  }

  getToken(): string | null {
    if (Capacitor.isNativePlatform() && this.nativeCredentialIntegration.isEnabled()) {
      return this.secureModeReady && !this.secureModeFailed && !this.requiresReauthentication && !this.nativeLogoutPending
        ? this.secureSessionCoordinator?.getAccessToken() ?? null : null;
    }
    if (Capacitor.isNativePlatform() && this.secureSessionCoordinator) {
      return this.secureSessionCoordinator.getAccessToken();
    }
    return this.currentUserSubject.value?.access_token || this.currentUserSubject.value?.token || localStorage.getItem('token');
  }

  handleSecureRefreshFailure(): void {
    this.invalidateSecureSessionAfterRefreshFailure();
  }

  private invalidateSecureSessionAfterRefreshFailure(): void {
    if (!Capacitor.isNativePlatform() || !this.nativeCredentialIntegration.isEnabled()) return;
    this.requiresReauthentication = true;
    this.secureModeFailed = true;
    this.reauthenticationRequiredSubject.next(true);
    this.sessionGeneration++;
    this.currentUserSubject.next(null);
    this.userProfileSubject.next(null);
    this.userSessionCredentials = null;
    this.nativeLogoutPending = true;
    localStorage.removeItem('user_data');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('provider_services');
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    this.clearPersistedStateToken();
    this.secureSessionQueue = this.secureSessionQueue.catch(() => undefined).then(async () => {
      await this.nativeCredentialIntegration.requireReauthentication();
      this.secureSessionCoordinator = await this.nativeCredentialIntegration.openSession();
      this.storageService.bindSecureSessionCoordinator(this.secureSessionCoordinator, true);
      await this.storageService.clearLegacyCredentials();
    }).catch(() => {
      this.secureModeFailed = true;
      this.secureModeReady = false;
    }).finally(() => {
      this.nativeLogoutPending = false;
    });
    void this.socialAuthService.signOut().catch(() => undefined);
    this.profileCompletion.reset();
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica si el token almacenado existe Y no está expirado.
   * Decodifica el campo exp del payload JWT (client-side, no es validación criptográfica).
   */
  isTokenValid(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  // Métodos existentes para compatibilidad
  loginClientJson(credentials: { email: string, password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login-json`, credentials).pipe(
      tap((response: any) => {
        this.persistTokens(response.access_token, response.refresh_token);
        const userFromResponse = response.user as User;
        this.setUser({ ...userFromResponse, refresh_token: response.refresh_token }, response.access_token);
      }),
      concatMap((response: any) => from(this.waitForSessionReady()).pipe(map(() => response))),
      catchError((error) => {
        console.error('Error en loginClientJson');
        throw error;
      })
    );
  }

  registerClient(clientData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register-client`, clientData).pipe(
      catchError((error) => {
        console.error('Error en registerClient');
        throw error;
      })
    );
  }

  registerProvider(providerData: any): Observable<any> {
    // El backend espera multipart/form-data
    const formData = new FormData();
    formData.append('email', providerData.email);
    formData.append('password', providerData.password);
    formData.append('full_name', providerData.full_name);
    formData.append('run', providerData.run);
    
    if (providerData.phone) {
      formData.append('phone', providerData.phone);
    }
    formData.append('bio', providerData.bio || '');
    // El backend espera UploadFile para avatar, no string.
    // Solo enviar si es base64 (foto cargada por el usuario), convertida a Blob.
    if (providerData.avatar && providerData.avatar.startsWith('data:')) {
      const blob = this.base64ToBlob(providerData.avatar);
      formData.append('avatar', blob, 'avatar.jpg');
    }
    // Si es URL (avatar por defecto), no enviar el campo — el backend asigna su propio default.
    formData.append('terms_accepted', providerData.terms_accepted === true ? 'true' : 'false');
    formData.append('email_opt_in', providerData.email_opt_in === true ? 'true' : 'false');

    return this.http.post(`${this.apiUrl}/auth/register-provider`, formData).pipe(
      tap((response: any) => {
        if (response && response.id) {
          // Crear un objeto temporal que cumpla con la interfaz UserProfile
          const newUserProfile: Partial<UserProfile> = {
            id: response.id,
            email: providerData.email,
            role: 'PROVIDER',
            access_token: response.token || '',
            full_name: providerData.full_name
          };
          
          // Convertir a User para setUser
          const newUser: User = {
            id: response.id,
            email: providerData.email,
            role: 'PROVIDER',
            access_token: response.token || '',
            name: providerData.full_name
          };
          
          this.setUser(newUser, response.token);
          // También guardar como perfil si hay más datos
          if (providerData.full_name) {
            this.setUserProfile(newUserProfile);
          }
        }
      }),
      catchError((error) => {
        console.error('Error en registerProvider');
        throw error;
      })
    );
  }

  private base64ToBlob(base64: string): Blob {
    const parts = base64.split(';base64,');
    const contentType = parts[0].split(':')[1] || 'image/jpeg';
    const raw = window.atob(parts[1]);
    const uInt8Array = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      uInt8Array[i] = raw.charCodeAt(i);
    }
    return new Blob([uInt8Array], { type: contentType });
  }

  /**
   * Actualiza solo los servicios del proveedor
   */
  refreshProviderServices(providerService: ProviderService): Observable<ServiceProviderData[]> {
    this.isLoadingSubject.next(true);
    
    const currentUser = this.getCurrentUser();
    const providerId = currentUser?.provider_id || currentUser?.id;
    
    if (!providerId) {
      this.isLoadingSubject.next(false);
      throw new Error('No hay ID de proveedor disponible');
    }
    
    return providerService.getProviderServices(providerId.toString()).pipe(
      map((services: any[]) => services as ServiceProviderData[]),
      tap({
        next: (services: ServiceProviderData[]) => {
          console.log('Servicios actualizados:', services.length, 'servicios');
          this.setProviderServices(services);
          this.isLoadingSubject.next(false);
        },
        error: (error) => {
          console.error('Error actualizando servicios');
          this.isLoadingSubject.next(false);
        }
      })
    );
  }

  /**
   * Forzar recarga de todos los datos
   */
  reloadProviderData(providerService: ProviderService): Observable<{ profile: ProviderProfile; services: ServiceProviderData[] }> {
    console.log('Forzando recarga de datos del proveedor...');
    this.clearProfileData();
    return this.loadCompleteProviderData(providerService);
  }

  /**
   * Verifica el email usando el token recibido por correo
   */
  verifyEmail(token: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/auth/verify-email`, { params: { token } });
  }

  /**
   * Solicita (o reenvía) el email de verificación
   */
  resendVerificationEmail(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/send-verification-email`, { email });
  }

  /**
   * Inicia el proceso de recuperación de contraseña
   */
  resetPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/reset-password`, { email });
  }

  /**
   * Establece una nueva contraseña usando el token de recuperación
   */
  setNewPassword(token: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/set-new-password`, { 
      token, 
      new_password: newPassword 
    });
  }
}