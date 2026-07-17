import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '@env/environment';
import type { ApiError } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Observable<T> {
    return this.http
      .get<T>(`${this.base}${path}`, { params: this.buildParams(params) })
      .pipe(catchError(this.handleError));
  }

  post<T>(path: string, body?: unknown): Observable<T> {
    return this.http
      .post<T>(`${this.base}${path}`, body ?? null)
      .pipe(catchError(this.handleError));
  }

  put<T>(path: string, body?: unknown): Observable<T> {
    return this.http
      .put<T>(`${this.base}${path}`, body ?? null)
      .pipe(catchError(this.handleError));
  }

  patch<T>(path: string, body?: unknown): Observable<T> {
    return this.http
      .patch<T>(`${this.base}${path}`, body ?? null)
      .pipe(catchError(this.handleError));
  }

  delete<T>(path: string): Observable<T> {
    return this.http
      .delete<T>(`${this.base}${path}`)
      .pipe(catchError(this.handleError));
  }

  upload<T>(path: string, formData: FormData): Observable<T> {
    return this.http
      .post<T>(`${this.base}${path}`, formData)
      .pipe(catchError(this.handleError));
  }

  private buildParams(params?: Record<string, string | number | boolean | undefined>): HttpParams {
    let httpParams = new HttpParams();
    if (!params) return httpParams;
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        httpParams = httpParams.set(k, String(v));
      }
    });
    return httpParams;
  }

  private handleError(err: HttpErrorResponse): Observable<never> {
    const apiError: ApiError = {
      type:   err.error?.type   ?? 'https://kgatlas.io/errors/unknown',
      title:  err.error?.title  ?? 'An error occurred',
      status: err.status,
      detail: err.error?.detail ?? err.message,
      code:   err.error?.code,
      errors: err.error?.errors,
    };
    return throwError(() => apiError);
  }
}
