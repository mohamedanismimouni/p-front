import { APP_INITIALIZER, Provider } from '@angular/core';
import { AuthService } from '../auth';

/**
 * Auth Initializer Factory
 * 
 * Ensures authentication state is restored before the app becomes interactive
 * - Prevents flickering/unauthorized access during bootstrap
 * - Attempts to restore session from stored tokens
 * - Blocks app initialization until auth state is determined
 * 
 * This runs BEFORE any routes are activated or components are rendered
 */
export function initializeAuth(authService: AuthService): () => Promise<void> {
  return () => {
    console.log('[Auth Initializer] Restoring authentication state...');
    
    return authService.initialize()
      .then(() => {
        console.log('[Auth Initializer] Authentication state restored');
      })
      .catch(error => {
        console.error('[Auth Initializer] Failed to restore authentication state:', error);
        // Don't throw - allow app to start even if auth restoration fails
        // User will be treated as unauthenticated
      });
  };
}

/**
 * Auth Initializer Provider
 * 
 * Use this in your app.config.ts or main.ts:
 * 
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideAuthInitializer(),
 *     // ... other providers
 *   ]
 * };
 */
export function provideAuthInitializer(): Provider {
  return {
    provide: APP_INITIALIZER,
    useFactory: initializeAuth,
    deps: [AuthService],
    multi: true
  };
}