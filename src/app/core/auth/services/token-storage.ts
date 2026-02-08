import { Injectable, inject } from '@angular/core';
import { CryptoService } from '../services/crypto';
import { TokenSet } from '../models/auth.models';

@Injectable({
  providedIn: 'root'
})
export class TokenStorageService {
  private readonly cryptoService = inject(CryptoService);
  
  private accessToken: string | null = null;
  private tokenExpiration: number | null = null;
  private idToken: string | null = null;
  
  private readonly REFRESH_TOKEN_KEY = 'auth_refresh_token';
  private readonly TOKEN_META_KEY = 'auth_token_meta';
  
  private encryptionKey: string | null = null;

  constructor() {
    this.initializeEncryptionKey();
  }


  private async initializeEncryptionKey(): Promise<void> {
    try {
      this.encryptionKey = await this.cryptoService.generateBrowserFingerprint();
    } catch (error) {
      console.error('Failed to generate encryption key:', error);
      // Fallback to a session-specific key
      this.encryptionKey = this.cryptoService.generateRandomString(32);
    }
  }

  /**
   * Store tokens (access token in memory, refresh token encrypted in sessionStorage)
   * @param tokenSet Token set to store
   */
  async storeTokens(tokenSet: TokenSet): Promise<void> {
    // Store access token in memory
    this.accessToken = tokenSet.accessToken;
    this.tokenExpiration = tokenSet.expiresAt;
    this.idToken = tokenSet.idToken || null;

    // Store refresh token encrypted in sessionStorage (if available)
    if (tokenSet.refreshToken) {
      await this.storeRefreshToken(tokenSet.refreshToken);
    }

    // Store metadata (non-sensitive)
    this.storeTokenMetadata({
      expiresAt: tokenSet.expiresAt,
      tokenType: tokenSet.tokenType,
      scope: tokenSet.scope
    });
  }

  /**
   * Get access token from memory
   * @returns Access token or null
   */
  getAccessToken(): string | null {
    return this.accessToken;
  }

  /**
   * Get ID token from memory
   * @returns ID token or null
   */
  getIdToken(): string | null {
    return this.idToken;
  }

  /**
   * Get refresh token from encrypted storage
   * @returns Refresh token or null
   */
  async getRefreshToken(): Promise<string | null> {
    try {
      if (!this.encryptionKey) {
        await this.initializeEncryptionKey();
      }

      const encryptedToken = sessionStorage.getItem(this.REFRESH_TOKEN_KEY);
      if (!encryptedToken) {
        return null;
      }

      return await this.cryptoService.decrypt(encryptedToken, this.encryptionKey!);
    } catch (error) {
      console.error('Failed to retrieve refresh token:', error);
      // Clear corrupted data
      sessionStorage.removeItem(this.REFRESH_TOKEN_KEY);
      return null;
    }
  }

  /**
   * Check if access token exists and is not expired
   * @param offsetSeconds Consider expired N seconds before actual expiration
   * @returns True if valid token exists
   */
  hasValidAccessToken(offsetSeconds: number = 0): boolean {
    if (!this.accessToken || !this.tokenExpiration) {
      return false;
    }

    const now = Date.now();
    const offset = offsetSeconds * 1000;
    return this.tokenExpiration - offset > now;
  }

  /**
   * Check if refresh token exists
   * @returns True if refresh token exists in storage
   */
  hasRefreshToken(): boolean {
    return sessionStorage.getItem(this.REFRESH_TOKEN_KEY) !== null;
  }

  /**
   * Get token expiration timestamp
   * @returns Expiration timestamp in milliseconds
   */
  getTokenExpiration(): number | null {
    return this.tokenExpiration;
  }

  /**
   * Clear all tokens (logout)
   */
  async clearTokens(): Promise<void> {
    // Clear in-memory tokens
    this.accessToken = null;
    this.tokenExpiration = null;
    this.idToken = null;

    // Clear storage
    sessionStorage.removeItem(this.REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(this.TOKEN_META_KEY);
  }

  /**
   * Store refresh token encrypted in sessionStorage
   * @param refreshToken Refresh token
   */
  private async storeRefreshToken(refreshToken: string): Promise<void> {
    try {
      if (!this.encryptionKey) {
        await this.initializeEncryptionKey();
      }

      const encrypted = await this.cryptoService.encrypt(refreshToken, this.encryptionKey!);
      sessionStorage.setItem(this.REFRESH_TOKEN_KEY, encrypted);
    } catch (error) {
      console.error('Failed to store refresh token:', error);
      // Don't throw - fail gracefully
      // User will need to re-authenticate on page refresh
    }
  }

  /**
   * Store non-sensitive token metadata
   * @param metadata Token metadata
   */
  private storeTokenMetadata(metadata: {
    expiresAt: number;
    tokenType: string;
    scope?: string;
  }): void {
    try {
      sessionStorage.setItem(this.TOKEN_META_KEY, JSON.stringify(metadata));
    } catch (error) {
      console.error('Failed to store token metadata:', error);
    }
  }

  /**
   * Get stored token metadata
   * @returns Token metadata or null
   */
  getTokenMetadata(): { expiresAt: number; tokenType: string; scope?: string } | null {
    try {
      const metadata = sessionStorage.getItem(this.TOKEN_META_KEY);
      return metadata ? JSON.parse(metadata) : null;
    } catch {
      return null;
    }
  }

  /**
   * Update access token (after refresh)
   * @param accessToken New access token
   * @param expiresAt New expiration timestamp
   */
  updateAccessToken(accessToken: string, expiresAt: number): void {
    this.accessToken = accessToken;
    this.tokenExpiration = expiresAt;
    
    // Update metadata
    const metadata = this.getTokenMetadata();
    if (metadata) {
      this.storeTokenMetadata({
        ...metadata,
        expiresAt
      });
    }
  }

  /**
   * Check if there's any stored authentication data
   * Used during app initialization to attempt session recovery
   * @returns True if auth data exists
   */
  hasStoredAuthData(): boolean {
    return this.hasRefreshToken() || this.getTokenMetadata() !== null;
  }
}
