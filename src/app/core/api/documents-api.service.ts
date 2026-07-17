import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, finalize } from 'rxjs';
import { ApiService } from './api.service';
import type { DocumentDto, DocumentAccessResult, DocumentType } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DocumentsApiService {
  private readonly api = inject(ApiService);

  private readonly _documents = signal<DocumentDto[]>([]);
  private readonly _loading   = signal(false);
  private readonly _uploading = signal(false);

  readonly documents = this._documents.asReadonly();
  readonly loading   = this._loading.asReadonly();
  readonly uploading = this._uploading.asReadonly();

  listByEntity(entityType: string, entityId: string): Observable<DocumentDto[]> {
    this._loading.set(true);
    return this.api
      .get<DocumentDto[]>('/api/v1/documents', { entityType, entityId })
      .pipe(
        tap((d) => this._documents.set(d)),
        finalize(() => this._loading.set(false))
      );
  }

  getDownloadUrl(documentId: string): Observable<DocumentAccessResult> {
    return this.api.get<DocumentAccessResult>(`/api/v1/documents/${documentId}/download`);
  }

  upload(file: File, documentType: DocumentType, entityType: string, entityId: string, description?: string): Observable<{ documentId: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType);
    formData.append('entityType', entityType);
    formData.append('entityId', entityId);
    if (description) formData.append('description', description);

    this._uploading.set(true);
    return this.api
      .upload<{ documentId: string }>('/api/v1/documents', formData)
      .pipe(finalize(() => this._uploading.set(false)));
  }

  softDelete(documentId: string): Observable<void> {
    return this.api.delete<void>(`/api/v1/documents/${documentId}`);
  }

  restore(documentId: string): Observable<void> {
    return this.api.post<void>(`/api/v1/documents/${documentId}/restore`);
  }

  permanentDelete(documentId: string): Observable<void> {
    return this.api.delete<void>(`/api/v1/documents/${documentId}/permanent`);
  }
}
