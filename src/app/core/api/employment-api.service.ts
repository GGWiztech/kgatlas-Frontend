import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, tap, finalize } from 'rxjs';
import { ApiService } from './api.service';
import type { PagedList, EmploymentSummary, EmploymentDetail } from '../models/models';

export interface OpenEmploymentCaseRequest {
  workerId: string;
  companyName: string;
  companyRegistrationNumber: string;
  industry: string;
  registeredAddressLine1: string;
  registeredAddressCity: string;
  registeredAddressPostalCode: string;
  registeredAddressCountry: string;
  contactEmail: string;
  contactPhone: string;
  jobTitle: string;
  jobCategory: string;
  workLocation: string;
  monthlySalary: number;
  salaryCurrency: string;
  startDate: string;
}

export interface ListEmploymentParams {
  page?: number;
  pageSize?: number;
  status?: string;
  workerId?: string;
}

@Injectable({ providedIn: 'root' })
export class EmploymentApiService {
  private readonly api = inject(ApiService);

  private readonly _cases    = signal<PagedList<EmploymentSummary> | null>(null);
  private readonly _selected = signal<EmploymentDetail | null>(null);
  private readonly _loading  = signal(false);
  private readonly _saving   = signal(false);

  readonly cases    = this._cases.asReadonly();
  readonly selected = this._selected.asReadonly();
  readonly loading  = this._loading.asReadonly();
  readonly saving   = this._saving.asReadonly();

  readonly totalCount = computed(() => this._cases()?.totalCount ?? 0);

  loadList(params?: ListEmploymentParams): Observable<PagedList<EmploymentSummary>> {
    this._loading.set(true);
    return this.api
      .get<PagedList<EmploymentSummary>>('/api/v1/employment', params as Record<string, string | number | boolean | undefined>)
      .pipe(
        tap((data) => this._cases.set(data)),
        finalize(() => this._loading.set(false))
      );
  }

  loadById(caseId: string): Observable<EmploymentDetail> {
    this._loading.set(true);
    return this.api
      .get<EmploymentDetail>(`/api/v1/employment/${caseId}`)
      .pipe(
        tap((c) => this._selected.set(c)),
        finalize(() => this._loading.set(false))
      );
  }

  open(data: OpenEmploymentCaseRequest): Observable<{ caseId: string; caseReference: string }> {
    this._saving.set(true);
    return this.api
      .post<{ caseId: string; caseReference: string }>('/api/v1/employment', data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  activate(caseId: string): Observable<void> {
    return this.api.post<void>(`/api/v1/employment/${caseId}/activate`);
  }

  complete(caseId: string, endDate: string): Observable<void> {
    return this.api.post<void>(`/api/v1/employment/${caseId}/complete`, { endDate });
  }

  terminate(caseId: string, reason: string, endDate: string): Observable<void> {
    return this.api.post<void>(`/api/v1/employment/${caseId}/terminate`, { reason, endDate });
  }

  clearSelected(): void {
    this._selected.set(null);
  }
}
