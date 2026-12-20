import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';
import { ApiError } from '../models/produit.model';

/**
 * Transforme une erreur HTTP en ApiError lisible par l'interface.
 * `service` sert à indiquer quel microservice est injoignable.
 */
export function handleApiError(service: string) {
  return (err: HttpErrorResponse) => {
    const apiError: ApiError =
      err.status === 0 || err.status === 502 || err.status === 504
        ? {
            status: err.status,
            message: `Impossible de joindre ${service}. Vérifiez qu'il est démarré.`,
            timestamp: new Date().toISOString(),
            details: null,
          }
        : {
            status: err.status,
            // Réponse d'erreur par défaut de Spring Boot : { status, error, message, path, timestamp }
            message: err.error?.message || err.error?.error || err.message,
            timestamp: err.error?.timestamp ?? new Date().toISOString(),
            details: err.error?.details ?? null,
          };
    return throwError(() => apiError);
  };
}
