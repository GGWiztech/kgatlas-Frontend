import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, tap, finalize } from 'rxjs';
import { ApiService } from './api.service';
import type { PagedList } from '../models/models';

export type RenewalStatus =
  | 'PendingEligibility' | 'Initiated' | 'InProgress'
  | 'Submitted' | 'Approved' | 'Rejected';

export interface RenewalSummary {
  id: string;
  renewalReference: string;
  workerId: string;
  workerFullName: string;
  originalPermitId: string;
  originalPermitNumber: string | null;
  status: RenewalStatus;
  initiatedAt: string;
  expiryDate: string | null;
  daysUntilExpiry: number | null;
}

export interface RenewalDetail extends RenewalSummary {
  newPermitId: string | null;
  steps: RenewalStep[];
  notes: string | null;
}

export interface RenewalStep {
  name: string;
  status: 'Pending' | 'InProgress' | 'Completed' | 'Skipped';
  completedAt: string | null;
  required: boolean;
}

export interface ListRenewalsParams {
  page?: number;
  pageSize?: number;
  status?: RenewalStatus;
  workerId?: string;
}

export interface InitiateRenewalRequest {
  permitId: string;
  workerId: string;
  employmentCaseId: string;
  includeTicketBooking?: boolean;
  notes?: string;
}

@Injectable({ providedIn: 'root' })
export class RenewalsApiService {
  private readonly api = inject(ApiService);

  private readonly _renewals = signal<PagedList<RenewalSummary> | null>(null);
  private readonly _selected = signal<RenewalDetail | null>(null);
  private readonly _loading  = signal(false);
  private readonly _saving   = signal(false);

  readonly renewals = this._renewals.asReadonly();
  readonly selected = this._selected.asReadonly();
  readonly loading  = this._loading.asReadonly();
  readonly saving   = this._saving.asReadonly();

  readonly totalCount = computed(() => this._renewals()?.totalCount ?? 0);

  loadList(params?: ListRenewalsParams): Observable<PagedList<RenewalSummary>> {
    this._loading.set(true);
    return this.api
      .get<PagedList<RenewalSummary>>('/api/v1/renewals', params as Record<string, string | number | boolean | undefined>)
      .pipe(
        tap((data) => this._renewals.set(data)),
        finalize(() => this._loading.set(false))
      );
  }

  loadById(renewalId: string): Observable<RenewalDetail> {
    this._loading.set(true);
    return this.api
      .get<RenewalDetail>(`/api/v1/renewals/${renewalId}`)
      .pipe(
        tap((r) => this._selected.set(r)),
        finalize(() => this._loading.set(false))
      );
  }

  initiate(data: InitiateRenewalRequest): Observable<{ renewalId: string; renewalReference: string }> {
    this._saving.set(true);
    return this.api
      .post<{ renewalId: string; renewalReference: string }>('/api/v1/renewals', data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  clearSelected(): void {
    this._selected.set(null);
  }
}
