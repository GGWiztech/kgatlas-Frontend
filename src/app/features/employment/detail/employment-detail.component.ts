import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideAngularModule, ArrowLeft, Building2, Briefcase, Calendar, CheckCircle, XCircle } from 'lucide-angular';
import { EmploymentApiService } from '../../../core/api/employment-api.service';
import { NotificationService } from '../../../core/signals/notification.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { KgDatePipe } from '../../../shared/pipes/date.pipes';

type CaseAction = 'activate' | 'complete' | 'terminate' | null;

@Component({
  selector: 'kg-employment-detail',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, StatusBadgeComponent, ConfirmDialogComponent, KgDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (api.selected(); as ec) {
      <div class="kg-breadcrumb">
        <a routerLink="/employment" class="kg-breadcrumb__link">
          <lucide-icon [img]="ArrowLeftIcon" size="16" />Employment
        </a>
        <span class="kg-breadcrumb__sep">/</span>
        <span class="kg-breadcrumb__current">{{ ec.caseReference }}</span>
      </div>

      <div class="kg-page-header">
        <div>
          <div class="kg-flex-row">
            <h1 class="kg-page-title">{{ ec.employer.companyName }}</h1>
            <kg-status-badge [status]="ec.status" size="lg" />
          </div>
          <div class="kg-meta">
            <span>Worker: <a [routerLink]="['/workers', ec.workerId]" class="kg-meta-link">{{ ec.workerFullName }}</a></span>
            <span>·</span>
            <span class="kg-badge-ref">{{ ec.caseReference }}</span>
          </div>
        </div>
        <div class="kg-actions">
          @if (ec.status === 'Draft') {
            <button class="kg-btn kg-btn--success-outline" (click)="openDialog('activate')">
              <lucide-icon [img]="CheckCircleIcon" size="16" />Activate
            </button>
          }
          @if (ec.status === 'Active') {
            <button class="kg-btn kg-btn--secondary" (click)="openDialog('complete')">
              <lucide-icon [img]="CheckCircleIcon" size="16" />Complete
            </button>
            <button class="kg-btn kg-btn--danger-outline" (click)="openDialog('terminate')">
              <lucide-icon [img]="XCircleIcon" size="16" />Terminate
            </button>
          }
        </div>
      </div>

      <div class="kg-grid-2">
        <!-- Employer -->
        <div class="kg-card">
          <div class="kg-card__header">
            <span class="kg-card__title"><lucide-icon [img]="Building2Icon" size="16" />Employer</span>
          </div>
          <div class="kg-card__body">
            <dl class="kg-dl">
              @for (row of employerRows(ec); track row.label) {
                <div class="kg-dl__row"><dt>{{ row.label }}</dt><dd>{{ row.value }}</dd></div>
              }
            </dl>
          </div>
        </div>

        <!-- Job details -->
        <div class="kg-card">
          <div class="kg-card__header">
            <span class="kg-card__title"><lucide-icon [img]="BriefcaseIcon" size="16" />Job Details</span>
          </div>
          <div class="kg-card__body">
            <dl class="kg-dl">
              @for (row of jobRows(ec); track row.label) {
                <div class="kg-dl__row"><dt>{{ row.label }}</dt><dd>{{ row.value }}</dd></div>
              }
            </dl>
          </div>
        </div>

        <!-- Timeline -->
        <div class="kg-card">
          <div class="kg-card__header">
            <span class="kg-card__title"><lucide-icon [img]="CalendarIcon" size="16" />Timeline</span>
          </div>
          <div class="kg-card__body">
            <dl class="kg-dl">
              <div class="kg-dl__row"><dt>Start date</dt><dd>{{ ec.startDate | kgDate }}</dd></div>
              <div class="kg-dl__row"><dt>End date</dt><dd>{{ ec.endDate ? (ec.endDate | kgDate) : '—' }}</dd></div>
              <div class="kg-dl__row"><dt>Termination reason</dt><dd>{{ ec.terminationReason ?? '—' }}</dd></div>
              <div class="kg-dl__row"><dt>Case opened</dt><dd>{{ ec.createdAt | kgDate }}</dd></div>
            </dl>
          </div>
        </div>
      </div>

      <kg-confirm-dialog
        [open]="dialogAction() !== null"
        [title]="dialogTitle()"
        [description]="dialogDescription()"
        [requireReason]="dialogAction() === 'terminate'"
        [confirmLabel]="dialogAction() === 'terminate' ? 'Terminate' : dialogAction() === 'complete' ? 'Complete' : 'Activate'"
        [variant]="dialogAction() === 'terminate' ? 'destructive' : 'default'"
        [isLoading]="saving()"
        (close)="dialogAction.set(null)"
        (reasonChange)="reason.set($event)"
        (confirm)="confirm(ec.id)"
      />
    } @else if (api.loading()) {
      <div class="kg-skeleton-page">
        <div class="kg-skeleton-row" style="width:200px;height:32px"></div>
        <div class="kg-skeleton-row" style="height:200px"></div>
      </div>
    }
  `,
  styles: [`
    .kg-breadcrumb { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
    .kg-breadcrumb__link { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--kg-text-secondary); text-decoration: none; }
    .kg-breadcrumb__link:hover { color: var(--kg-text-primary); }
    .kg-breadcrumb__sep { color: var(--kg-border); }
    .kg-breadcrumb__current { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); }
    .kg-flex-row { display: flex; align-items: center; gap: 12px; }
    .kg-meta { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--kg-text-secondary); margin-top: 6px; }
    .kg-meta-link { color: var(--kg-text-primary); font-weight: 500; text-decoration: none; }
    .kg-meta-link:hover { color: var(--kg-brand-500); }
    .kg-actions { display: flex; gap: 8px; }
    .kg-btn--success-outline { border: 1px solid #A7F3D0; color: #065F46; background: var(--kg-bg); }
    .kg-btn--success-outline:hover { background: #ECFDF5; }
    .kg-btn--danger-outline { border: 1px solid #FECACA; color: #DC2626; background: var(--kg-bg); }
    .kg-btn--danger-outline:hover { background: #FEF2F2; }
    .kg-grid-2 { display: grid; grid-template-columns: 1fr; gap: 20px; margin-top: 24px; }
    @media (min-width: 768px) { .kg-grid-2 { grid-template-columns: 1fr 1fr; } }
    .kg-dl { display: flex; flex-direction: column; gap: 10px; }
    .kg-dl__row dt { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--kg-text-secondary); margin: 0; }
    .kg-dl__row dd { font-size: 13px; color: var(--kg-text-primary); margin: 2px 0 0; }
    .kg-skeleton-page { display: flex; flex-direction: column; gap: 16px; }
    .kg-skeleton-row { border-radius: 8px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class EmploymentDetailComponent implements OnInit {
  readonly api = inject(EmploymentApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly notification = inject(NotificationService);

  readonly dialogAction = signal<CaseAction>(null);
  readonly reason       = signal('');
  readonly saving       = signal(false);

  readonly ArrowLeftIcon   = ArrowLeft;
  readonly Building2Icon   = Building2;
  readonly BriefcaseIcon   = Briefcase;
  readonly CalendarIcon    = Calendar;
  readonly CheckCircleIcon = CheckCircle;
  readonly XCircleIcon     = XCircle;

  ngOnInit(): void {
    const caseId = this.route.snapshot.paramMap.get('caseId');
    if (caseId) this.api.loadById(caseId).subscribe();
  }

  openDialog(action: CaseAction): void {
    this.dialogAction.set(action);
    this.reason.set('');
  }

  dialogTitle(): string {
    return { activate: 'Activate case', complete: 'Complete employment', terminate: 'Terminate employment' }[this.dialogAction()!] ?? '';
  }

  dialogDescription(): string {
    return {
      activate:  'Activate this employment case.',
      complete:  'Mark the employment as successfully completed.',
      terminate: 'Provide a reason for termination below.',
    }[this.dialogAction()!] ?? '';
  }

  confirm(caseId: string): void {
    const action = this.dialogAction();
    if (!action) return;
    this.saving.set(true);
    const today = new Date().toISOString().split('T')[0]!;
    const obs = action === 'activate' ? this.api.activate(caseId)
      : action === 'complete'  ? this.api.complete(caseId, today)
      : this.api.terminate(caseId, this.reason(), today);
    obs.subscribe({
      next: () => {
        this.saving.set(false); this.dialogAction.set(null);
        this.notification.success(action === 'activate' ? 'Case activated.' : action === 'complete' ? 'Employment completed.' : 'Employment terminated.');
        this.api.loadById(caseId).subscribe();
      },
      error: (e) => { this.saving.set(false); this.notification.error(e.detail ?? 'Action failed.'); },
    });
  }

  employerRows(ec: any) {
    const addr = ec.employer.registeredAddress;
    const addrStr = [addr.line1, addr.city, addr.postalCode, addr.countryCode].filter(Boolean).join(', ');
    return [
      { label: 'Company',       value: ec.employer.companyName },
      { label: 'Reg. number',   value: ec.employer.registrationNumber },
      { label: 'Industry',      value: ec.employer.industry },
      { label: 'Contact email', value: ec.employer.contactEmail },
      { label: 'Contact phone', value: ec.employer.contactPhone },
      { label: 'Address',       value: addrStr },
    ];
  }

  jobRows(ec: any) {
    return [
      { label: 'Job title',     value: ec.jobDetails.jobTitle },
      { label: 'Category',      value: ec.jobDetails.jobCategory },
      { label: 'Work location', value: ec.jobDetails.workLocation },
      { label: 'Monthly salary',value: `${ec.jobDetails.salaryCurrency} ${ec.jobDetails.monthlySalary.toLocaleString()}` },
    ];
  }
}
