import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAuth } from 'angular-auth-oidc-client';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { environment } from '../environnement/environnement';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), 
    provideClientHydration(withEventReplay()),
    provideAuth({
      config: {
        authority: environment.oauth.issuer,
        redirectUrl: environment.oauth.redirectUri,
        postLogoutRedirectUri: environment.oauth.postLogoutRedirectUri,
        clientId: environment.oauth.clientId,
        scope: environment.oauth.scope,
        responseType: environment.oauth.responseType,
        silentRenew: environment.oauth.silentRefreshEnabled,
        useRefreshToken: true,
        usePushedAuthorisationRequests: false,
        secureRoutes: [environment.apiUrl],
        logLevel: environment.production ? 0 : 2,
      },
    })
  ]
};
