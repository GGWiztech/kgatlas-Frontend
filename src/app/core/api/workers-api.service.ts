import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, tap, finalize } from 'rxjs';
import { ApiService } from './api.service';
import type {
  PagedList, WorkerSummary, WorkerDetail,
  CreateWorkerRequest, ListWorkersParams,
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class WorkersApiService {
  private readonly api = inject(ApiService);

  // ─── State signals ─────────────────────────────────────────────────────────
  private readonly _workers  = signal<PagedList<WorkerSummary> | null>(null);
  private readonly _selected = signal<WorkerDetail | null>(null);
  private readonly _loading  = signal(false);
  private readonly _saving   = signal(false);

  readonly workers  = this._workers.asReadonly();
  readonly selected = this._selected.asReadonly();
  readonly loading  = this._loading.asReadonly();
  readonly saving   = this._saving.asReadonly();

  readonly totalCount = computed(() => this._workers()?.totalCount ?? 0);

  // ─── Queries ───────────────────────────────────────────────────────────────

  loadList(params?: ListWorkersParams): Observable<PagedList<WorkerSummary>> {
    this._loading.set(true);
    return this.api
      .get<PagedList<WorkerSummary>>('/api/v1/workers', params as Record<string, string | number | boolean | undefined>)
      .pipe(
        tap((data) => this._workers.set(data)),
        finalize(() => this._loading.set(false))
      );
  }

  loadById(workerId: string): Observable<WorkerDetail> {
    this._loading.set(true);
    return this.api
      .get<WorkerDetail>(`/api/v1/workers/${workerId}`)
      .pipe(
        tap((w) => this._selected.set(w)),
        finalize(() => this._loading.set(false))
      );
  }

  // ─── Mutations ─────────────────────────────────────────────────────────────

  create(data: CreateWorkerRequest): Observable<{ workerId: string; workerReference: string }> {
    this._saving.set(true);
    return this.api
      .post<{ workerId: string; workerReference: string }>('/api/v1/workers', data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  updateProfile(workerId: string, data: {
    firstName: string; lastName: string;
    dateOfBirth: string; nationality: string; placeOfBirth?: string;
  }): Observable<void> {
    this._saving.set(true);
    return this.api
      .put<void>(`/api/v1/workers/${workerId}/profile`, data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  updatePassport(workerId: string, data: {
    passportNumber: string; issuingCountry: string;
    issueDate: string; expiryDate: string;
  }): Observable<void> {
    this._saving.set(true);
    return this.api
      .put<void>(`/api/v1/workers/${workerId}/passport`, data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  activate(workerId: string): Observable<void> {
    return this.api.post<void>(`/api/v1/workers/${workerId}/activate`);
  }

  suspend(workerId: string, reason: string): Observable<void> {
    return this.api.post<void>(`/api/v1/workers/${workerId}/suspend`, { reason });
  }

  terminate(workerId: string, reason: string): Observable<void> {
    return this.api.post<void>(`/api/v1/workers/${workerId}/terminate`, { reason });
  }

  clearSelected(): void {
    this._selected.set(null);
  }
}
