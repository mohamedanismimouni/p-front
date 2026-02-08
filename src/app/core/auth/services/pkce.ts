import { Injectable, inject } from '@angular/core';
import { CryptoService } from './crypto';
import { PkceParams } from '../models/auth.models';

/**
 * PKCE Service
 * Handles Proof Key for Code Exchange (RFC 7636)
 * Essential for securing OAuth2 Authorization Code Flow in SPAs
 */
@Injectable({
  providedIn: 'root'
})
export class PkceService {
  private readonly cryptoService = inject(CryptoService);

  /**
   * Generate PKCE parameters (code verifier and challenge)
   * @returns PKCE parameters
   */
  async generatePkceParams(): Promise<PkceParams> {
    const codeVerifier = this.cryptoService.generateCodeVerifier();
    const codeChallenge = await this.cryptoService.generateCodeChallenge(codeVerifier);

    return {
      codeVerifier,
      codeChallenge,
      codeChallengeMethod: 'S256'
    };
  }

  /**
   * Verify that a code verifier matches a code challenge
   * This is typically done by the authorization server, but can be useful for testing
   * @param codeVerifier Code verifier
   * @param codeChallenge Code challenge
   * @returns True if valid
   */
  async verifyPkceParams(codeVerifier: string, codeChallenge: string): Promise<boolean> {
    try {
      const computedChallenge = await this.cryptoService.generateCodeChallenge(codeVerifier);
      return computedChallenge === codeChallenge;
    } catch {
      return false;
    }
  }
}