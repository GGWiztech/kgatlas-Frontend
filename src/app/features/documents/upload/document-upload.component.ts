import {
  Component, inject, signal, ChangeDetectionStrategy, HostListener, ElementRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule, Upload, FileText, CheckCircle2, AlertCircle, X,
  Loader2, FileArchive, AlertTriangle,
} from 'lucide-angular';
import { DocumentsApiService } from '../../../core/api/documents-api.service';
import { NotificationService } from '../../../core/signals/notification.service';
import { KgFileSizePipe } from '../../../shared/pipes/date.pipes';
import type { DocumentType } from '../../../core/models/models';

interface QueuedFile {
  file: File;
  id: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

const ALLOWED_TYPES: DocumentType[] = [
  'Passport', 'WorkVisa', 'EmploymentContract', 'OfferLetter',
  'PersonalPhoto', 'PermitApplication', 'PermitApprovalLetter',
  'GovernmentReceipt', 'ImmigrationForm', 'EntryVisa',
  'FlightTicket', 'HotelBooking', 'SupportingDocument', 'InternalMemo',
];

@Component({
  selector: 'kg-document-upload',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, KgFileSizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Documents</h1>
        <p class="kg-page-subtitle">Upload and manage documents linked to workers, permits, and employment cases.</p>
      </div>
    </div>

    <!-- Medical cert warning -->
    <div class="kg-warning-banner">
      <lucide-icon [img]="AlertTriangleIcon" size="18" class="kg-warning-banner__icon" />
      <div>
        <p class="kg-warning-banner__title">Medical certificates cannot be uploaded</p>
        <p class="kg-warning-banner__body">
          Use the Medical Tracking module to record examination metadata only.
          Actual certificates must never be stored in this system.
        </p>
      </div>
    </div>

    <!-- Config row -->
    <div class="kg-config-row kg-card kg-card__body">
      <div class="kg-config-field">
        <label class="kg-label">Document type <span class="kg-label__required">*</span></label>
        <select class="kg-select" [(ngModel)]="docType">
          @for (t of allowedTypes; track t) {
            <option [value]="t">{{ t }}</option>
          }
        </select>
      </div>
      <div class="kg-config-field">
        <label class="kg-label">Entity type <span class="kg-label__required">*</span></label>
        <select class="kg-select" [(ngModel)]="entityType">
          @for (e of entityTypes; track e) {
            <option [value]="e">{{ e }}</option>
          }
        </select>
      </div>
      <div class="kg-config-field">
        <label class="kg-label">Entity ID <span class="kg-label__required">*</span></label>
        <input class="kg-input kg-input--mono" [(ngModel)]="entityId" placeholder="UUID of the linked record" />
      </div>
    </div>

    <!-- Drop zone -->
    <div
      class="kg-dropzone"
      [class.kg-dropzone--active]="isDragging()"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave()"
      (drop)="onDrop($event)"
      (click)="fileInput.click()"
    >
      <input #fileInput type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
        style="display:none" (change)="onFileSelect($event)" />
      <lucide-icon [img]="UploadIcon" size="40"
        [class.kg-dropzone__icon--active]="isDragging()"
        class="kg-dropzone__icon" />
      @if (isDragging()) {
        <p class="kg-dropzone__text kg-dropzone__text--active">Drop files here…</p>
      } @else {
        <div>
          <p class="kg-dropzone__text">
            Drag &amp; drop files here, or <span class="kg-dropzone__browse">browse</span>
          </p>
          <p class="kg-dropzone__hint">PDF, Word, JPG, PNG, WebP · Max 50 MB per file</p>
        </div>
      }
    </div>

    <!-- File queue -->
    @if (queue().length > 0) {
      <div class="kg-card kg-file-queue">
        <div class="kg-file-queue__header">
          <p class="kg-file-queue__count">{{ queue().length }} file{{ queue().length !== 1 ? 's' : '' }} queued</p>
          @if (pendingCount() > 0) {
            <button class="kg-btn kg-btn--primary kg-btn--sm" [disabled]="docsApi.uploading()" (click)="uploadAll()">
              @if (docsApi.uploading()) {
                <lucide-icon [img]="Loader2Icon" size="14" class="kg-spin" />
              } @else {
                <lucide-icon [img]="UploadIcon" size="14" />
              }
              Upload {{ pendingCount() }} file{{ pendingCount() !== 1 ? 's' : '' }}
            </button>
          }
        </div>
        <div class="kg-file-list">
          @for (item of queue(); track item.id) {
            <div class="kg-file-item" [class.kg-file-item--done]="item.status === 'done'" [class.kg-file-item--error]="item.status === 'error'">
              <lucide-icon [img]="FileTextIcon" size="20" class="kg-file-item__icon" />
              <div class="kg-file-item__info">
                <p class="kg-file-item__name">{{ item.file.name }}</p>
                <p class="kg-file-item__size">
                  {{ item.file.size | kgFileSize }}
                  @if (item.error) { <span class="kg-file-item__error"> · {{ item.error }}</span> }
                </p>
              </div>
              <div class="kg-file-item__status">
                @if (item.status === 'uploading') { <lucide-icon [img]="Loader2Icon" size="16" class="kg-spin kg-spin--blue" /> }
                @if (item.status === 'done')      { <lucide-icon [img]="CheckCircle2Icon" size="16" class="kg-icon-green" /> }
                @if (item.status === 'error')     { <lucide-icon [img]="AlertCircleIcon" size="16" class="kg-icon-red" /> }
                @if (item.status !== 'uploading') {
                  <button class="kg-remove-btn" (click)="remove(item.id)">
                    <lucide-icon [img]="XIcon" size="14" />
                  </button>
                }
              </div>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .kg-warning-banner {
      display: flex; align-items: flex-start; gap: 12px; border-radius: 10px;
      border: 1px solid #FDE68A; background: #FFFBEB; padding: 14px 16px; margin-bottom: 20px;
    }
    .kg-warning-banner__icon { color: #D97706; flex-shrink: 0; margin-top: 1px; }
    .kg-warning-banner__title { font-size: 13px; font-weight: 600; color: #92400E; margin: 0 0 4px; }
    .kg-warning-banner__body { font-size: 12px; color: #92400E; margin: 0; line-height: 1.6; }

    .kg-config-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 16px; }
    .kg-config-field { display: flex; flex-direction: column; gap: 6px; }
    .kg-input--mono { font-family: monospace; font-size: 12px; }

    .kg-dropzone {
      border: 2px dashed var(--kg-border); border-radius: 12px; padding: 40px 24px;
      text-align: center; cursor: pointer; transition: border-color 0.15s, background-color 0.15s;
      display: flex; flex-direction: column; align-items: center; gap: 12px; margin-bottom: 16px;
    }
    .kg-dropzone:hover { border-color: var(--kg-brand-400); background: var(--kg-bg-secondary); }
    .kg-dropzone--active { border-color: var(--kg-brand-500); background: var(--kg-brand-50); }
    .kg-dropzone__icon { color: var(--kg-text-secondary); transition: color 0.15s; }
    .kg-dropzone__icon--active { color: var(--kg-brand-500); }
    .kg-dropzone__text { font-size: 14px; font-weight: 500; color: var(--kg-text-primary); margin: 0; }
    .kg-dropzone__text--active { color: var(--kg-brand-600); }
    .kg-dropzone__browse { color: var(--kg-brand-500); }
    .kg-dropzone__hint { font-size: 12px; color: var(--kg-text-secondary); margin: 4px 0 0; }

    .kg-file-queue { overflow: hidden; }
    .kg-file-queue__header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 16px; border-bottom: 1px solid var(--kg-border); background: var(--kg-bg-secondary);
    }
    .kg-file-queue__count { font-size: 13px; font-weight: 600; color: var(--kg-text-primary); margin: 0; }
    .kg-btn--sm { padding: 6px 12px; font-size: 12px; }
    .kg-file-list { display: flex; flex-direction: column; }
    .kg-file-item {
      display: flex; align-items: center; gap: 12px; padding: 12px 16px;
      border-bottom: 1px solid var(--kg-border); transition: background-color 0.15s;
    }
    .kg-file-item:last-child { border-bottom: none; }
    .kg-file-item--done { background: rgba(16,185,129,0.04); }
    .kg-file-item--error { background: rgba(239,68,68,0.04); }
    .kg-file-item__icon { color: var(--kg-text-secondary); flex-shrink: 0; }
    .kg-file-item__info { flex: 1; min-width: 0; }
    .kg-file-item__name { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .kg-file-item__size { font-size: 12px; color: var(--kg-text-secondary); margin: 2px 0 0; }
    .kg-file-item__error { color: #DC2626; }
    .kg-file-item__status { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .kg-icon-green { color: #10B981; }
    .kg-icon-red   { color: #DC2626; }
    .kg-remove-btn {
      display: flex; align-items: center; justify-content: center;
      width: 24px; height: 24px; border-radius: 4px; border: none; background: transparent;
      color: var(--kg-text-secondary); cursor: pointer;
    }
    .kg-remove-btn:hover { background: var(--kg-bg-muted); }
    .kg-spin { animation: kg-spin 1s linear infinite; }
    .kg-spin--blue { color: var(--kg-brand-500); }
    @keyframes kg-spin { to { transform: rotate(360deg); } }
  `],
})
export class DocumentUploadComponent {
  readonly docsApi      = inject(DocumentsApiService);
  private readonly notification = inject(NotificationService);

  readonly isDragging = signal(false);
  private readonly _queue = signal<QueuedFile[]>([]);
  readonly queue       = this._queue.asReadonly();
  readonly pendingCount = () => this._queue().filter((f) => f.status === 'pending').length;

  docType    = 'SupportingDocument' as DocumentType;
  entityType = 'Worker';
  entityId   = '';

  readonly allowedTypes = ALLOWED_TYPES;
  readonly entityTypes  = ['Worker', 'WorkPermit', 'EmploymentCase', 'TravelBooking'];

  readonly UploadIcon       = Upload;
  readonly FileTextIcon     = FileText;
  readonly CheckCircle2Icon = CheckCircle2;
  readonly AlertCircleIcon  = AlertCircle;
  readonly XIcon            = X;
  readonly Loader2Icon      = Loader2;
  readonly FileArchiveIcon  = FileArchive;
  readonly AlertTriangleIcon = AlertTriangle;

  onDragOver(e: DragEvent): void {
    e.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(): void {
    this.isDragging.set(false);
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.isDragging.set(false);
    const files = Array.from(e.dataTransfer?.files ?? []);
    this.addFiles(files);
  }

  onFileSelect(e: Event): void {
    const input = e.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    this.addFiles(files);
    input.value = '';
  }

  remove(id: string): void {
    this._queue.update((q) => q.filter((f) => f.id !== id));
  }

  uploadAll(): void {
    if (!this.entityId.trim()) {
      this.notification.error('Please enter an Entity ID before uploading.');
      return;
    }

    const pending = this._queue().filter((f) => f.status === 'pending');
    for (const item of pending) {
      this.uploadOne(item);
    }
  }

  private addFiles(files: File[]): void {
    const newItems: QueuedFile[] = files.map((file) => ({
      file,
      id: `${file.name}-${Date.now()}`,
      status: 'pending',
    }));
    this._queue.update((q) => [...q, ...newItems]);
  }

  private uploadOne(item: QueuedFile): void {
    this.setStatus(item.id, 'uploading');
    this.docsApi.upload(item.file, this.docType, this.entityType, this.entityId).subscribe({
      next: () => {
        this.setStatus(item.id, 'done');
        this.notification.success(`${item.file.name} uploaded.`);
      },
      error: (e) => {
        this.setStatus(item.id, 'error', e.detail ?? 'Upload failed');
      },
    });
  }

  private setStatus(id: string, status: QueuedFile['status'], error?: string): void {
    this._queue.update((q) =>
      q.map((f) => f.id === id ? { ...f, status, error } : f)
    );
  }
}
