import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError, BehaviorSubject, filter, take, switchMap, catchError } from 'rxjs';
import { TokenStorageService } from '../services/token-storage';
import { AuthService } from '../auth';
import { environment } from '../../../../environnement/environnement';


let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);


export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  
  const tokenStorage = inject(TokenStorageService);
  const authService = inject(AuthService);

  // Skip token injection for public endpoints
  if (isPublicEndpoint(req.url)) {
    return next(req);
  }

  // Skip token injection for OAuth endpoints
  if (isOAuthEndpoint(req.url)) {
    return next(req);
  }


  const token = tokenStorage.getAccessToken();

  if (!token) {
    return next(req);
  }

  // Clone request and add authorization header
  const authReq = addAuthHeader(req, token);


  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        return handle401Error(authReq, next, tokenStorage, authService);
      }
      
      return throwError(() => error);
    })
  );
};

/**
 * Add authorization header to request
 */
function addAuthHeader(req: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
}

/**
 * Handle 401 Unauthorized error with token refresh
 */
function handle401Error(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  tokenStorage: TokenStorageService,
  authService: AuthService
): Observable<HttpEvent<unknown>> {
  
  // If refresh is already in progress, wait for it
  if (isRefreshing) {
    return refreshTokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap(token => {
        const authReq = addAuthHeader(req, token!);
        return next(authReq);
      })
    );
  }

  // Start refresh process
  isRefreshing = true;
  refreshTokenSubject.next(null);

  return new Observable(observer => {
    // Attempt to refresh token
    authService.forceRefresh()
      .then(() => {
        // Refresh successful - get new token
        const newToken = tokenStorage.getAccessToken();
        if (newToken) {
          isRefreshing = false;
          refreshTokenSubject.next(newToken);

          // Retry original request with new token
          const authReq = addAuthHeader(req, newToken);
          next(authReq).subscribe(observer);
        } else {
          // No token after refresh - logout
          isRefreshing = false;
          refreshTokenSubject.next(null);
          authService.logout(false);
          observer.error(new Error('Authentication failed'));
        }
      })
      .catch(error => {
        // Refresh failed - logout user
        isRefreshing = false;
        refreshTokenSubject.next(null);
        authService.logout(false);
        observer.error(error);
      });
  });
}

function isPublicEndpoint(url: string): boolean {
  const publicEndpoints = environment.publicEndpoints || [];
  return publicEndpoints.some(endpoint => url.includes(endpoint));
}

function isOAuthEndpoint(url: string): boolean {
  const oauthEndpoints = [
    environment.oauth.tokenEndpoint,
    environment.oauth.authorizationEndpoint,
    environment.oauth.userInfoEndpoint,
    environment.oauth.revocationEndpoint,
    environment.oauth.endSessionEndpoint
  ].filter(Boolean) as string[];

  return oauthEndpoints.some(endpoint => url.includes(endpoint));
}