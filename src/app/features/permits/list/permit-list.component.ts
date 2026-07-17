import { Component, inject, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import {
  LucideAngularModule, Plus, AlertTriangle, Clock, RefreshCw,
  SlidersHorizontal, X, FileText,
} from 'lucide-angular';
import { FormsModule } from '@angular/forms';
import { PermitsApiService } from '../../../core/api/permits-api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { KgDatePipe, KgDaysUntilPipe } from '../../../shared/pipes/date.pipes';
import type { PermitStatus, PermitType } from '../../../core/models/models';
import {SlicePipe} from "@angular/common";

const PERMIT_STATUSES: { value: PermitStatus; label: string }[] = [
  { value: 'Draft',       label: 'Draft' },
  { value: 'Submitted',   label: 'Submitted' },
  { value: 'UnderReview', label: 'Under Review' },
  { value: 'Approved',    label: 'Approved' },
  { value: 'Active',      label: 'Active' },
  { value: 'Expired',     label: 'Expired' },
  { value: 'Revoked',     label: 'Revoked' },
  { value: 'Rejected',    label: 'Rejected' },
];

const PERMIT_TYPES: { value: PermitType; label: string }[] = [
  { value: 'NewApplication', label: 'New Application' },
  { value: 'Renewal',        label: 'Renewal' },
  { value: 'Replacement',    label: 'Replacement' },
];

@Component({
  selector: 'kg-permit-list',
  standalone: true,
  imports: [
    RouterLink, FormsModule, LucideAngularModule,
    StatusBadgeComponent, PaginationComponent, KgDatePipe, KgDaysUntilPipe, SlicePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Work Permits</h1>
        <p class="kg-page-subtitle">{{ api.totalCount() }} permit{{ api.totalCount() !== 1 ? 's' : '' }}</p>
      </div>
      <a [routerLink]="['/permits', 'new']" class="kg-btn kg-btn--primary">
        <lucide-icon [img]="PlusIcon" size="16" />New application
      </a>
    </div>

    <!-- Renewal alert banner -->
    @if (eligibleCount() > 0 && !expiringFilter) {
      <div class="kg-alert kg-alert--amber">
        <lucide-icon [img]="AlertTriangleIcon" size="18" class="kg-alert__icon" />
        <p class="kg-alert__text">
          <strong>{{ eligibleCount() }} permit{{ eligibleCount() !== 1 ? 's' : '' }}</strong> on this page
          {{ eligibleCount() === 1 ? 'is' : 'are' }} eligible for renewal.
          <a class="kg-alert__link" (click)="setExpiringFilter(true)">View all expiring permits</a>
        </p>
      </div>
    }

    <!-- Filters -->
    <div class="kg-filters">
      <div class="kg-filter-row">
        <button class="kg-filter-toggle" [class.kg-filter-toggle--active]="showFilters()" (click)="showFilters.set(!showFilters())">
          <lucide-icon [img]="SlidersHorizontalIcon" size="16" />
          Filters
          @if (hasActiveFilters()) { <span class="kg-filter-dot"></span> }
        </button>
        @if (hasActiveFilters()) {
          <button class="kg-filter-clear" (click)="clearFilters()">
            <lucide-icon [img]="XIcon" size="14" />Clear
          </button>
        }
      </div>

      @if (showFilters()) {
        <div class="kg-filter-panel">
          <div class="kg-filter-field">
            <label class="kg-filter-label">Status</label>
            <select class="kg-select" [(ngModel)]="statusFilter" (ngModelChange)="applyFilters()">
              <option value="">All statuses</option>
              @for (s of statuses; track s.value) {
                <option [value]="s.value">{{ s.label }}</option>
              }
            </select>
          </div>

          <div class="kg-filter-field">
            <label class="kg-filter-label">Type</label>
            <select class="kg-select" [(ngModel)]="typeFilter" (ngModelChange)="applyFilters()">
              <option value="">All types</option>
              @for (t of types; track t.value) {
                <option [value]="t.value">{{ t.label }}</option>
              }
            </select>
          </div>

          <div class="kg-filter-check">
            <label class="kg-checkbox-label">
              <input type="checkbox" [(ngModel)]="expiringFilter" (ngModelChange)="applyFilters()" />
              Expiring within 60 days
            </label>
          </div>
        </div>
      }
    </div>

    <!-- Table -->
    @if (api.loading()) {
      <div class="kg-skeleton-table">
        @for (i of [1,2,3,4,5]; track i) {
          <div class="kg-skeleton-row"></div>
        }
      </div>
    } @else if (!api.permits()?.items?.length) {
      <div class="kg-empty-state kg-card">
        <lucide-icon [img]="FileTextIcon" size="40" class="kg-empty-state__icon" />
        <p class="kg-empty-state__title">No permits found</p>
        <p class="kg-empty-state__sub">Try adjusting your filters or create a new application.</p>
      </div>
    } @else {
      <div class="kg-card kg-table-wrapper">
        <table class="kg-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Worker</th>
              <th>Type</th>
              <th>Permit No.</th>
              <th>Valid Until</th>
              <th>Status</th>
              <th>Renewal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (permit of api.permits()!.items; track permit.id) {
              <tr [class.kg-table-row--eligible]="permit.isEligibleForRenewal">
                <td>
                  <span class="kg-badge-ref">{{ permit.permitReference }}</span>
                </td>
                <td>
                  <a [routerLink]="['/workers', permit.workerId]" class="kg-table-link">
                    {{ permit.workerFullName }}
                  </a>
                </td>
                <td class="kg-text-muted">{{ permit.permitType | slice:0:3 }}</td>
                <td>
                  @if (permit.permitNumber) {
                    <span class="kg-mono-sm">{{ permit.permitNumber }}</span>
                  } @else {
                    <span class="kg-text-muted">—</span>
                  }
                </td>
                <td>
                  @if (permit.validUntil) {
                    <div class="kg-expiry-cell">
                      @if ((permit.validUntil | kgDaysUntil)! <= 60 && (permit.validUntil | kgDaysUntil)! > 0) {
                        <lucide-icon [img]="ClockIcon" size="14" class="kg-expiry-icon" />
                      }
                      <span [class.kg-expiry-near]="(permit.validUntil | kgDaysUntil)! <= 60">
                        {{ permit.validUntil | kgDate }}
                      </span>
                      @if (permit.daysUntilExpiry !== null && permit.daysUntilExpiry <= 60 && permit.daysUntilExpiry > 0) {
                        <span class="kg-days-badge">{{ permit.daysUntilExpiry }}d</span>
                      }
                    </div>
                  } @else {
                    <span class="kg-text-muted">—</span>
                  }
                </td>
                <td><kg-status-badge [status]="permit.status" /></td>
                <td>
                  @if (permit.isEligibleForRenewal) {
                    <a [routerLink]="['/renewals', 'new']" [queryParams]="{ permitId: permit.id }" class="kg-renew-btn">
                      <lucide-icon [img]="RefreshCwIcon" size="12" />Renew
                    </a>
                  } @else {
                    <span class="kg-text-muted">—</span>
                  }
                </td>
                <td>
                  <a [routerLink]="['/permits', permit.id]" class="kg-table-action">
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
        [totalPages]="api.permits()!.totalPages"
        [totalCount]="api.totalCount()"
        [pageSize]="pageSize"
        (pageChange)="onPageChange($event)"
      />
    }
  `,
  styles: [`
    .kg-alert {
      display: flex; align-items: flex-start; gap: 12px;
      border-radius: 10px; padding: 12px 16px; margin-bottom: 16px;
      border: 1px solid;
    }
    .kg-alert--amber { border-color: #FDE68A; background: #FFFBEB; }
    .kg-alert__icon { color: #D97706; flex-shrink: 0; margin-top: 1px; }
    .kg-alert__text { font-size: 13px; color: #92400E; margin: 0; }
    .kg-alert__text strong { font-weight: 600; }
    .kg-alert__link { color: #92400E; font-weight: 500; text-decoration: underline; cursor: pointer; }

    .kg-filters { display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px; }
    .kg-filter-row { display: flex; gap: 8px; }
    .kg-filter-toggle {
      display: flex; align-items: center; gap: 8px; border-radius: 8px;
      border: 1px solid var(--kg-border); background: var(--kg-bg); padding: 7px 12px;
      font-size: 13px; font-weight: 500; color: var(--kg-text-secondary); cursor: pointer;
    }
    .kg-filter-toggle--active {
      border-color: var(--kg-brand-500); background: var(--kg-brand-50); color: var(--kg-brand-700);
    }
    .kg-filter-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--kg-brand-500); }
    .kg-filter-clear {
      display: flex; align-items: center; gap: 6px; border-radius: 8px;
      border: 1px solid var(--kg-border); background: var(--kg-bg); padding: 7px 12px;
      font-size: 13px; color: var(--kg-text-secondary); cursor: pointer;
    }
    .kg-filter-panel {
      display: flex; flex-wrap: wrap; gap: 16px;
      padding: 16px; border-radius: 8px; border: 1px solid var(--kg-border); background: var(--kg-bg-secondary);
    }
    .kg-filter-field { display: flex; flex-direction: column; gap: 6px; min-width: 180px; }
    .kg-filter-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--kg-text-secondary); }
    .kg-filter-check { display: flex; align-items: flex-end; padding-bottom: 2px; }
    .kg-checkbox-label { display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }

    .kg-table-wrapper { overflow: hidden; }
    .kg-table-row--eligible { background: rgba(251,191,36,0.04); }
    .kg-table-link { font-weight: 500; color: var(--kg-text-primary); text-decoration: none; }
    .kg-table-link:hover { color: var(--kg-brand-500); }
    .kg-table-action {
      display: flex; align-items: center; justify-content: center;
      width: 32px; height: 32px; border-radius: 8px;
      color: var(--kg-text-secondary); text-decoration: none;
    }
    .kg-table-action:hover { background: var(--kg-bg-muted); color: var(--kg-text-primary); }
    .kg-text-muted { color: var(--kg-text-secondary); font-size: 13px; }
    .kg-mono-sm { font-family: monospace; font-size: 12px; }

    .kg-expiry-cell { display: flex; align-items: center; gap: 6px; }
    .kg-expiry-icon { color: #D97706; flex-shrink: 0; }
    .kg-expiry-near { color: #D97706; font-weight: 500; }
    .kg-days-badge {
      font-size: 11px; font-weight: 600; background: #FEF3C7; color: #92400E;
      border-radius: 9999px; padding: 1px 6px;
    }

    .kg-renew-btn {
      display: inline-flex; align-items: center; gap: 6px; border-radius: 6px;
      background: #FEF3C7; color: #92400E; padding: 3px 10px; font-size: 12px; font-weight: 500;
      text-decoration: none; transition: background-color 0.15s;
    }
    .kg-renew-btn:hover { background: #FDE68A; }

    .kg-skeleton-table { display: flex; flex-direction: column; gap: 8px; border-radius: 12px; overflow: hidden; }
    .kg-skeleton-row { height: 52px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    .kg-empty-state { padding: 48px; text-align: center; }
    .kg-empty-state__icon { color: var(--kg-text-secondary); margin: 0 auto 12px; display: block; }
    .kg-empty-state__title { font-size: 15px; font-weight: 600; color: var(--kg-text-primary); margin: 0 0 4px; }
    .kg-empty-state__sub { font-size: 13px; color: var(--kg-text-secondary); margin: 0; }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class PermitListComponent implements OnInit {
  readonly api = inject(PermitsApiService);
  private readonly router = inject(Router);
  private readonly route  = inject(ActivatedRoute);

  readonly pageSize = 20;
  readonly currentPage = signal(1);
  readonly showFilters = signal(false);

  statusFilter   = '';
  typeFilter     = '';
  expiringFilter = false;

  readonly statuses = PERMIT_STATUSES;
  readonly types    = PERMIT_TYPES;

  readonly eligibleCount = computed(() =>
    this.api.permits()?.items.filter((p) => p.isEligibleForRenewal).length ?? 0
  );

  readonly hasActiveFilters = computed(
    () => !!this.statusFilter || !!this.typeFilter || this.expiringFilter
  );

  readonly PlusIcon             = Plus;
  readonly AlertTriangleIcon    = AlertTriangle;
  readonly SlidersHorizontalIcon = SlidersHorizontal;
  readonly XIcon                = X;
  readonly ClockIcon            = Clock;
  readonly RefreshCwIcon        = RefreshCw;
  readonly FileTextIcon         = FileText;

  ngOnInit(): void {
    const qp = this.route.snapshot.queryParamMap;
    this.statusFilter   = qp.get('status')   ?? '';
    this.typeFilter     = qp.get('permitType') ?? '';
    this.expiringFilter = qp.get('expiringWithin60Days') === 'true';
    this.currentPage.set(Number(qp.get('page')) || 1);
    if (this.statusFilter || this.typeFilter || this.expiringFilter) this.showFilters.set(true);
    this.load();
  }

  setExpiringFilter(val: boolean): void {
    this.expiringFilter = val;
    this.applyFilters();
  }

  applyFilters(): void {
    this.currentPage.set(1);
    this.updateUrl();
    this.load();
  }

  clearFilters(): void {
    this.statusFilter = '';
    this.typeFilter   = '';
    this.expiringFilter = false;
    this.applyFilters();
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.updateUrl();
    this.load();
  }

  private load(): void {
    this.api.loadList({
      page:                this.currentPage(),
      pageSize:            this.pageSize,
      status:              this.statusFilter as PermitStatus || undefined,
      permitType:          this.typeFilter as PermitType || undefined,
      expiringWithin60Days: this.expiringFilter || undefined,
    }).subscribe();
  }

  private updateUrl(): void {
    const queryParams: Record<string, string | number | boolean | null> = {
      page: this.currentPage() > 1 ? this.currentPage() : null,
      status: this.statusFilter || null,
      permitType: this.typeFilter || null,
      expiringWithin60Days: this.expiringFilter || null,
    };
    void this.router.navigate([], { queryParams, queryParamsHandling: 'merge' });
  }
}
