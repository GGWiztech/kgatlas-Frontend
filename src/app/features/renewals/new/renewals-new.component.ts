import {
  Component, inject, signal, OnInit, ChangeDetectionStrategy,
} from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule, ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Loader2,
} from 'lucide-angular';
import { PermitsApiService } from '../../../core/api/permits-api.service';
import { RenewalsApiService } from '../../../core/api/renewals-api.service';
import { NotificationService } from '../../../core/signals/notification.service';
import { KgDatePipe } from '../../../shared/pipes/date.pipes';

@Component({
  selector: 'kg-renewals-new',
  standalone: true,
  imports: [RouterLink, FormsModule, LucideAngularModule, KgDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-breadcrumb">
      <a routerLink="/renewals" class="kg-breadcrumb__link">
        <lucide-icon [img]="ArrowLeftIcon" size="16" />Renewals
      </a>
      <span class="kg-breadcrumb__sep">/</span>
      <span class="kg-breadcrumb__current">Initiate Renewal</span>
    </div>

    <div class="kg-page-header" style="margin-bottom:24px">
      <div>
        <h1 class="kg-page-title">Initiate Renewal</h1>
        <p class="kg-page-subtitle">Create a renewal application for an expiring permit.</p>
      </div>
    </div>

    @if (!permitId()) {
      <div class="kg-card kg-empty-state">
        <lucide-icon [img]="XCircleIcon" size="40" class="kg-empty-state__icon" />
        <p class="kg-empty-state__title">No permit selected</p>
        <p class="kg-empty-state__sub">Navigate from a permit that is eligible for renewal.</p>
        <a routerLink="/permits" [queryParams]="{ expiringWithin60Days: true }" class="kg-btn kg-btn--primary" style="margin-top:16px">
          View expiring permits
        </a>
      </div>
    } @else if (loading()) {
      <div class="kg-skeleton-stack">
        @for (i of [1,2,3]; track i) { <div class="kg-skeleton-row"></div> }
      </div>
    } @else {
      <!-- Permit summary card -->
      @if (permit(); as p) {
        <div class="kg-card" style="margin-bottom:20px">
          <div class="kg-card__body">
            <h3 class="kg-section-title" style="margin-bottom:12px">Permit being renewed</h3>
            <div class="kg-permit-summary">
              @for (row of permitRows(p); track row.label) {
                <div class="kg-summary-field">
                  <p class="kg-summary-key">{{ row.label }}</p>
                  <p class="kg-summary-val">{{ row.value }}</p>
                </div>
              }
            </div>
          </div>
        </div>
      }

      <!-- Eligibility gate -->
      @if (eligibility(); as elig) {
        @if (!elig.eligible) {
          <div class="kg-elig-block kg-elig-block--fail">
            <div class="kg-elig-header">
              <lucide-icon [img]="XCircleIcon" size="20" class="kg-elig-icon--fail" />
              <h3 class="kg-elig-title--fail">Not eligible for renewal</h3>
            </div>
            <p class="kg-elig-reason">{{ elig.reason }}</p>
            <a [routerLink]="['/permits', permitId()]" class="kg-link">← Back to permit</a>
          </div>
        } @else {
          <div class="kg-elig-block kg-elig-block--ok">
            <lucide-icon [img]="CheckCircle2Icon" size="18" class="kg-elig-icon--ok" />
            <p class="kg-elig-ok-text">
              Eligible for renewal — {{ elig.daysUntilExpiry }} day{{ elig.daysUntilExpiry !== 1 ? 's' : '' }} until expiry
            </p>
          </div>

          <!-- Form -->
          <form class="kg-card" (ngSubmit)="onSubmit()">
            <div class="kg-card__body">
              <h3 class="kg-section-title" style="margin-bottom:16px">Renewal Options</h3>

              <div class="kg-field">
                <label class="kg-checkbox-label">
                  <input type="checkbox" [(ngModel)]="includeTicketBooking" name="includeTicketBooking" />
                  Include ticket booking step in the renewal workflow
                </label>
                <p class="kg-field-hint">Adds a travel booking step before permit submission.</p>
              </div>

              <div class="kg-field" style="margin-top:16px">
                <label class="kg-label">Notes (optional)</label>
                <textarea class="kg-textarea" rows="3" [(ngModel)]="notes" name="notes"
                  placeholder="Any relevant notes for this renewal…"></textarea>
              </div>
            </div>

            <div class="kg-form__actions">
              <a routerLink="/renewals" class="kg-btn kg-btn--secondary kg-flex-1">Cancel</a>
              <button type="submit" class="kg-btn kg-btn--primary kg-flex-1" [disabled]="api.saving()">
                @if (api.saving()) {
                  <lucide-icon [img]="Loader2Icon" size="16" class="kg-spin" />
                  Initiating…
                } @else {
                  Initiate renewal
                }
              </button>
            </div>
          </form>
        }
      }
    }
  `,
  styles: [`
    .kg-breadcrumb { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
    .kg-breadcrumb__link { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--kg-text-secondary); text-decoration: none; }
    .kg-breadcrumb__link:hover { color: var(--kg-text-primary); }
    .kg-breadcrumb__sep { color: var(--kg-border); }
    .kg-breadcrumb__current { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); }

    .kg-permit-summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; }
    .kg-summary-field {}
    .kg-summary-key { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--kg-text-secondary); margin: 0 0 2px; }
    .kg-summary-val { font-size: 14px; font-weight: 500; color: var(--kg-text-primary); margin: 0; }

    .kg-elig-block {
      display: flex; align-items: flex-start; gap: 12px;
      border-radius: 10px; border: 1px solid; padding: 14px 16px; margin-bottom: 20px;
    }
    .kg-elig-block--fail { border-color: #FECACA; background: #FEF2F2; flex-direction: column; gap: 8px; }
    .kg-elig-block--ok { border-color: #A7F3D0; background: #ECFDF5; align-items: center; }
    .kg-elig-header { display: flex; align-items: center; gap: 10px; }
    .kg-elig-icon--fail { color: #DC2626; flex-shrink: 0; }
    .kg-elig-icon--ok { color: #10B981; flex-shrink: 0; }
    .kg-elig-title--fail { font-size: 14px; font-weight: 600; color: #DC2626; margin: 0; }
    .kg-elig-reason { font-size: 13px; color: #7F1D1D; margin: 0; }
    .kg-elig-ok-text { font-size: 13px; font-weight: 600; color: #065F46; margin: 0; }

    .kg-section-title { font-size: 14px; font-weight: 600; color: var(--kg-text-primary); margin: 0; }
    .kg-field { display: flex; flex-direction: column; gap: 6px; }
    .kg-field-hint { font-size: 12px; color: var(--kg-text-secondary); margin: 0; }
    .kg-checkbox-label { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 500; cursor: pointer; }
    .kg-link { font-size: 13px; color: var(--kg-brand-500); }

    .kg-form__actions {
      display: flex; gap: 12px; padding: 16px 20px;
      border-top: 1px solid var(--kg-border); background: var(--kg-bg-secondary);
    }
    .kg-flex-1 { flex: 1; justify-content: center; }
    .kg-textarea { width: 100%; border: 1px solid var(--kg-border); border-radius: 8px; padding: 8px 12px; font-size: 13px; resize: none; background: var(--kg-bg); font-family: inherit; }

    .kg-empty-state { padding: 48px; text-align: center; display: flex; flex-direction: column; align-items: center; }
    .kg-empty-state__icon { color: var(--kg-text-secondary); margin-bottom: 12px; }
    .kg-empty-state__title { font-size: 15px; font-weight: 600; color: var(--kg-text-primary); margin: 0 0 4px; }
    .kg-empty-state__sub { font-size: 13px; color: var(--kg-text-secondary); margin: 0; }

    .kg-skeleton-stack { display: flex; flex-direction: column; gap: 12px; }
    .kg-skeleton-row { height: 80px; border-radius: 10px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    .kg-spin { animation: kg-spin 1s linear infinite; }
    @keyframes kg-spin { to { transform: rotate(360deg); } }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class RenewalsNewComponent implements OnInit {
  private readonly router    = inject(Router);
  private readonly route     = inject(ActivatedRoute);
  private readonly permitsApi = inject(PermitsApiService);
  readonly api               = inject(RenewalsApiService);
  private readonly notification = inject(NotificationService);

  readonly permitId   = signal<string | null>(null);
  readonly loading    = signal(false);
  readonly permit     = this.permitsApi.selected;
  readonly eligibility = this.permitsApi.eligibility;

  includeTicketBooking = false;
  notes = '';

  readonly ArrowLeftIcon    = ArrowLeft;
  readonly CheckCircle2Icon = CheckCircle2;
  readonly XCircleIcon      = XCircle;
  readonly AlertTriangleIcon = AlertTriangle;
  readonly Loader2Icon      = Loader2;

  ngOnInit(): void {
    const id = this.route.snapshot.queryParamMap.get('permitId');
    this.permitId.set(id);
    if (!id) return;

    this.loading.set(true);
    this.permitsApi.loadById(id).subscribe({
      next: () => {
        this.permitsApi.loadRenewalEligibility(id).subscribe({
          next: () => this.loading.set(false),
          error: () => this.loading.set(false),
        });
      },
      error: () => this.loading.set(false),
    });
  }

  permitRows(p: any): { label: string; value: string }[] {
    return [
      { label: 'Worker',     value: p.workerFullName },
      { label: 'Permit no.', value: p.permitNumber ?? '—' },
      { label: 'Valid from', value: p.validFrom  ? new Date(p.validFrom).toLocaleDateString('en-GB',  { day: 'numeric', month: 'short', year: 'numeric' }) : '—' },
      { label: 'Expires',    value: p.validUntil ? new Date(p.validUntil).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—' },
    ];
  }

  onSubmit(): void {
    const permit = this.permit();
    if (!permit) return;

    this.api.initiate({
      permitId:            permit.id,
      workerId:            permit.workerId,
      employmentCaseId:    permit.employmentCaseId,
      includeTicketBooking: this.includeTicketBooking,
      notes:               this.notes || undefined,
    }).subscribe({
      next: (result) => {
        this.notification.success('Renewal application initiated.');
        void this.router.navigate(['/renewals', result.renewalId]);
      },
      error: (e) => this.notification.error(e.detail ?? 'Failed to initiate renewal.'),
    });
  }
}
