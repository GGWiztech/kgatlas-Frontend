import {
  Component, inject, signal, computed, OnInit, ChangeDetectionStrategy,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule, ArrowLeft, RefreshCw, Send, Eye,
  CheckCircle, XCircle, Play, Ban, ChevronRight,
  CheckCircle2, Building2, AlertTriangle, Clock,
} from 'lucide-angular';
import { PermitsApiService } from '../../../core/api/permits-api.service';
import { NotificationService } from '../../../core/signals/notification.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { KgDatePipe } from '../../../shared/pipes/date.pipes';
import type { PermitStatus } from '../../../core/models/models';
import { LowerCasePipe } from '@angular/common';

type LifecycleAction = 'submit' | 'review' | 'approve' | 'reject' | 'activate' | 'revoke' | null;

const LIFECYCLE_STEPS: { status: PermitStatus; label: string }[] = [
  { status: 'Draft',       label: 'Draft' },
  { status: 'Submitted',   label: 'Submitted' },
  { status: 'UnderReview', label: 'Under Review' },
  { status: 'Approved',    label: 'Approved' },
  { status: 'Active',      label: 'Active' },
];

@Component({
  selector: 'kg-permit-detail',
  standalone: true,
  imports: [
    RouterLink, FormsModule, LucideAngularModule,
    StatusBadgeComponent, ConfirmDialogComponent, KgDatePipe, LowerCasePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (api.selected(); as permit) {
      <!-- Breadcrumb -->
      <div class="kg-breadcrumb">
        <a routerLink="/permits" class="kg-breadcrumb__link">
          <lucide-icon [img]="ArrowLeftIcon" size="16" />Permits
        </a>
        <span class="kg-breadcrumb__sep">/</span>
        <span class="kg-breadcrumb__current">{{ permit.permitReference }}</span>
      </div>

      <!-- Header -->
      <div class="kg-page-header">
        <div>
          <div class="kg-permit-header">
            <h1 class="kg-page-title">{{ permit.permitNumber ?? permit.permitReference }}</h1>
            <kg-status-badge [status]="permit.status" size="lg" />
          </div>
          <div class="kg-permit-meta">
            <span>Worker:
              <a [routerLink]="['/workers', permit.workerId]" class="kg-meta-link">{{ permit.workerFullName }}</a>
            </span>
            <span class="kg-meta-sep">·</span>
            <span class="kg-badge-ref">{{ permit.workerReference }}</span>
            <span class="kg-meta-sep">·</span>
            <span class="kg-text-muted">{{ permit.permitType }}</span>
          </div>
        </div>

        @if (permit.renewalEligibility.eligible) {
          <a [routerLink]="['/renewals', 'new']" [queryParams]="{ permitId: permit.id }" class="kg-btn kg-btn--amber">
            <lucide-icon [img]="RefreshCwIcon" size="16" />Initiate renewal
          </a>
        }
      </div>

      <!-- Content grid -->
      <div class="kg-detail-grid">
        <!-- Left column -->
        <div class="kg-col">
          <!-- Validity -->
          @if (permit.validFrom && permit.validUntil) {
            <div class="kg-card">
              <div class="kg-card__body">
                <h3 class="kg-section-title" style="margin-bottom:12px">Validity Period</h3>
                <div class="kg-validity-grid">
                  <div>
                    <p class="kg-dl-key">From</p>
                    <p class="kg-dl-val">{{ permit.validFrom | kgDate }}</p>
                  </div>
                  <div>
                    <p class="kg-dl-key">Until</p>
                    <p class="kg-dl-val">{{ permit.validUntil | kgDate }}</p>
                  </div>
                </div>
                @if (permit.daysUntilExpiry !== null && permit.daysUntilExpiry > 0) {
                  <p class="kg-validity-days">{{ permit.daysUntilExpiry }} day{{ permit.daysUntilExpiry !== 1 ? 's' : '' }} remaining</p>
                }
              </div>
            </div>
          }

          <!-- Renewal eligibility -->
          <div class="kg-card" [class.kg-card--amber]="permit.renewalEligibility.eligible">
            <div class="kg-card__body">
              <div class="kg-section-head">
                <lucide-icon [img]="permit.renewalEligibility.eligible ? AlertTriangleIcon : ClockIcon" size="16"
                  [class.kg-icon-amber]="permit.renewalEligibility.eligible"
                  [class.kg-icon-muted]="!permit.renewalEligibility.eligible" />
                <h3 class="kg-section-title">Renewal Eligibility</h3>
              </div>
              @if (permit.renewalEligibility.eligible) {
                <p class="kg-elig-yes">Eligible for renewal</p>
                <p class="kg-text-muted-sm">
                  {{ permit.renewalEligibility.daysUntilExpiry }} day{{ permit.renewalEligibility.daysUntilExpiry !== 1 ? 's' : '' }} until expiry
                  @if (permit.renewalEligibility.expiryDate) {
                    ({{ permit.renewalEligibility.expiryDate | kgDate }})
                  }
                </p>
              } @else {
                <p class="kg-text-muted-sm">{{ permit.renewalEligibility.reason ?? 'Not eligible for renewal.' }}</p>
              }
            </div>
          </div>

          <!-- Gov reference -->
          @if (permit.govReference) {
            <div class="kg-card">
              <div class="kg-card__header">
                <span class="kg-card__title">
                  <lucide-icon [img]="Building2Icon" size="16" />Government Reference
                </span>
              </div>
              <div class="kg-card__body">
                <dl class="kg-dl">
                  <div class="kg-dl__row">
                    <dt>Reference no.</dt><dd>{{ permit.govReference.referenceNumber }}</dd>
                  </div>
                  <div class="kg-dl__row">
                    <dt>Department</dt><dd>{{ permit.govReference.department }}</dd>
                  </div>
                  <div class="kg-dl__row">
                    <dt>Submitted</dt><dd>{{ permit.govReference.submissionDate | kgDate }}</dd>
                  </div>
                  @if (permit.govReference.receiptNumber) {
                    <div class="kg-dl__row">
                      <dt>Receipt no.</dt><dd>{{ permit.govReference.receiptNumber }}</dd>
                    </div>
                  }
                </dl>
              </div>
            </div>
          }
        </div>

        <!-- Right column — lifecycle -->
        <div class="kg-col--main">
          <div class="kg-card">
            <div class="kg-card__header">
              <span class="kg-card__title">Permit Lifecycle</span>
            </div>

            <!-- Stepper -->
            @if (!isTerminal()) {
              <div class="kg-stepper">
                @for (step of lifecycleSteps; track step.status; let i = $index) {
                  <div class="kg-step">
                    <div class="kg-step__indicator" [class.kg-step__indicator--done]="isCompleted(i)" [class.kg-step__indicator--current]="isCurrent(i)">
                      @if (isCompleted(i)) {
                        <lucide-icon [img]="CheckCircle2Icon" size="16" />
                      } @else {
                        {{ i + 1 }}
                      }
                    </div>
                    <span class="kg-step__label" [class.kg-step__label--active]="isCurrent(i)">
                      {{ step.label }}
                    </span>
                    @if (i < lifecycleSteps.length - 1) {
                      <div class="kg-step__connector" [class.kg-step__connector--done]="isCompleted(i)"></div>
                    }
                  </div>
                }
              </div>
            } @else {
              <div class="kg-terminal" [class.kg-terminal--danger]="permit.status === 'Rejected' || permit.status === 'Revoked'">
                Permit {{ permit.status | lowercase }}
                @if (permit.rejectionReason) { : {{ permit.rejectionReason }} }
              </div>
            }

            <!-- Action buttons -->
            <div class="kg-lifecycle-actions">
              @if (permit.status === 'Draft') {
                <button class="kg-action-card" (click)="activeDialog.set('submit')">
                  <lucide-icon [img]="SendIcon" size="20" class="kg-action-card__icon" />
                  <div class="kg-action-card__text">
                    <p class="kg-action-card__title">Submit to government</p>
                    <p class="kg-action-card__desc">Record government submission reference</p>
                  </div>
                  <lucide-icon [img]="ChevronRightIcon" size="16" class="kg-action-card__arrow" />
                </button>
              }
              @if (permit.status === 'Submitted') {
                <button class="kg-action-card" (click)="triggerReview()">
                  <lucide-icon [img]="EyeIcon" size="20" class="kg-action-card__icon" />
                  <div class="kg-action-card__text">
                    <p class="kg-action-card__title">Mark as under review</p>
                    <p class="kg-action-card__desc">Government is reviewing the application</p>
                  </div>
                  <lucide-icon [img]="ChevronRightIcon" size="16" class="kg-action-card__arrow" />
                </button>
              }
              @if (permit.status === 'Submitted' || permit.status === 'UnderReview') {
                <button class="kg-action-card kg-action-card--success" (click)="activeDialog.set('approve')">
                  <lucide-icon [img]="CheckCircleIcon" size="20" class="kg-action-card__icon--success" />
                  <div class="kg-action-card__text">
                    <p class="kg-action-card__title">Record approval</p>
                    <p class="kg-action-card__desc">Enter permit number and validity dates</p>
                  </div>
                  <lucide-icon [img]="ChevronRightIcon" size="16" class="kg-action-card__arrow" />
                </button>
                <button class="kg-action-card kg-action-card--danger" (click)="activeDialog.set('reject')">
                  <lucide-icon [img]="XCircleIcon" size="20" class="kg-action-card__icon--danger" />
                  <div class="kg-action-card__text">
                    <p class="kg-action-card__title">Record rejection</p>
                    <p class="kg-action-card__desc">Permit was rejected by the authority</p>
                  </div>
                  <lucide-icon [img]="ChevronRightIcon" size="16" class="kg-action-card__arrow" />
                </button>
              }
              @if (permit.status === 'Approved') {
                <button class="kg-action-card kg-action-card--success" (click)="triggerActivate()">
                  <lucide-icon [img]="PlayIcon" size="20" class="kg-action-card__icon--success" />
                  <div class="kg-action-card__text">
                    <p class="kg-action-card__title">Activate permit</p>
                    <p class="kg-action-card__desc">Worker's permit is now in effect</p>
                  </div>
                  <lucide-icon [img]="ChevronRightIcon" size="16" class="kg-action-card__arrow" />
                </button>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Submit dialog -->
      @if (activeDialog() === 'submit') {
        <div class="kg-modal-backdrop" (click)="activeDialog.set(null)"></div>
        <div class="kg-modal">
          <h3 class="kg-modal__title">Submit permit</h3>
          <p class="kg-modal__sub">Record the government submission details. Transaction tracking only — no direct integration.</p>
          <div class="kg-modal__form">
            @for (field of submitFields; track field.key) {
              <div class="kg-field">
                <label class="kg-label">{{ field.label }}<span class="kg-label__required">*</span></label>
                <input [type]="field.type ?? 'text'" class="kg-input" [(ngModel)]="submitForm[field.key]" />
              </div>
            }
          </div>
          <div class="kg-modal__actions">
            <button class="kg-btn kg-btn--secondary kg-flex-1" (click)="activeDialog.set(null)">Cancel</button>
            <button class="kg-btn kg-btn--primary kg-flex-1" [disabled]="saving()" (click)="doSubmit()">
              {{ saving() ? 'Submitting…' : 'Submit' }}
            </button>
          </div>
        </div>
      }

      <!-- Approve dialog -->
      @if (activeDialog() === 'approve') {
        <div class="kg-modal-backdrop" (click)="activeDialog.set(null)"></div>
        <div class="kg-modal">
          <h3 class="kg-modal__title">Record approval</h3>
          <div class="kg-modal__form">
            @for (field of approveFields; track field.key) {
              <div class="kg-field">
                <label class="kg-label">{{ field.label }}<span class="kg-label__required">*</span></label>
                <input [type]="field.type ?? 'text'" class="kg-input" [(ngModel)]="approveForm[field.key]" />
              </div>
            }
          </div>
          <div class="kg-modal__actions">
            <button class="kg-btn kg-btn--secondary kg-flex-1" (click)="activeDialog.set(null)">Cancel</button>
            <button class="kg-btn kg-btn--success kg-flex-1" [disabled]="saving()" (click)="doApprove()">
              {{ saving() ? 'Approving…' : 'Record approval' }}
            </button>
          </div>
        </div>
      }

      <!-- Reject confirm -->
      <kg-confirm-dialog
        [open]="activeDialog() === 'reject'"
        title="Reject permit"
        description="Record the reason for government rejection. This cannot be undone."
        [requireReason]="true"
        confirmLabel="Reject permit"
        variant="destructive"
        [isLoading]="saving()"
        (close)="activeDialog.set(null)"
        (reasonChange)="rejectReason.set($event)"
        (confirm)="doReject()"
      />
    } @else if (api.loading()) {
      <div class="kg-skeleton-page">
        <div class="kg-skeleton-row" style="width:220px;height:32px"></div>
        <div class="kg-skeleton-row" style="height:300px"></div>
      </div>
    }
  `,
  styles: [`
    .kg-breadcrumb { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
    .kg-breadcrumb__link { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--kg-text-secondary); text-decoration: none; }
    .kg-breadcrumb__link:hover { color: var(--kg-text-primary); }
    .kg-breadcrumb__sep { color: var(--kg-border); }
    .kg-breadcrumb__current { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); }

    .kg-permit-header { display: flex; align-items: center; gap: 12px; }
    .kg-permit-meta { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--kg-text-secondary); margin-top: 6px; }
    .kg-meta-link { color: var(--kg-text-primary); font-weight: 500; text-decoration: none; }
    .kg-meta-link:hover { color: var(--kg-brand-500); }
    .kg-meta-sep { color: var(--kg-border); }
    .kg-text-muted { color: var(--kg-text-secondary); font-size: 13px; }

    .kg-btn--amber { background: #F59E0B; color: white; border-color: transparent; }
    .kg-btn--amber:hover { background: #D97706; }
    .kg-btn--success { background: #10B981; color: white; border-color: transparent; }
    .kg-btn--success:hover { background: #059669; }

    .kg-detail-grid { display: grid; grid-template-columns: 1fr; gap: 24px; }
    @media (min-width: 1024px) { .kg-detail-grid { grid-template-columns: 1fr 2fr; } }
    .kg-col { display: flex; flex-direction: column; gap: 16px; }
    .kg-col--main { display: flex; flex-direction: column; gap: 24px; }

    .kg-card--amber { border-color: #FDE68A; background: rgba(251,191,36,0.05); }
    .kg-section-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
    .kg-section-title { font-size: 14px; font-weight: 600; color: var(--kg-text-primary); margin: 0; }
    .kg-icon-amber { color: #D97706; }
    .kg-icon-muted { color: var(--kg-text-secondary); }
    .kg-elig-yes { font-size: 13px; font-weight: 600; color: #D97706; margin: 0 0 4px; }
    .kg-text-muted-sm { font-size: 12px; color: var(--kg-text-secondary); margin: 0; }

    .kg-validity-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .kg-dl-key { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--kg-text-secondary); margin: 0 0 2px; }
    .kg-dl-val { font-size: 14px; font-weight: 500; color: var(--kg-text-primary); margin: 0; }
    .kg-validity-days { font-size: 12px; color: var(--kg-text-secondary); margin: 8px 0 0; }

    .kg-dl { display: flex; flex-direction: column; gap: 10px; }
    .kg-dl__row dt { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--kg-text-secondary); margin: 0; }
    .kg-dl__row dd { font-size: 13px; color: var(--kg-text-primary); margin: 2px 0 0; }

    /* Stepper */
    .kg-stepper {
      display: flex; align-items: center; padding: 20px 24px 16px; gap: 0;
    }
    .kg-step { display: flex; align-items: center; flex: 1; }
    .kg-step:last-child { flex: none; }
    .kg-step__indicator {
      width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 600;
      background: var(--kg-bg-muted); color: var(--kg-text-secondary);
    }
    .kg-step__indicator--done { background: #10B981; color: white; }
    .kg-step__indicator--current { background: var(--kg-brand-900); color: white; }
    .kg-step__label {
      font-size: 11px; color: var(--kg-text-secondary); white-space: nowrap;
      margin-left: 6px; display: none;
    }
    @media (min-width: 640px) { .kg-step__label { display: block; } }
    .kg-step__label--active { color: var(--kg-text-primary); font-weight: 500; }
    .kg-step__connector { flex: 1; height: 2px; background: var(--kg-border); margin: 0 8px; }
    .kg-step__connector--done { background: #10B981; }

    .kg-terminal {
      margin: 0 20px 16px; border-radius: 8px; padding: 12px 16px;
      font-size: 13px; font-weight: 500; background: var(--kg-bg-muted); color: var(--kg-text-secondary);
    }
    .kg-terminal--danger { background: #FEF2F2; color: #DC2626; border: 1px solid #FECACA; }

    /* Action cards */
    .kg-lifecycle-actions { padding: 0 20px 20px; display: flex; flex-direction: column; gap: 8px; }
    .kg-action-card {
      display: flex; align-items: center; gap: 16px;
      border: 1px solid var(--kg-border); border-radius: 10px; padding: 16px;
      background: var(--kg-bg); cursor: pointer; text-align: left;
      transition: border-color 0.15s, background-color 0.15s; width: 100%;
    }
    .kg-action-card:hover { border-color: var(--kg-brand-400); background: var(--kg-bg-secondary); }
    .kg-action-card--success { border-color: #A7F3D0; }
    .kg-action-card--success:hover { background: #ECFDF5; }
    .kg-action-card--danger { border-color: #FECACA; }
    .kg-action-card--danger:hover { background: #FEF2F2; }
    .kg-action-card__icon { color: var(--kg-text-secondary); flex-shrink: 0; }
    .kg-action-card__icon--success { color: #10B981; flex-shrink: 0; }
    .kg-action-card__icon--danger { color: #DC2626; flex-shrink: 0; }
    .kg-action-card__text { flex: 1; }
    .kg-action-card__title { font-size: 13px; font-weight: 600; color: var(--kg-text-primary); margin: 0 0 2px; }
    .kg-action-card__desc { font-size: 12px; color: var(--kg-text-secondary); margin: 0; }
    .kg-action-card__arrow { color: var(--kg-text-secondary); flex-shrink: 0; }

    /* Inline modal */
    .kg-modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 50; }
    .kg-modal {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      z-index: 51; width: 100%; max-width: 440px;
      background: var(--kg-bg); border: 1px solid var(--kg-border); border-radius: 16px;
      padding: 24px; box-shadow: 0 20px 60px -10px rgba(0,0,0,0.3);
      display: flex; flex-direction: column; gap: 16px;
    }
    .kg-modal__title { font-size: 17px; font-weight: 600; color: var(--kg-text-primary); margin: 0; }
    .kg-modal__sub { font-size: 13px; color: var(--kg-text-secondary); margin: 0; }
    .kg-modal__form { display: flex; flex-direction: column; gap: 14px; }
    .kg-modal__actions { display: flex; gap: 12px; padding-top: 4px; }
    .kg-field { display: flex; flex-direction: column; gap: 6px; }
    .kg-flex-1 { flex: 1; justify-content: center; }

    .kg-skeleton-page { display: flex; flex-direction: column; gap: 16px; }
    .kg-skeleton-row { border-radius: 8px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class PermitDetailComponent implements OnInit {
  readonly api = inject(PermitsApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly notification = inject(NotificationService);

  readonly activeDialog = signal<LifecycleAction>(null);
  readonly rejectReason = signal('');
  readonly saving       = signal(false);

  readonly lifecycleSteps = LIFECYCLE_STEPS;

  // Inline form state
  submitForm: Record<string, string> = { govReferenceNumber: '', department: '', submissionDate: new Date().toISOString().split('T')[0]!, receiptNumber: '' };
  approveForm: Record<string, string> = {
    permitNumber: '',
    validFrom: new Date().toISOString().split('T')[0]!,
    validUntil: new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0]!,
  };

  readonly submitFields = [
    { key: 'govReferenceNumber', label: 'Government reference number' },
    { key: 'department',         label: 'Department / authority' },
    { key: 'submissionDate',     label: 'Submission date', type: 'date' },
    { key: 'receiptNumber',      label: 'Receipt number (optional)' },
  ];

  readonly approveFields = [
    { key: 'permitNumber', label: 'Official permit number' },
    { key: 'validFrom',    label: 'Valid from',  type: 'date' },
    { key: 'validUntil',  label: 'Valid until', type: 'date' },
  ];

  // Icon refs
  readonly ArrowLeftIcon    = ArrowLeft;
  readonly RefreshCwIcon    = RefreshCw;
  readonly SendIcon         = Send;
  readonly EyeIcon          = Eye;
  readonly CheckCircleIcon  = CheckCircle;
  readonly CheckCircle2Icon = CheckCircle2;
  readonly XCircleIcon      = XCircle;
  readonly PlayIcon         = Play;
  readonly BanIcon          = Ban;
  readonly ChevronRightIcon = ChevronRight;
  readonly Building2Icon    = Building2;
  readonly AlertTriangleIcon = AlertTriangle;
  readonly ClockIcon        = Clock;

  ngOnInit(): void {
    const permitId = this.route.snapshot.paramMap.get('permitId');
    if (permitId) this.api.loadById(permitId).subscribe();
  }

  isTerminal(): boolean {
    const s = this.api.selected()?.status;
    return s === 'Expired' || s === 'Revoked' || s === 'Rejected';
  }

  isCompleted(index: number): boolean {
    const current = LIFECYCLE_STEPS.findIndex((s) => s.status === this.api.selected()?.status);
    return index < current;
  }

  isCurrent(index: number): boolean {
    return LIFECYCLE_STEPS[index]?.status === this.api.selected()?.status;
  }

  triggerReview(): void {
    const permit = this.api.selected();
    if (!permit) return;
    this.saving.set(true);
    this.api.beginReview(permit.id).subscribe({
      next: () => { this.saving.set(false); this.notification.success('Marked as under review.'); this.api.loadById(permit.id).subscribe(); },
      error: (e) => { this.saving.set(false); this.notification.error(e.detail ?? 'Action failed.'); },
    });
  }

  triggerActivate(): void {
    const permit = this.api.selected();
    if (!permit) return;
    this.saving.set(true);
    this.api.activate(permit.id).subscribe({
      next: () => { this.saving.set(false); this.notification.success('Permit activated.'); this.api.loadById(permit.id).subscribe(); },
      error: (e) => { this.saving.set(false); this.notification.error(e.detail ?? 'Action failed.'); },
    });
  }

  doSubmit(): void {
    const permit = this.api.selected();
    if (!permit || !this.submitForm['govReferenceNumber'] || !this.submitForm['department']) return;
    this.saving.set(true);
    this.api.submit(permit.id, {
      govReferenceNumber: this.submitForm['govReferenceNumber']!,
      department:         this.submitForm['department']!,
      submissionDate:     this.submitForm['submissionDate']!,
      receiptNumber:      this.submitForm['receiptNumber'] || undefined,
    }).subscribe({
      next: () => { this.saving.set(false); this.activeDialog.set(null); this.notification.success('Submitted.'); this.api.loadById(permit.id).subscribe(); },
      error: (e) => { this.saving.set(false); this.notification.error(e.detail ?? 'Submit failed.'); },
    });
  }

  doApprove(): void {
    const permit = this.api.selected();
    if (!permit || !this.approveForm['permitNumber']) return;
    this.saving.set(true);
    this.api.approve(permit.id, {
      permitNumber: this.approveForm['permitNumber']!,
      validFrom:    this.approveForm['validFrom']!,
      validUntil:   this.approveForm['validUntil']!,
    }).subscribe({
      next: () => { this.saving.set(false); this.activeDialog.set(null); this.notification.success('Approval recorded.'); this.api.loadById(permit.id).subscribe(); },
      error: (e) => { this.saving.set(false); this.notification.error(e.detail ?? 'Approve failed.'); },
    });
  }

  doReject(): void {
    const permit = this.api.selected();
    if (!permit) return;
    this.saving.set(true);
    this.api.reject(permit.id, this.rejectReason()).subscribe({
      next: () => { this.saving.set(false); this.activeDialog.set(null); this.notification.success('Permit rejected.'); this.api.loadById(permit.id).subscribe(); },
      error: (e) => { this.saving.set(false); this.notification.error(e.detail ?? 'Reject failed.'); },
    });
  }
}
