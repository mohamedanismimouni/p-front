import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../../../environnement/environnement';
import { PkceService } from './pkce';
import { CryptoService } from './crypto';
import {
  TokenResponse,
  TokenRequest,
  SessionState,
  AuthorizationRequest,
  OAuthErrorResponse,
  PkceParams
} from '../models/auth.models';

/**
 * OAuth Service
 * Handles OAuth2/OpenID Connect protocol operations
 * - Authorization request building
 * - Token exchange
 * - Token refresh
 * - Token revocation
 */
@Injectable({
  providedIn: 'root'
})
export class OAuthService {
  private readonly http = inject(HttpClient);
  private readonly pkceService = inject(PkceService);
  private readonly cryptoService = inject(CryptoService);
  
  private readonly config = environment.oauth;
  
  // Session state storage (temporary, only during auth flow)
  private readonly SESSION_STATE_KEY = 'oauth_session_state';

  /**
   * Initiate OAuth2 authorization flow
   * Generates PKCE params, builds authorization URL, and redirects
   * @param redirectUrl Optional URL to redirect after successful authentication
   */
  async initiateAuthorization(redirectUrl?: string): Promise<void> {
    try {
      // Generate PKCE parameters
      const pkceParams = await this.pkceService.generatePkceParams();
      
      // Generate state and nonce for CSRF protection
      const state = this.cryptoService.generateRandomString(32);
      const nonce = this.cryptoService.generateRandomString(32);

      // Store session state (needed for callback validation)
      this.storeSessionState({
        state,
        nonce,
        codeVerifier: pkceParams.codeVerifier,
        createdAt: Date.now(),
        expiresAt: Date.now() + (5 * 60 * 1000), // 5 minutes
        redirectUrl
      });

      // Build authorization URL
      const authUrl = this.buildAuthorizationUrl({
        client_id: this.config.clientId,
        redirect_uri: this.config.redirectUri,
        response_type: this.config.responseType,
        scope: this.config.scope,
        state,
        nonce,
        code_challenge: pkceParams.codeChallenge,
        code_challenge_method: pkceParams.codeChallengeMethod
      });

      // Redirect to authorization server
      window.location.href = authUrl;
    } catch (error) {
      console.error('Failed to initiate authorization:', error);
      throw new Error('Failed to start authentication flow');
    }
  }

  /**
   * Exchange authorization code for tokens
   * @param code Authorization code
   * @param state State parameter (for CSRF validation)
   * @returns Token response
   */
  async exchangeCodeForTokens(code: string, state: string): Promise<TokenResponse> {
    // Validate state and get session
    const sessionState = this.getSessionState();
    if (!sessionState || sessionState.state !== state) {
      throw new Error('Invalid state parameter - possible CSRF attack');
    }

    // Check if session has expired
    if (Date.now() > sessionState.expiresAt) {
      this.clearSessionState();
      throw new Error('Authorization session has expired');
    }

    try {
      // Prepare token request
      const tokenRequest: TokenRequest = {
        grant_type: 'authorization_code',
        code,
        redirect_uri: this.config.redirectUri,
        client_id: this.config.clientId,
        code_verifier: sessionState.codeVerifier
      };

      // Exchange code for tokens
      const tokenResponse = await this.requestTokens(tokenRequest);

      // Clear session state
      this.clearSessionState();

      return tokenResponse;
    } catch (error) {
      this.clearSessionState();
      throw error;
    }
  }

  /**
   * Refresh access token using refresh token
   * @param refreshToken Refresh token
   * @returns New token response
   */
  async refreshAccessToken(refreshToken: string): Promise<TokenResponse> {
    const tokenRequest: TokenRequest = {
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: this.config.clientId
    };

    return await this.requestTokens(tokenRequest);
  }

  /**
   * Revoke token (logout from OAuth server)
   * @param token Token to revoke (access or refresh token)
   * @param tokenTypeHint Type of token ('access_token' or 'refresh_token')
   */
  async revokeToken(token: string, tokenTypeHint?: 'access_token' | 'refresh_token'): Promise<void> {
    if (!this.config.revocationEndpoint) {
      console.warn('Token revocation endpoint not configured');
      return;
    }

    try {
      const params = new HttpParams()
        .set('token', token)
        .set('client_id', this.config.clientId)
        .set('token_type_hint', tokenTypeHint || 'access_token');

      await firstValueFrom(
        this.http.post(this.config.revocationEndpoint, params, {
          headers: new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' })
        })
      );
    } catch (error) {
      console.error('Token revocation failed:', error);
      // Don't throw - revocation failure shouldn't prevent logout
    }
  }

  /**
   * Get user info from userInfo endpoint
   * @param accessToken Access token
   * @returns User info
   */
  async getUserInfo(accessToken: string): Promise<any> {
    if (!this.config.userInfoEndpoint) {
      throw new Error('UserInfo endpoint not configured');
    }

    try {
      return await firstValueFrom(
        this.http.get(this.config.userInfoEndpoint, {
          headers: new HttpHeaders({
            Authorization: `Bearer ${accessToken}`
          })
        })
      );
    } catch (error) {
      console.error('Failed to fetch user info:', error);
      throw new Error('Failed to retrieve user information');
    }
  }

  /**
   * Initiate logout flow with end_session endpoint
   * @param idToken ID token for logout hint
   */
  initiateLogout(idToken?: string): void {
    if (!this.config.endSessionEndpoint) {
      // Redirect to post-logout URI directly
      window.location.href = this.config.postLogoutRedirectUri;
      return;
    }

    const params = new URLSearchParams({
      client_id: this.config.clientId,
      post_logout_redirect_uri: this.config.postLogoutRedirectUri,
      ...(idToken && { id_token_hint: idToken })
    });

    const logoutUrl = `${this.config.endSessionEndpoint}?${params.toString()}`;
    window.location.href = logoutUrl;
  }

  /**
   * Get redirect URL from session state
   * @returns Stored redirect URL or null
   */
  getStoredRedirectUrl(): string | null {
    const sessionState = this.getSessionState();
    return sessionState?.redirectUrl || null;
  }

  /**
   * Build authorization URL with all required parameters
   * @param request Authorization request parameters
   * @returns Complete authorization URL
   */
  private buildAuthorizationUrl(request: AuthorizationRequest): string {
    const endpoint = this.config.authorizationEndpoint;
    if (!endpoint) {
      throw new Error('Authorization endpoint not configured');
    }

    const params = new URLSearchParams({
      client_id: request.client_id,
      redirect_uri: request.redirect_uri,
      response_type: request.response_type,
      scope: request.scope,
      state: request.state,
      code_challenge: request.code_challenge,
      code_challenge_method: request.code_challenge_method,
      ...(request.nonce && { nonce: request.nonce }),
      ...(request.prompt && { prompt: request.prompt }),
      ...(request.max_age && { max_age: request.max_age.toString() }),
      ...(request.ui_locales && { ui_locales: request.ui_locales }),
      ...(request.id_token_hint && { id_token_hint: request.id_token_hint }),
      ...(request.login_hint && { login_hint: request.login_hint }),
      ...(request.acr_values && { acr_values: request.acr_values })
    });

    return `${endpoint}?${params.toString()}`;
  }

  /**
   * Request tokens from token endpoint
   * @param request Token request parameters
   * @returns Token response
   */
  private async requestTokens(request: TokenRequest): Promise<TokenResponse> {
    if (!this.config.tokenEndpoint) {
      throw new Error('Token endpoint not configured');
    }

    try {
      // Build form-encoded request body
      const params = new HttpParams()
        .set('grant_type', request.grant_type)
        .set('client_id', request.client_id)
        .set('code', request.code || '')
        .set('refresh_token', request.refresh_token || '')
        .set('redirect_uri', request.redirect_uri || '')
        .set('code_verifier', request.code_verifier || '');

      const response = await firstValueFrom(
        this.http.post<TokenResponse>(this.config.tokenEndpoint, params.toString(), {
          headers: new HttpHeaders({
            'Content-Type': 'application/x-www-form-urlencoded'
          })
        })
      );

      return response;
    } catch (error: any) {
      console.error('Token request failed:', error);
      
      // Handle OAuth error response
      if (error.error) {
        const oauthError = error.error as OAuthErrorResponse;
        throw new Error(oauthError.error_description || oauthError.error || 'Token request failed');
      }
      
      throw new Error('Failed to obtain tokens');
    }
  }

  /**
   * Store session state during authorization flow
   * @param state Session state
   */
  private storeSessionState(state: SessionState): void {
    try {
      sessionStorage.setItem(this.SESSION_STATE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Failed to store session state:', error);
      throw new Error('Failed to initialize authentication session');
    }
  }

  /**
   * Get stored session state
   * @returns Session state or null
   */
  private getSessionState(): SessionState | null {
    try {
      const stored = sessionStorage.getItem(this.SESSION_STATE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  /**
   * Clear session state
   */
  private clearSessionState(): void {
    sessionStorage.removeItem(this.SESSION_STATE_KEY);
  }
}
