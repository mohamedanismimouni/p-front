import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject, timer, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TokenStorageService } from './services/token-storage';
import { CryptoService } from './services/crypto';
import {
  AuthState,
  TokenResponse,
  TokenSet,
  UserProfile,
  TokenClaims
} from './models/auth.models';
import { environment } from '../../../environnement/environnement';
import { OAuthService } from './services/oauth';
import { OidcSecurityService } from 'angular-auth-oidc-client';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly oauthService = inject(OidcSecurityService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly cryptoService = inject(CryptoService);
  private readonly router = inject(Router);
  
  private readonly config = environment.oauth;
  
  // Token refresh management
  private tokenRefreshSubscription?: Subscription;
  private readonly destroy$ = new Subject<void>();

  // ============= SIGNALS (Reactive State) =============
  
  /**
   * Private writeable signals (only this service can modify)
   */
  private readonly _isAuthenticated = signal<boolean>(false);
  private readonly _isLoading = signal<boolean>(false);
  private readonly _user = signal<UserProfile | null>(null);
  private readonly _error = signal<string | null>(null);

  /**
   * Public readonly signals (components can read)
   */
  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly user = this._user.asReadonly();
  readonly error = this._error.asReadonly();

  /**
   * Computed signals (derived state)
   */
  readonly authState = computed<AuthState>(() => ({
    isAuthenticated: this._isAuthenticated(),
    isLoading: this._isLoading(),
    user: this._user(),
    error: this._error()
  }));

  readonly userRoles = computed<string[]>(() => this._user()?.roles || []);
  readonly userPermissions = computed<string[]>(() => this._user()?.permissions || []);
  readonly isEmailVerified = computed<boolean>(() => this._user()?.emailVerified || false);

  constructor() {
    // Effect: Log authentication state changes (for debugging)
    effect(() => {
      if (environment.production) return;
      console.log('[AuthService] State changed:', {
        isAuthenticated: this._isAuthenticated(),
        user: this._user()?.email,
        isLoading: this._isLoading()
      });
    });
  }

  // ============= AUTHENTICATION METHODS =============

  /**
   * Initialize authentication state
   * Should be called during app bootstrap
   * Attempts to restore session from stored tokens
   */
  async initialize(): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);

    try {
      // Check if we have stored tokens
      if (!this.tokenStorage.hasStoredAuthData()) {
        this._isLoading.set(false);
        return;
      }

      // Try to restore session using refresh token
      const refreshToken = await this.tokenStorage.getRefreshToken();
      if (refreshToken) {
        await this.refreshTokens(refreshToken);
      } else {
        // No refresh token - clear everything
        await this.clearAuthState();
      }
    } catch (error) {
      console.error('Failed to initialize auth state:', error);
      await this.clearAuthState();
    } finally {
      this._isLoading.set(false);
    }
  }

  /**
   * Start login flow
   * Redirects to OAuth authorization server
   * @param redirectUrl URL to redirect after successful login
   */
  async login(redirectUrl?: string): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);

  }

  /**
   * Handle OAuth callback (authorization code)
   * Should be called by the callback route component
   * @param code Authorization code
   * @param state State parameter
   */
  async handleCallback(code: string, state: string): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);

    
    
      this._isLoading.set(false);
    
  }

  /**
   * Logout user
   * Clears tokens and redirects to OAuth logout endpoint
   * @param navigateToLogin Whether to navigate to login page after logout
   */
  async logout(navigateToLogin: boolean = true): Promise<void> {
    this._isLoading.set(true);

    try {
      // Get ID token for logout hint
      const idToken = this.tokenStorage.getIdToken();
      
      // Get access token for revocation
      const accessToken = this.tokenStorage.getAccessToken();
      
    
      
      const refreshToken = await this.tokenStorage.getRefreshToken();
      

      // Clear local state
      await this.clearAuthState();

      
    } catch (error) {
      console.error('Logout failed:', error);
      // Clear state even if revocation fails
      await this.clearAuthState();
      
      if (navigateToLogin) {
        await this.router.navigate(['']);
      }
    }
  }

  /**
   * Force token refresh
   * Useful for manually triggering token refresh
   */
  async forceRefresh(): Promise<void> {
    const refreshToken = await this.tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    await this.refreshTokens(refreshToken);
  }

  /**
   * Check if user has specific role
   * @param role Role to check
   * @returns True if user has role
   */
  hasRole(role: string): boolean {
    return this.userRoles().includes(role);
  }

  /**
   * Check if user has any of the specified roles
   * @param roles Roles to check
   * @returns True if user has at least one role
   */
  hasAnyRole(roles: string[]): boolean {
    const userRoles = this.userRoles();
    return roles.some(role => userRoles.includes(role));
  }

  /**
   * Check if user has all specified roles
   * @param roles Roles to check
   * @returns True if user has all roles
   */
  hasAllRoles(roles: string[]): boolean {
    const userRoles = this.userRoles();
    return roles.every(role => userRoles.includes(role));
  }

  /**
   * Check if user has specific permission
   * @param permission Permission to check
   * @returns True if user has permission
   */
  hasPermission(permission: string): boolean {
    return this.userPermissions().includes(permission);
  }

  /**
   * Get access token (for manual API calls)
   * WARNING: Use sparingly - HTTP interceptor should handle token injection
   * @returns Access token or null
   */
  getAccessToken(): string | null {
    return this.tokenStorage.getAccessToken();
  }

  /**
   * Get user claims from ID token
   * @returns Token claims or null
   */
  getUserClaims(): TokenClaims | null {
    const idToken = this.tokenStorage.getIdToken();
    if (!idToken) return null;

    return this.cryptoService.decodeJwt<TokenClaims>(idToken);
  }

  // ============= PRIVATE METHODS =============

  /**
   * Process token response and update state
   * @param tokenResponse Token response from OAuth server
   */
  private async processTokenResponse(tokenResponse: TokenResponse): Promise<void> {
    // Calculate expiration timestamp
    const expiresAt = Date.now() + (tokenResponse.expires_in * 1000);

    // Create token set
    const tokenSet: TokenSet = {
      accessToken: tokenResponse.access_token,
      refreshToken: tokenResponse.refresh_token,
      idToken: tokenResponse.id_token,
      tokenType: tokenResponse.token_type,
      expiresAt,
      scope: tokenResponse.scope
    };

    // Store tokens
    await this.tokenStorage.storeTokens(tokenSet);

    // Extract user profile
    const user = await this.extractUserProfile(tokenResponse);
    
    // Update state
    this._user.set(user);
    this._isAuthenticated.set(true);
    this._error.set(null);

    // Setup automatic token refresh
    this.scheduleTokenRefresh(expiresAt);
  }

  /**
   * Extract user profile from token response
   * @param tokenResponse Token response
   * @returns User profile
   */
  private async extractUserProfile(tokenResponse: TokenResponse): Promise<UserProfile> {
    try {
      // Decode ID token to get basic claims
      const claims = tokenResponse.id_token
        ? this.cryptoService.decodeJwt<TokenClaims>(tokenResponse.id_token)
        : null;

      if (!claims) {
        throw new Error('No ID token available');
      }

      // Optionally fetch additional user info from userInfo endpoint
      let additionalInfo: any = {};
      if (this.config.userInfoEndpoint) {
        
      }

      // Build user profile
      return {
        id: claims.sub,
        email: claims.email || additionalInfo.email || '',
        name: claims.name || additionalInfo.name || '',
        firstName: claims.given_name || additionalInfo.given_name,
        lastName: claims.family_name || additionalInfo.family_name,
        picture: claims.picture || additionalInfo.picture,
        roles: claims.roles || additionalInfo.roles || [],
        permissions: claims.permissions || additionalInfo.permissions || [],
        emailVerified: claims.email_verified || additionalInfo.email_verified || false,
        ...additionalInfo
      };
    } catch (error) {
      console.error('Failed to extract user profile:', error);
      throw new Error('Failed to retrieve user information');
    }
  }

  /**
   * Refresh tokens using refresh token
   * @param refreshToken Refresh token
   */
  private async refreshTokens(refreshToken: string): Promise<void> {
    
  }

  /**
   * Schedule automatic token refresh
   * @param expiresAt Token expiration timestamp
   */
  private scheduleTokenRefresh(expiresAt: number): void {
    // Cancel existing refresh timer
    this.tokenRefreshSubscription?.unsubscribe();

    if (!this.config.tokenRefreshEnabled) {
      return;
    }

    // Calculate when to refresh (before expiration)
    const refreshOffset = this.config.tokenRefreshOffsetSeconds * 1000;
    const refreshAt = expiresAt - refreshOffset;
    const delay = Math.max(0, refreshAt - Date.now());

    // Schedule refresh
    this.tokenRefreshSubscription = timer(delay)
      .pipe(takeUntil(this.destroy$))
      .subscribe(async () => {
        try {
          const refreshToken = await this.tokenStorage.getRefreshToken();
          if (refreshToken) {
            await this.refreshTokens(refreshToken);
          } else {
            // No refresh token - logout
            await this.logout(false);
          }
        } catch (error) {
          console.error('Automatic token refresh failed:', error);
          await this.logout(false);
        }
      });
  }

  /**
   * Clear authentication state
   */
  private async clearAuthState(): Promise<void> {
    // Cancel refresh timer
    this.tokenRefreshSubscription?.unsubscribe();
    
    // Clear tokens
    await this.tokenStorage.clearTokens();
    
    // Reset state
    this._isAuthenticated.set(false);
    this._user.set(null);
    this._error.set(null);
  }

  /**
   * Cleanup on service destroy
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.tokenRefreshSubscription?.unsubscribe();
  }
}