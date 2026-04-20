import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../../shared/services/notification.service';

export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred';

      if (error.status === 0) {
        message = 'Unable to connect to server. Please check your connection.';
      } else if (error.status === 409) {
        message = error.error?.message || 'Cannot complete this action. The record is referenced by other data.';
      } else if (error.status === 400) {
        message = error.error?.message || 'Invalid request. Please check your input.';
      } else if (error.status === 404) {
        message = error.error?.message || 'The requested resource was not found.';
      } else if (error.status >= 500) {
        message = 'Server error. Please try again later.';
      }

      notificationService.error(message);
      return throwError(() => error);
    })
  );
};
