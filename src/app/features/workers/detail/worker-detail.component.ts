import { Component, inject, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  LucideAngularModule, ArrowLeft, Edit2, CheckCircle, Ban, AlertTriangle,
  UserX, Plus, FileText, FileArchive, Stethoscope, ExternalLink, Clock,
} from 'lucide-angular';
import { WorkersApiService } from '../../../core/api/workers-api.service';
import { PermitsApiService } from '../../../core/api/permits-api.service';
import { DocumentsApiService } from '../../../core/api/documents-api.service';
import { MedicalApiService } from '../../../core/api/medical-api.service';
import { NotificationService } from '../../../core/signals/notification.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { KgDatePipe, KgFileSizePipe } from '../../../shared/pipes/date.pipes';
import type { WorkerStatus } from '../../../core/models/models';

type ActionType = 'activate' | 'suspend' | 'terminate' | null;

@Component({
  selector: 'kg-worker-detail',
  standalone: true,
  imports: [
    RouterLink, LucideAngularModule, StatusBadgeComponent, ConfirmDialogComponent,
    KgDatePipe, KgFileSizePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (worker(); as w) {
      <!-- Breadcrumb -->
      <div class="kg-breadcrumb">
        <a routerLink="/workers" class="kg-breadcrumb__link">
          <lucide-icon [img]="ArrowLeftIcon" size="16" />
          Workers
        </a>
        <span class="kg-breadcrumb__sep">/</span>
        <span class="kg-breadcrumb__current">{{ w.fullName }}</span>
      </div>

      <!-- Header -->
      <div class="kg-page-header">
        <div class="kg-header-info">
          <div class="kg-avatar">{{ w.fullName.charAt(0).toUpperCase() }}</div>
          <div>
            <h1 class="kg-page-title">{{ w.fullName }}</h1>
            <div class="kg-header-meta">
              <span class="kg-badge-ref">{{ w.workerReference }}</span>
              <kg-status-badge [status]="w.status" />
            </div>
          </div>
        </div>

        <!-- Status actions -->
        <div class="kg-actions">
          @if (w.status === 'Pending') {
            <button class="kg-btn kg-btn--success" (click)="openDialog('activate')">
              <lucide-icon [img]="CheckCircleIcon" size="16" />Activate
            </button>
          }
          @if (w.status === 'Active') {
            <button class="kg-btn kg-btn--warning" (click)="openDialog('suspend')">
              <lucide-icon [img]="BanIcon" size="16" />Suspend
            </button>
            <button class="kg-btn kg-btn--danger" (click)="openDialog('terminate')">
              <lucide-icon [img]="UserXIcon" size="16" />Terminate
            </button>
          }
          @if (w.status === 'OnLeave' || w.status === 'Suspended') {
            <button class="kg-btn kg-btn--success" (click)="openDialog('activate')">
              <lucide-icon [img]="CheckCircleIcon" size="16" />Reinstate
            </button>
          }
        </div>
      </div>

      <!-- Grid -->
      <div class="kg-detail-grid">
        <!-- Left column -->
        <div class="kg-col">
          <!-- Profile card -->
          <div class="kg-card">
            <div class="kg-card__body">
              <div class="kg-section-head">
                <h3 class="kg-section-title">Profile</h3>
                <a [routerLink]="['/workers', w.id, 'edit']" class="kg-edit-link">
                  <lucide-icon [img]="Edit2Icon" size="14" />Edit
                </a>
              </div>
              <dl class="kg-dl">
                <div class="kg-dl__row">
                  <dt>Full name</dt><dd>{{ w.fullName }}</dd>
                </div>
                <div class="kg-dl__row">
                  <dt>Date of birth</dt><dd>{{ w.dateOfBirth | kgDate }} (age {{ w.age }})</dd>
                </div>
                <div class="kg-dl__row">
                  <dt>Nationality</dt><dd>{{ w.nationality }}</dd>
                </div>
                <div class="kg-dl__row">
                  <dt>Place of birth</dt><dd>{{ w.placeOfBirth ?? '—' }}</dd>
                </div>
                <div class="kg-dl__row">
                  <dt>Phone</dt><dd>{{ w.contact.phoneNumber ?? '—' }}</dd>
                </div>
                <div class="kg-dl__row">
                  <dt>Email</dt><dd>{{ w.contact.email ?? '—' }}</dd>
                </div>
              </dl>
            </div>
          </div>

          <!-- Passport card -->
          <div class="kg-card" [class.kg-card--warning]="passportWarning()" [class.kg-card--danger]="w.passport.isExpired">
            <div class="kg-card__body">
              <div class="kg-section-head">
                <h3 class="kg-section-title">Passport</h3>
                @if (w.passport.isExpired) {
                  <span class="kg-pill kg-pill--danger">
                    <lucide-icon [img]="AlertTriangleIcon" size="12" />Expired
                  </span>
                } @else if (passportWarning()) {
                  <span class="kg-pill kg-pill--warning">
                    <lucide-icon [img]="AlertTriangleIcon" size="12" />{{ w.passport.daysUntilExpiry }}d left
                  </span>
                }
              </div>
              <dl class="kg-dl">
                <div class="kg-dl__row">
                  <dt>Passport no.</dt><dd>{{ w.passport.passportNumber }}</dd>
                </div>
                <div class="kg-dl__row">
                  <dt>Issuing country</dt><dd>{{ w.passport.issuingCountry }}</dd>
                </div>
                <div class="kg-dl__row">
                  <dt>Issue date</dt><dd>{{ w.passport.issueDate | kgDate }}</dd>
                </div>
                <div class="kg-dl__row">
                  <dt>Expiry date</dt>
                  <dd [class.kg-text-danger]="w.passport.isExpired">{{ w.passport.expiryDate | kgDate }}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        <!-- Right column -->
        <div class="kg-col kg-col--main">
          <!-- Permits -->
          <div class="kg-card">
            <div class="kg-card__header">
              <span class="kg-card__title">
                <lucide-icon [img]="FileTextIcon" size="16" />Work Permits
              </span>
              <a [routerLink]="['/permits', 'new']" [queryParams]="{ workerId: w.id }" class="kg-link-action">
                <lucide-icon [img]="PlusIcon" size="14" />New permit
              </a>
            </div>
            @if (permits().length === 0) {
              <div class="kg-empty-state"><p>No permit applications yet.</p></div>
            } @else {
              <div class="kg-list">
                @for (permit of permits(); track permit.id) {
                  <div class="kg-list-item">
                    <div class="kg-list-item__main">
                      <div class="kg-list-item__top">
                        <span class="kg-mono kg-text-muted-sm">{{ permit.permitReference }}</span>
                        @if (permit.isEligibleForRenewal) {
                          <span class="kg-pill kg-pill--warning kg-pill--sm">
                            <lucide-icon [img]="AlertTriangleIcon" size="10" />Renewal due
                          </span>
                        }
                      </div>
                      <div class="kg-list-item__sub">
                        @if (permit.permitNumber) {
                          <span class="kg-text-strong">{{ permit.permitNumber }}</span>
                        }
                        @if (permit.validUntil) {
                          <span>Expires {{ permit.validUntil | kgDate }}</span>
                        }
                      </div>
                    </div>
                    <div class="kg-list-item__end">
                      <kg-status-badge [status]="permit.status" />
                      <a [routerLink]="['/permits', permit.id]" class="kg-icon-link">
                        <lucide-icon [img]="ExternalLinkIcon" size="14" />
                      </a>
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Documents -->
          <div class="kg-card">
            <div class="kg-card__header">
              <span class="kg-card__title">
                <lucide-icon [img]="FileArchiveIcon" size="16" />Documents
              </span>
              <a routerLink="/documents" [queryParams]="{ entityType: 'Worker', entityId: w.id }" class="kg-link-action">
                <lucide-icon [img]="PlusIcon" size="14" />Upload
              </a>
            </div>
            @if (docsApi.loading()) {
              <div class="kg-card__body kg-skeleton-list">
                @for (i of [1,2]; track i) { <div class="kg-skeleton-row"></div> }
              </div>
            } @else if (docsApi.documents().length === 0) {
              <div class="kg-empty-state"><p>No documents uploaded.</p></div>
            } @else {
              <div class="kg-list">
                @for (doc of docsApi.documents(); track doc.id) {
                  <div class="kg-list-item">
                    <div class="kg-list-item__main">
                      <p class="kg-text-strong kg-truncate">{{ doc.fileName }}</p>
                      <p class="kg-text-muted-sm">{{ doc.documentType }} · {{ doc.sizeBytes | kgFileSize }} · {{ doc.createdAt | kgDate }}</p>
                    </div>
                    <span class="kg-icon-link"><lucide-icon [img]="ExternalLinkIcon" size="14" /></span>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Medical -->
          <div class="kg-card">
            <div class="kg-card__header">
              <span class="kg-card__title">
                <lucide-icon [img]="StethoscopeIcon" size="16" />Medical Examinations
                <span class="kg-card__title-sub">· Metadata only — no files stored</span>
              </span>
              <a routerLink="/medical/record" [queryParams]="{ workerId: w.id }" class="kg-link-action">
                <lucide-icon [img]="PlusIcon" size="14" />Record exam
              </a>
            </div>
            @if (medicalApi.loading()) {
              <div class="kg-card__body kg-skeleton-list">
                <div class="kg-skeleton-row"></div>
              </div>
            } @else if (medicalApi.records().length === 0) {
              <div class="kg-empty-state"><p>No medical examinations recorded.</p></div>
            } @else {
              <div class="kg-list">
                @for (rec of medicalApi.records(); track rec.id) {
                  <div class="kg-list-item">
                    <div class="kg-list-item__main">
                      <div class="kg-list-item__top">
                        <span class="kg-text-strong">{{ rec.examinationType }}</span>
                        <kg-status-badge [status]="rec.result" size="sm" />
                      </div>
                      <p class="kg-text-muted-sm">
                        Examined {{ rec.examinationDate | kgDate }}
                        @if (rec.clinicName) { · {{ rec.clinicName }} }
                      </p>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Confirm dialog -->
      <kg-confirm-dialog
        [open]="dialogAction() !== null"
        [title]="dialogTitle()"
        [description]="dialogDescription()"
        [requireReason]="dialogAction() !== 'activate'"
        [confirmLabel]="dialogConfirmLabel()"
        [variant]="dialogAction() === 'terminate' ? 'destructive' : dialogAction() === 'suspend' ? 'warning' : 'default'"
        [isLoading]="actionInProgress()"
        (close)="dialogAction.set(null)"
        (reasonChange)="reason.set($event)"
        (confirm)="confirmAction()"
      />
    } @else if (api.loading()) {
      <div class="kg-skeleton-page">
        <div class="kg-skeleton-row" style="width: 200px; height: 32px;"></div>
        <div class="kg-skeleton-row" style="height: 200px;"></div>
      </div>
    }
  `,
  styles: [`
    .kg-breadcrumb { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
    .kg-breadcrumb__link { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--kg-text-secondary); text-decoration: none; }
    .kg-breadcrumb__link:hover { color: var(--kg-text-primary); }
    .kg-breadcrumb__sep { color: var(--kg-border); }
    .kg-breadcrumb__current { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); }

    .kg-header-info { display: flex; align-items: center; gap: 16px; }
    .kg-avatar {
      width: 48px; height: 48px; border-radius: 12px; background: var(--kg-brand-900);
      color: white; display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 20px; flex-shrink: 0;
    }
    .kg-header-meta { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
    .kg-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }

    .kg-btn--warning { border: 1px solid #FDE68A; color: #B45309; background: var(--kg-bg); }
    .kg-btn--warning:hover { background: #FFFBEB; }

    .kg-detail-grid { display: grid; grid-template-columns: 1fr; gap: 24px; }
    @media (min-width: 1024px) { .kg-detail-grid { grid-template-columns: 1fr 2fr; } }
    .kg-col { display: flex; flex-direction: column; gap: 16px; }
    .kg-col--main { gap: 24px; }

    .kg-card--warning { border-color: #FDE68A; background: #FFFBEB; }
    .kg-dark .kg-card--warning { border-color: #92400E; background: rgba(146,64,14,0.1); }
    .kg-card--danger { border-color: #FECACA; background: #FEF2F2; }
    .kg-dark .kg-card--danger { border-color: #991B1B; background: rgba(153,27,27,0.1); }

    .kg-section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
    .kg-section-title { font-size: 14px; font-weight: 600; color: var(--kg-text-primary); margin: 0; }
    .kg-edit-link { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--kg-text-secondary); text-decoration: none; }
    .kg-edit-link:hover { color: var(--kg-text-primary); }

    .kg-dl { display: flex; flex-direction: column; gap: 10px; }
    .kg-dl__row dt { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--kg-text-secondary); margin: 0; }
    .kg-dl__row dd { font-size: 13px; color: var(--kg-text-primary); margin: 2px 0 0; }
    .kg-text-danger { color: #DC2626; font-weight: 500; }

    .kg-pill {
      display: inline-flex; align-items: center; gap: 4px; border-radius: 9999px;
      padding: 2px 8px; font-size: 11px; font-weight: 500;
    }
    .kg-pill--sm { font-size: 10px; padding: 1px 6px; }
    .kg-pill--warning { background: #FEF3C7; color: #92400E; }
    .kg-pill--danger { background: #FEE2E2; color: #991B1B; }

    .kg-card__title-sub { font-size: 11px; font-weight: 400; color: var(--kg-text-secondary); }
    .kg-link-action { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: var(--kg-brand-600); text-decoration: none; }
    .kg-link-action:hover { text-decoration: underline; }

    .kg-list { display: flex; flex-direction: column; }
    .kg-list-item { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px; border-bottom: 1px solid var(--kg-border); gap: 12px; }
    .kg-list-item:last-child { border-bottom: none; }
    .kg-list-item:hover { background: var(--kg-bg-secondary); }
    .kg-list-item__main { min-width: 0; flex: 1; }
    .kg-list-item__top { display: flex; align-items: center; gap: 8px; }
    .kg-list-item__sub { display: flex; align-items: center; gap: 12px; font-size: 12px; color: var(--kg-text-secondary); margin-top: 2px; }
    .kg-list-item__end { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
    .kg-text-strong { font-weight: 500; color: var(--kg-text-primary); }
    .kg-text-muted-sm { font-size: 12px; color: var(--kg-text-secondary); }
    .kg-truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin: 0; }
    .kg-icon-link { color: var(--kg-text-secondary); display: flex; align-items: center; }
    .kg-icon-link:hover { color: var(--kg-text-primary); }

    .kg-skeleton-list { display: flex; flex-direction: column; gap: 8px; }
    .kg-skeleton-row { height: 40px; border-radius: 8px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    .kg-skeleton-page { display: flex; flex-direction: column; gap: 16px; }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class WorkerDetailComponent implements OnInit {
  readonly api      = inject(WorkersApiService);
  readonly permitsApi = inject(PermitsApiService);
  readonly docsApi  = inject(DocumentsApiService);
  readonly medicalApi = inject(MedicalApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly notification = inject(NotificationService);

  readonly worker  = this.api.selected;
  readonly permits = computed(() => this.permitsApi.permits()?.items ?? []);

  readonly dialogAction = signal<ActionType>(null);
  readonly reason       = signal('');
  readonly actionInProgress = signal(false);

  readonly passportWarning = computed(() => {
    const w = this.worker();
    return !!w && !w.passport.isExpired && w.passport.daysUntilExpiry <= 90;
  });

  readonly ArrowLeftIcon = ArrowLeft;
  readonly Edit2Icon = Edit2;
  readonly CheckCircleIcon = CheckCircle;
  readonly BanIcon = Ban;
  readonly AlertTriangleIcon = AlertTriangle;
  readonly UserXIcon = UserX;
  readonly PlusIcon = Plus;
  readonly FileTextIcon = FileText;
  readonly FileArchiveIcon = FileArchive;
  readonly StethoscopeIcon = Stethoscope;
  readonly ExternalLinkIcon = ExternalLink;
  readonly ClockIcon = Clock;

  ngOnInit(): void {
    const workerId = this.route.snapshot.paramMap.get('workerId');
    if (!workerId) return;

    this.api.loadById(workerId).subscribe();
    this.permitsApi.loadList({ workerId, pageSize: 10 }).subscribe();
    this.docsApi.listByEntity('Worker', workerId).subscribe();
    this.medicalApi.loadByWorker(workerId).subscribe();
  }

  openDialog(action: ActionType): void {
    this.dialogAction.set(action);
    this.reason.set('');
  }

  dialogTitle(): string {
    switch (this.dialogAction()) {
      case 'activate':  return 'Activate worker';
      case 'suspend':   return 'Suspend worker';
      case 'terminate': return 'Terminate worker';
      default: return '';
    }
  }

  dialogDescription(): string {
    switch (this.dialogAction()) {
      case 'activate':  return 'The worker will be set to active status.';
      case 'suspend':   return "The worker's access and active cases will be paused.";
      case 'terminate': return "This action will permanently end the worker's employment. This cannot be undone.";
      default: return '';
    }
  }

  dialogConfirmLabel(): string {
    switch (this.dialogAction()) {
      case 'activate':  return 'Activate';
      case 'suspend':   return 'Suspend';
      case 'terminate': return 'Terminate';
      default: return 'Confirm';
    }
  }

  confirmAction(): void {
    const worker = this.worker();
    const action = this.dialogAction();
    if (!worker || !action) return;

    this.actionInProgress.set(true);

    const obs =
      action === 'activate' ? this.api.activate(worker.id) :
      action === 'suspend'  ? this.api.suspend(worker.id, this.reason()) :
      this.api.terminate(worker.id, this.reason());

    obs.subscribe({
      next: () => {
        this.actionInProgress.set(false);
        this.dialogAction.set(null);
        this.notification.success(
          action === 'activate'  ? 'Worker activated.' :
          action === 'suspend'   ? 'Worker suspended.' :
          'Worker terminated.'
        );
        this.api.loadById(worker.id).subscribe();
      },
      error: (err) => {
        this.actionInProgress.set(false);
        this.notification.error(err.detail ?? 'Action failed.');
      },
    });
  }
}
