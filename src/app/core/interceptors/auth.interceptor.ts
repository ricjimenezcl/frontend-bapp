// src/app/core/interceptors/auth.interceptor.ts
import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
  HttpErrorResponse,
  HttpClient
} from '@angular/common/http';
import { Observable, throwError, from, BehaviorSubject } from 'rxjs';
import { catchError, switchMap, filter, take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { StorageService } from '../storage/storage.service';
import { AuthService } from '../../features/auth/services/auth.service';
import { AlertController } from '@ionic/angular';
import { environment } from '../../../environments/environment';

// Dominios externos que NO deben recibir el JWT token
const EXTERNAL_DOMAINS = [
  'photon.komoot.io',
  'nominatim.openstreetmap.org',
  'maps.geoapify.com',
  'tiles.openfreemap.org',
  'api.openfreemap.org',
];

/**
 * Interceptor que agrega el token de autenticación a las peticiones
 */
export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>, 
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const storageService = inject(StorageService);
  const authService = inject(AuthService);

  // Si es una API externa, pasar sin token
  const isExternal = EXTERNAL_DOMAINS.some(domain => req.url.includes(domain));
  if (isExternal) {
    return next(req);
  }
  
  // URLs que no requieren autenticación
  const publicUrls = [
    '/auth/login',
    '/auth/login-roles',
    '/auth/register',
    '/auth/oauth/google',
    '/auth/oauth/facebook',
    '/auth/reset-password',
    '/auth/set-new-password',
    '/auth/verify-email',
    '/auth/send-verification-email',
    '/categories/main-categories',
    '/categories/services'
  ];
  
  // Verificar si es una URL pública
  const isPublicUrl = publicUrls.some(url => req.url.includes(url));
  
  if (isPublicUrl) {
    return next(req);
  }
  
  // Priorizar token persistido en SQLite (nativo) y mantener fallback legacy localStorage.
  const tokenPromise = storageService.isSecureSessionBound()
    ? authService.waitForSessionReady().then(() => storageService.isSecureModeReady() ? storageService.getAccessToken() : null)
    : storageService.getAccessToken();
  return from(tokenPromise).pipe(
    switchMap(asyncToken => {
      const token = storageService.isSecureSessionBound() ? asyncToken : asyncToken || localStorage.getItem('token');
      if (asyncToken) {
        const authReq = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });
        return next(authReq);
      }

      if (token) {
        const authReq = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });
        return next(authReq);
      }
      
      // Sin token, enviar request sin auth
      return next(req);
    })
  );
};

/**
 * Estado del refresh — compartido entre llamadas concurrentes que fallen con 401.
 * Evita múltiples llamadas a /auth/refresh simultáneas.
 */
let isRefreshing = false;
let refreshToken$ = new BehaviorSubject<string | null>(null);
let isShowingSessionAlert = false;
const REFRESH_FAILED_SENTINEL = '__refresh_failed__';
const SERVER_ERROR_MESSAGE = 'Ocurrió un error en el servidor. Intenta nuevamente en unos minutos.';

/**
 * Verifica si el token JWT almacenado está expirado (decodificación client-side, no criptográfica).
 */
function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
  } catch {
    return true; // Si no se puede decodificar, asumimos expirado
  }
}

/**
 * Realiza el refresh del token y lo almacena.
 * Retorna:
 *   - string  → nuevo token válido
 *   - null    → token expirado y refresh falló (mostrar alert de sesión)
 *   - 'skip'  → endpoint de refresh no existe (404/405) — NO cerrar sesión
 */
async function attemptTokenRefresh(http: HttpClient, storageService: StorageService, authService: AuthService): Promise<string | null | 'skip'> {
  const secureMode = storageService.isSecureSessionBound();
  const currentToken = await storageService.getAccessToken() || (!secureMode ? localStorage.getItem('token') : null);
  const refreshToken = await storageService.getRefreshToken() || (!secureMode ? localStorage.getItem('refresh_token') : null);
  if (!currentToken) return null;
  try {
    const response: any = await http.post(
      `${environment.apiUrl}/auth/refresh`,
      { refresh_token: refreshToken || undefined },
      { headers: { Authorization: `Bearer ${currentToken}` } }
    ).toPromise();
    const newToken: string = response?.access_token;
    const newRefreshToken: string | undefined = response?.refresh_token;
    if (newToken) {
      if (secureMode) {
        await authService.persistRefreshedCredentials(newToken, newRefreshToken, currentToken);
      } else {
        localStorage.setItem('token', newToken);
        await storageService.setAccessToken(newToken);
        if (newRefreshToken) {
          localStorage.setItem('refresh_token', newRefreshToken);
          await storageService.setRefreshToken(newRefreshToken);
        }
      }
      return newToken;
    }
  } catch (err: any) {
    const status = err?.status ?? 0;
    // 404/405 → el backend no tiene endpoint de refresh → no forzar logout
    if (status === 404 || status === 405) {
      console.warn('⚠️ [Auth] /auth/refresh no existe en el backend. Verificando expiración del token...');
      // Si el token NO está expirado, el 401 original puede ser un error transitorio
      if (!isTokenExpired(currentToken)) {
        console.warn('⚠️ [Auth] Token aún válido — omitiendo logout por 401 transitorio');
        return 'skip';
      }
    }
    // Para cualquier otro error (401, 500, red), el token está inválido → mostrar alert
    console.error('❌ [Auth] Refresh falló con status:', status);
  }
  return null;
}

/**
 * Interceptor que maneja errores HTTP globalmente con silent refresh en 401.
 */
export const errorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const router = inject(Router);
  const storageService = inject(StorageService);
  const authService = inject(AuthService);
  const alertController = inject(AlertController);
  const http = inject(HttpClient);
  const nativeSecureMode = storageService.isSecureSessionBound();

  // No aplicar refresh en APIs externas, refresh o login
  const isExternal = EXTERNAL_DOMAINS.some(domain => req.url.includes(domain));
  const isAuthCall = req.url.includes('/auth/refresh') || req.url.includes('/auth/login');

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      console.error('🔴 HTTP Error:', error.status);

      if (error.status === 401 && !isAuthCall && !isExternal) {
        if (nativeSecureMode && authService.needsReauthentication()) {
          return throwError(() => error);
        }
        const hasLocalSession = storageService.hasToken() || (!storageService.isSecureSessionBound() && (!!localStorage.getItem('token') || !!localStorage.getItem('refresh_token')));
        if (!hasLocalSession) {
          return throwError(() => error);
        }

        if (isRefreshing) {
          return refreshToken$.pipe(
            filter(t => t !== null),
            take(1),
            switchMap(newToken => {
              if (newToken === REFRESH_FAILED_SENTINEL) {
                return throwError(() => error);
              }

              const retried = req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } });
              return next(retried);
            })
          );
        }

        isRefreshing = true;
        refreshToken$.next(null);

        return from(attemptTokenRefresh(http, storageService, authService)).pipe(
          switchMap(result => {
            isRefreshing = false;
            if (typeof result === 'string' && result !== 'skip') {
              // Refresh exitoso — reintentar la request original con el nuevo token
              refreshToken$.next(result);
              const retried = req.clone({ setHeaders: { Authorization: `Bearer ${result}` } });
              return next(retried);
            }
            if (result === 'skip') {
              // Endpoint de refresh no existe Y token aún válido → relanzar error sin logout
              refreshToken$.next(null);
              return throwError(() => error);
            }
            // null → token verdaderamente expirado → mostrar alert y limpiar sesión
            refreshToken$.next(REFRESH_FAILED_SENTINEL);
            return from(showSessionExpiredAlert(alertController, storageService, authService, router)).pipe(
              switchMap(() => throwError(() => error))
            );
          }),
          catchError(refreshErr => {
            isRefreshing = false;
            refreshToken$.next(REFRESH_FAILED_SENTINEL);
            // Si es el error original relanzado (skip), no mostrar alert
            if (refreshErr === error) {
              return throwError(() => refreshErr);
            }
            return from(showSessionExpiredAlert(alertController, storageService, authService, router)).pipe(
              switchMap(() => throwError(() => refreshErr))
            );
          })
        );
      }

      if (error.status === 403) {
        console.log('⚠️ Error 403: Acceso denegado');
      }
      if (error.status === 500) {
        console.error('🔴 Error 500: Error interno del servidor');
      }
      if (error.status === 0) {
        console.error('🔴 Error de red: Sin conexión al servidor');
      }

      // Un 5xx puede traer texto interno (SQL, trazas) en `detail`: no debe llegar a la UI.
      if (error.status >= 500 && !isExternal) {
        return throwError(() => new HttpErrorResponse({
          error: { detail: SERVER_ERROR_MESSAGE },
          headers: error.headers,
          status: error.status,
          statusText: error.statusText,
          url: error.url ?? undefined,
        }));
      }

      return throwError(() => error);
    })
  );
};

async function showSessionExpiredAlert(
  alertController: AlertController,
  storageService: StorageService,
  authService: AuthService,
  router: Router
): Promise<void> {
  if (router.url.includes('/auth/login') || isShowingSessionAlert) return;
  isShowingSessionAlert = true;
  if (storageService.isSecureSessionBound()) {
    authService.handleSecureRefreshFailure();
    await authService.waitForSessionReady().catch(() => undefined);
  } else {
    await authService.logout().catch(() => undefined);
    await storageService.clearSession();
  }
  const alert = await alertController.create({
    header: 'Sesión expirada',
    message: 'Tu sesión ha finalizado por inactividad. Por favor, inicia sesión nuevamente.',
    backdropDismiss: false,
    buttons: [{
      text: 'Aceptar',
      handler: () => {
        isShowingSessionAlert = false;
        router.navigate(['/auth/login'], {
          replaceUrl: true,
          queryParams: authService.needsReauthentication()
            ? { reauthenticationRequired: 'true' }
            : { sessionExpired: 'true' },
        });
      }
    }]
  });
  await alert.present();
}

/**
 * Interceptor de logging para desarrollo
 */
export const loggingInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>, 
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const startTime = Date.now();
  
  console.log(`📤 [${req.method}]`);
  
  return next(req).pipe(
    catchError((error) => {
      const duration = Date.now() - startTime;
      console.log(`📥 [${req.method}] ${error.status} (${duration}ms)`);
      return throwError(() => error);
    })
  );
};

/**
 * Interceptor que agrega headers comunes
 */
export const headersInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  // No agregar headers propios a APIs externas públicas
  const isExternal = EXTERNAL_DOMAINS.some(domain => req.url.includes(domain));
  if (isExternal) {
    return next(req);
  }

  if (req.headers.has('Content-Type')) {
    return next(req);
  }

  if (req.body instanceof FormData) {
    return next(req);
  }

  const modifiedReq = req.clone({
    setHeaders: {
      'Accept': 'application/json'
    }
  });

  return next(modifiedReq);
};

/**
 * Interceptor para manejar caché offline
 */
export const offlineCacheInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>, 
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  if (req.method !== 'GET') {
    return next(req);
  }
  
  if (!navigator.onLine) {
    console.log('📴 Offline: Intentando obtener desde cache');
  }
  
  return next(req);
};