import { Injectable, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CryptoService {

  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  /* =====================================================
     Utils
     ===================================================== */

  private assertBrowser(): void {
    if (!this.isBrowser) {
      throw new Error('CryptoService can only be used in browser context');
    }
  }

  private base64UrlEncode(buffer: Uint8Array): string {
    const base64 = btoa(String.fromCharCode(...buffer));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }

  private base64UrlDecode(base64Url: string): Uint8Array {
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padding = '='.repeat((4 - base64.length % 4) % 4);
    const binary = atob(base64 + padding);

    return Uint8Array.from(binary, c => c.charCodeAt(0));
  }

  /* =====================================================
     PKCE
     ===================================================== */

  generateRandomString(length: number = 43): string {
    this.assertBrowser();
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return this.base64UrlEncode(array);
  }

  generateCodeVerifier(): string {
    return this.generateRandomString(43);
  }

  async generateCodeChallenge(codeVerifier: string): Promise<string> {
    this.assertBrowser();
    const data = new TextEncoder().encode(codeVerifier);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return this.base64UrlEncode(new Uint8Array(hash));
  }

  /* =====================================================
     Encryption / Decryption
     ===================================================== */

  async encrypt(data: string, key: string): Promise<string> {
    this.assertBrowser();

    const encoder = new TextEncoder();
    const keyMaterial = await this.getKeyMaterial(key);

    const cryptoKey = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: encoder.encode('angular-auth-salt'),
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );

    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      encoder.encode(data)
    );

    const combined = new Uint8Array(iv.length + encrypted.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(encrypted), iv.length);

    return this.base64UrlEncode(combined);
  }

  async decrypt(encryptedData: string, key: string): Promise<string> {
    this.assertBrowser();

    const encoder = new TextEncoder();
    const combined = this.base64UrlDecode(encryptedData);
    const iv = combined.slice(0, 12);
    const encrypted = combined.slice(12);

    const keyMaterial = await this.getKeyMaterial(key);

    const cryptoKey = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: encoder.encode('angular-auth-salt'),
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      encrypted
    );

    return new TextDecoder().decode(decrypted);
  }

  private async getKeyMaterial(key: string): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    return crypto.subtle.importKey(
      'raw',
      encoder.encode(key),
      'PBKDF2',
      false,
      ['deriveKey']
    );
  }

  /* =====================================================
     Browser Fingerprint (SAFE)
     ===================================================== */

  async generateBrowserFingerprint(): Promise<string | null> {
    if (!this.isBrowser) {
      return null;
    }

    const components = [
      navigator.userAgent,
      navigator.language,
      String(new Date().getTimezoneOffset()),
      String(screen.colorDepth),
      `${screen.width}x${screen.height}`
    ];

    const data = new TextEncoder().encode(components.join('|'));
    const hash = await crypto.subtle.digest('SHA-256', data);
    return this.base64UrlEncode(new Uint8Array(hash));
  }

  /* =====================================================
     JWT Utils
     ===================================================== */

  decodeJwt<T = any>(token: string): T | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const decoded = this.base64UrlDecode(payload);
      return JSON.parse(new TextDecoder().decode(decoded));
    } catch {
      return null;
    }
  }

  isTokenExpired(token: string, offsetSeconds = 0): boolean {
    const decoded = this.decodeJwt<{ exp?: number }>(token);
    if (!decoded?.exp) return true;
    return decoded.exp * 1000 - offsetSeconds * 1000 <= Date.now();
  }

  getTokenExpiration(token: string): number | null {
    const decoded = this.decodeJwt<{ exp?: number }>(token);
    return decoded?.exp ? decoded.exp * 1000 : null;
  }
}
 