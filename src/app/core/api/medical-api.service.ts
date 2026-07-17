import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, finalize } from 'rxjs';
import { ApiService } from './api.service';
import type { MedicalRecordDto, MedicalResult, ExaminationType } from '../models/models';

export interface RecordExaminationRequest {
  workerId: string;
  examinationType: ExaminationType;
  examinationDate: string;
  clinicName?: string;
  clinicCode?: string;
  doctorName?: string;
  permitId?: string;
  notes?: string;
}

@Injectable({ providedIn: 'root' })
export class MedicalApiService {
  private readonly api = inject(ApiService);

  private readonly _records = signal<MedicalRecordDto[]>([]);
  private readonly _loading = signal(false);
  private readonly _saving  = signal(false);

  readonly records = this._records.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving  = this._saving.asReadonly();

  loadByWorker(workerId: string): Observable<MedicalRecordDto[]> {
    this._loading.set(true);
    return this.api
      .get<MedicalRecordDto[]>(`/api/v1/workers/${workerId}/medical-records`)
      .pipe(
        tap((r) => this._records.set(r)),
        finalize(() => this._loading.set(false))
      );
  }

  record(data: RecordExaminationRequest): Observable<{ recordId: string }> {
    this._saving.set(true);
    return this.api
      .post<{ recordId: string }>('/api/v1/medical-records', data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  updateResult(recordId: string, data: {
    result: MedicalResult; validUntil?: string; notes?: string;
  }): Observable<void> {
    this._saving.set(true);
    return this.api
      .patch<void>(`/api/v1/medical-records/${recordId}/result`, data)
      .pipe(finalize(() => this._saving.set(false)));
  }

  recordReceived(recordId: string, date: string): Observable<void> {
    return this.api.patch<void>(`/api/v1/medical-records/${recordId}/received`, { date });
  }

  recordSubmitted(recordId: string, date: string): Observable<void> {
    return this.api.patch<void>(`/api/v1/medical-records/${recordId}/submitted`, { date });
  }
}
