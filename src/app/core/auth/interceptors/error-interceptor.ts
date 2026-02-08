import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An error occurred';

      if (error.error instanceof ErrorEvent) {
        // Client-side or network error
        errorMessage = `Network error: ${error.error.message}`;
        console.error('Client-side error:', error.error.message);
      } else {
        // Backend error
        errorMessage = getServerErrorMessage(error);
        console.error(`Server error ${error.status}:`, errorMessage);

        // Handle specific error codes
        switch (error.status) {
          case 403:
            // Forbidden - user doesn't have permission
            console.warn('Access forbidden');
            // Optionally redirect to access denied page
            // router.navigate(['/access-denied']);
            break;
          
          case 404:
            // Not found
            console.warn('Resource not found');
            break;
          
          case 500:
          case 502:
          case 503:
          case 504:
            // Server errors
            console.error('Server error occurred');
            // Optionally show global error notification
            break;
        }
      }

      // Return error with standardized message
      return throwError(() => ({
        message: errorMessage,
        status: error.status,
        statusText: error.statusText,
        error: error.error,
        timestamp: new Date()
      }));
    })
  );
};

/**
 * Extract error message from server response
 */
function getServerErrorMessage(error: HttpErrorResponse): string {
  // Try to extract error message from various common formats
  if (error.error) {
    // Format: { error: "message" }
    if (typeof error.error === 'string') {
      return error.error;
    }
    
    // Format: { message: "message" }
    if (error.error.message) {
      return error.error.message;
    }
    
    // Format: { error_description: "message" } (OAuth)
    if (error.error.error_description) {
      return error.error.error_description;
    }

    // Format: { errors: [{ message: "message" }] }
    if (Array.isArray(error.error.errors) && error.error.errors.length > 0) {
      return error.error.errors[0].message || 'Validation error';
    }
  }

  // Fallback to status text
  return error.statusText || `HTTP ${error.status} error`;
}