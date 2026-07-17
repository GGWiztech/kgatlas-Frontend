import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { LucideAngularModule, RefreshCw, AlertTriangle } from 'lucide-angular';
import { RenewalsApiService, type RenewalStatus } from '../../../core/api/renewals-api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { KgDatePipe } from '../../../shared/pipes/date.pipes';

const RENEWAL_STATUSES: RenewalStatus[] = [
  'PendingEligibility', 'Initiated', 'InProgress', 'Submitted', 'Approved', 'Rejected',
];

@Component({
  selector: 'kg-renewals-list',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, StatusBadgeComponent, PaginationComponent, KgDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Renewals</h1>
        <p class="kg-page-subtitle">{{ api.totalCount() }} renewal application{{ api.totalCount() !== 1 ? 's' : '' }}</p>
      </div>
    </div>

    <!-- 60-day rule callout -->
    <div class="kg-callout">
      <lucide-icon [img]="AlertTriangleIcon" size="18" class="kg-callout__icon" />
      <div>
        <p class="kg-callout__title">60-day renewal rule</p>
        <p class="kg-callout__body">
          Renewals can only be initiated when a permit is <strong>Active</strong> and expiring within
          <strong>60 days</strong>. Check a permit's renewal eligibility on the
          <a routerLink="/permits" [queryParams]="{ expiringWithin60Days: true }" class="kg-callout__link">permits page</a>.
        </p>
      </div>
    </div>

    <!-- Status filter pills -->
    <div class="kg-pills">
      <a routerLink="/renewals" class="kg-pill" [class.kg-pill--active]="!activeStatus()">All</a>
      @for (s of statuses; track s) {
        <a routerLink="/renewals" [queryParams]="{ status: s }" class="kg-pill" [class.kg-pill--active]="activeStatus() === s">
          {{ s }}
        </a>
      }
    </div>

    @if (api.loading()) {
      <div class="kg-skeleton-table">
        @for (i of [1,2,3,4,5]; track i) { <div class="kg-skeleton-row"></div> }
      </div>
    } @else if (!api.renewals()?.items?.length) {
      <div class="kg-empty-state kg-card">
        <lucide-icon [img]="RefreshCwIcon" size="40" class="kg-empty-state__icon" />
        <p class="kg-empty-state__title">No renewal applications</p>
        <p class="kg-empty-state__sub">
          Renewals are initiated from the
          <a routerLink="/permits" [queryParams]="{ expiringWithin60Days: true }" class="kg-link">permits page</a>
          when a permit enters the 60-day window.
        </p>
      </div>
    } @else {
      <div class="kg-card kg-table-wrapper">
        <table class="kg-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Worker</th>
              <th>Original permit</th>
              <th>Expiry</th>
              <th>Days left</th>
              <th>Status</th>
              <th>Initiated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (r of api.renewals()!.items; track r.id) {
              <tr>
                <td><span class="kg-badge-ref">{{ r.renewalReference }}</span></td>
                <td>
                  <a [routerLink]="['/workers', r.workerId]" class="kg-table-link">{{ r.workerFullName }}</a>
                </td>
                <td>
                  <a [routerLink]="['/permits', r.originalPermitId]" class="kg-table-link kg-mono-sm">
                    {{ r.originalPermitNumber ?? '—' }}
                  </a>
                </td>
                <td class="kg-td-muted">{{ r.expiryDate ? (r.expiryDate | kgDate) : '—' }}</td>
                <td>
                  @if (r.daysUntilExpiry !== null) {
                    <span class="kg-days-badge" [class.kg-days-badge--danger]="r.daysUntilExpiry <= 30">
                      {{ r.daysUntilExpiry }}d
                    </span>
                  } @else { <span class="kg-td-muted">—</span> }
                </td>
                <td><kg-status-badge [status]="r.status" /></td>
                <td class="kg-td-muted">{{ r.initiatedAt | kgDate }}</td>
                <td>
                  <a [routerLink]="['/renewals', r.id]" class="kg-table-action">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7"/></svg>
                  </a>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <kg-pagination
        [currentPage]="currentPage()"
        [totalPages]="api.renewals()!.totalPages"
        [totalCount]="api.totalCount()"
        [pageSize]="20"
        (pageChange)="onPage($event)"
      />
    }
  `,
  styles: [`
    .kg-callout {
      display: flex; align-items: flex-start; gap: 12px; border-radius: 10px;
      border: 1px solid #BFDBFE; background: var(--kg-brand-50); padding: 14px 16px;
      margin-bottom: 16px;
    }
    .kg-callout__icon { color: var(--kg-brand-500); flex-shrink: 0; margin-top: 1px; }
    .kg-callout__title { font-size: 13px; font-weight: 600; color: var(--kg-brand-900); margin: 0 0 4px; }
    .kg-callout__body { font-size: 12px; color: var(--kg-brand-800); margin: 0; line-height: 1.6; }
    .kg-callout__link { color: var(--kg-brand-600); font-weight: 500; }

    .kg-pills { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .kg-pill {
      border-radius: 9999px; padding: 4px 14px; font-size: 12px; font-weight: 500;
      border: 1px solid var(--kg-border); color: var(--kg-text-secondary);
      text-decoration: none; transition: background-color 0.15s;
    }
    .kg-pill:hover { background: var(--kg-bg-muted); }
    .kg-pill--active { background: var(--kg-brand-900); color: white; border-color: var(--kg-brand-900); }

    .kg-table-wrapper { overflow: hidden; }
    .kg-table-link { font-weight: 500; color: var(--kg-text-primary); text-decoration: none; }
    .kg-table-link:hover { color: var(--kg-brand-500); }
    .kg-td-muted { font-size: 13px; color: var(--kg-text-secondary); }
    .kg-mono-sm { font-family: monospace; font-size: 12px; }
    .kg-table-action {
      display: flex; align-items: center; justify-content: center;
      width: 32px; height: 32px; border-radius: 8px;
      color: var(--kg-text-secondary); text-decoration: none;
    }
    .kg-table-action:hover { background: var(--kg-bg-muted); color: var(--kg-text-primary); }

    .kg-days-badge {
      display: inline-flex; font-size: 11px; font-weight: 600;
      background: #FEF3C7; color: #92400E;
      border-radius: 9999px; padding: 2px 8px;
    }
    .kg-days-badge--danger { background: #FEE2E2; color: #991B1B; }

    .kg-link { color: var(--kg-brand-500); font-weight: 500; }
    .kg-skeleton-table { display: flex; flex-direction: column; gap: 8px; }
    .kg-skeleton-row { height: 52px; border-radius: 8px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    .kg-empty-state { padding: 48px; text-align: center; }
    .kg-empty-state__icon { color: var(--kg-text-secondary); margin: 0 auto 12px; display: block; }
    .kg-empty-state__title { font-size: 15px; font-weight: 600; color: var(--kg-text-primary); margin: 0 0 4px; }
    .kg-empty-state__sub { font-size: 13px; color: var(--kg-text-secondary); margin: 0; }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class RenewalsListComponent implements OnInit {
  readonly api = inject(RenewalsApiService);
  private readonly router = inject(Router);
  private readonly route  = inject(ActivatedRoute);

  readonly currentPage = signal(1);
  readonly activeStatus = signal<RenewalStatus | null>(null);
  readonly statuses = RENEWAL_STATUSES;

  readonly AlertTriangleIcon = AlertTriangle;
  readonly RefreshCwIcon     = RefreshCw;

  ngOnInit(): void {
    const qp = this.route.snapshot.queryParamMap;
    this.currentPage.set(Number(qp.get('page')) || 1);
    const s = qp.get('status') as RenewalStatus | null;
    this.activeStatus.set(s);
    this.load();
  }

  onPage(page: number): void {
    this.currentPage.set(page);
    void this.router.navigate([], { queryParams: { page }, queryParamsHandling: 'merge' });
    this.load();
  }

  private load(): void {
    this.api.loadList({
      page: this.currentPage(), pageSize: 20,
      status: this.activeStatus() ?? undefined,
    }).subscribe();
  }
}
