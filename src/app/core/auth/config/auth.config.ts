
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from '../../../app.routes';
import { authInterceptor } from '../interceptors/auth-interceptor';
import { errorInterceptor } from '../interceptors/error-interceptor';
import { provideAuthInitializer } from '../services/auth.initilizer';

export const appConfig: ApplicationConfig = {
  providers: [
    // Router
    provideRouter(routes),
    
    // HTTP Client with Interceptors
    provideHttpClient(
      withInterceptors([
        authInterceptor,      
        errorInterceptor      
      ])
    ),
    
    provideAuthInitializer(),
    
  ]
};
