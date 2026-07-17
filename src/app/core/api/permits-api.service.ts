import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, tap, finalize } from 'rxjs';
import { ApiService } from './api.service';
import type {
  PagedList, PermitSummary, PermitDetail, RenewalEligibility,
  ListPermitsParams, PermitType,
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class PermitsApiService {
  private readonly api = inject(ApiService);

  // ─── State signals ─────────────────────────────────────────────────────────
  private readonly _permits  = signal<PagedList<PermitSummary> | null>(null);
  private readonly _selected = signal<PermitDetail | null>(null);
  private readonly _expiring = signal<PermitSummary[]>([]);
  private readonly _eligibility = signal<RenewalEligibility | null>(null);
  private readonly _loading  = signal(false);
  private readonly _saving   = signal(false);

  readonly permits     = this._permits.asReadonly();
  readonly selected    = this._selected.asReadonly();
  readonly expiring    = this._expiring.asReadonly();
  readonly eligibility = this._eligibility.asReadonly();
  readonly loading     = this._loading.asReadonly();
  readonly saving      = this._saving.asReadonly();

  readonly totalCount      = computed(() => this._permits()?.totalCount ?? 0);
  readonly expiringCount   = computed(() => this._expiring().length);

  // ─── Queries ───────────────────────────────────────────────────────────────

  loadList(params?: ListPermitsParams): Observable<PagedList<PermitSummary>> {
    this._loading.set(true);
    return this.api
      .get<PagedList<PermitSummary>>('/api/v1/permits', params as Record<string, string | number | boolean | undefined>)
      .pipe(
        tap((data) => this._permits.set(data)),
        finalize(() => this._loading.set(false))
      );
  }

  loadById(permitId: string): Observable<PermitDetail> {
    this._loading.set(true);
    return this.api
      .get<PermitDetail>(`/api/v1/permits/${permitId}`)
      .pipe(
        tap((p) => this._selected.set(p)),
        finalize(() => this._loading.set(false))
      );
  }

  loadExpiring(withinDays = 60): Observable<PermitSummary[]> {
    return this.api
      .get<PermitSummary[]>('/api/v1/permits/expiring', { withinDays })
      .pipe(tap((data) => this._expiring.set(data)));
  }

  loadRenewalEligibility(permitId: string): Observable<RenewalEligibility> {
    return this.api
      .get<RenewalEligibility>(`/api/v1/permits/${permitId}/renewal-eligibility`)
      .pipe(tap((e) => this._eligibility.set(e)));
  }

  // ─── Mutations ─────────────────────────────────────────────────────────────

  create(data: { workerId: string; employmentCaseId: string; permitType?: PermitType }): Observable<{ permitId: string }> {
    this._saving.set(true);
    return this.api
      .post<{ permitId: string }>('/api/v1/permits', data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  submit(permitId: string, data: {
    govReferenceNumber: string; department: string;
    submissionDate: string; receiptNumber?: string;
  }): Observable<void> {
    this._saving.set(true);
    return this.api
      .post<void>(`/api/v1/permits/${permitId}/submit`, data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  beginReview(permitId: string): Observable<void> {
    return this.api.post<void>(`/api/v1/permits/${permitId}/begin-review`);
  }

  approve(permitId: string, data: {
    permitNumber: string; validFrom: string; validUntil: string;
  }): Observable<void> {
    this._saving.set(true);
    return this.api
      .post<void>(`/api/v1/permits/${permitId}/approve`, data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  activate(permitId: string): Observable<void> {
    return this.api.post<void>(`/api/v1/permits/${permitId}/activate`);
  }

  reject(permitId: string, reason: string): Observable<void> {
    return this.api.post<void>(`/api/v1/permits/${permitId}/reject`, { reason });
  }

  revoke(permitId: string, reason: string): Observable<void> {
    return this.api.post<void>(`/api/v1/permits/${permitId}/revoke`, { reason });
  }

  clearSelected(): void {
    this._selected.set(null);
    this._eligibility.set(null);
  }
}
