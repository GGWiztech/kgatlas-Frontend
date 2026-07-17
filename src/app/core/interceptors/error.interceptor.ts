import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { NotificationService } from '../signals/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth         = inject(AuthService);
  const router       = inject(Router);
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      switch (err.status) {
        case 401:
          auth.login(router.url);
          break;
        case 403:
          notification.error('Access denied. You do not have permission for this action.');
          break;
        case 409:
          // Conflict — let the calling service handle it
          break;
        case 422:
          // Validation — let the calling service handle it
          break;
        case 500:
          notification.error('A server error occurred. Please try again.');
          break;
        default:
          if (err.status === 0) {
            notification.error('Network error. Please check your connection.');
          }
      }
      return throwError(() => err);
    })
  );
};
