import { Component, inject, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule, Plus, Search, SlidersHorizontal, X,
  ArrowRight, Clock, Shield,
} from 'lucide-angular';
import { WorkersApiService } from '../../../core/api/workers-api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { KgDatePipe, KgDaysUntilPipe } from '../../../shared/pipes/date.pipes';
import type { WorkerStatus } from '../../../core/models/models';

const WORKER_STATUSES: { value: WorkerStatus; label: string }[] = [
  { value: 'Pending',    label: 'Pending' },
  { value: 'Active',     label: 'Active' },
  { value: 'OnLeave',    label: 'On Leave' },
  { value: 'Suspended',  label: 'Suspended' },
  { value: 'Terminated', label: 'Terminated' },
];

@Component({
  selector: 'kg-worker-list',
  standalone: true,
  imports: [RouterLink, FormsModule, LucideAngularModule, StatusBadgeComponent, PaginationComponent, KgDatePipe, KgDaysUntilPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Workers</h1>
        <p class="kg-page-subtitle">
          @if (api.workers()) {
            {{ api.totalCount() }} worker{{ api.totalCount() !== 1 ? 's' : '' }} registered
          }
        </p>
      </div>
      <a routerLink="/workers/new" class="kg-btn kg-btn--primary">
        <lucide-icon [img]="PlusIcon" size="16" />
        Register worker
      </a>
    </div>

    <!-- Filters -->
    <div class="kg-filters">
      <div class="kg-filters__row">
        <div class="kg-search">
          <lucide-icon [img]="SearchIcon" size="16" class="kg-search__icon" />
          <input
            type="search"
            class="kg-input kg-search__input"
            placeholder="Search by name, reference…"
            [ngModel]="searchTerm()"
            (ngModelChange)="onSearchChange($event)"
          />
        </div>

        <button class="kg-btn kg-btn--secondary" [class.kg-btn--active]="showFilters()" (click)="showFilters.set(!showFilters())">
          <lucide-icon [img]="SlidersIcon" size="16" />
          Filters
          @if (hasActiveFilters()) {
            <span class="kg-filter-dot"></span>
          }
        </button>

        @if (hasActiveFilters()) {
          <button class="kg-btn kg-btn--secondary" (click)="clearFilters()">
            <lucide-icon [img]="XIcon" size="14" />
            Clear
          </button>
        }
      </div>

      @if (showFilters()) {
        <div class="kg-filters__expanded">
          <div class="kg-filters__field">
            <label class="kg-filters__label">Status</label>
            <select class="kg-select" [ngModel]="status()" (ngModelChange)="onStatusChange($event)">
              <option value="">All statuses</option>
              @for (s of statuses; track s.value) {
                <option [value]="s.value">{{ s.label }}</option>
              }
            </select>
          </div>
          <div class="kg-filters__field">
            <label class="kg-filters__label">Nationality (ISO)</label>
            <input
              type="text"
              maxlength="3"
              class="kg-input kg-input--upper"
              placeholder="e.g. MYS, BGD"
              [ngModel]="nationality()"
              (ngModelChange)="onNationalityChange($event)"
            />
          </div>
        </div>
      }
    </div>

    <!-- Table -->
    @if (api.loading()) {
      <div class="kg-card">
        <div class="kg-card__body kg-skeleton-table">
          @for (i of [1,2,3,4,5]; track i) {
            <div class="kg-skeleton-row-full"></div>
          }
        </div>
      </div>
    } @else if (workers().length === 0) {
      <div class="kg-card">
        <div class="kg-empty-state">
          <lucide-icon [img]="ShieldIcon" size="40" class="kg-empty-icon" />
          <p class="kg-empty-title">No workers found</p>
          <p class="kg-empty-sub">Try adjusting your filters or register a new worker.</p>
        </div>
      </div>
    } @else {
      <div class="kg-card">
        <div class="kg-table-wrap">
          <table class="kg-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Name</th>
                <th>Nationality</th>
                <th>Passport</th>
                <th>Passport Expiry</th>
                <th>Status</th>
                <th>Registered</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (worker of workers(); track worker.id) {
                <tr>
                  <td><span class="kg-badge-ref">{{ worker.workerReference }}</span></td>
                  <td>
                    <a [routerLink]="['/workers', worker.id]" class="kg-table-link">{{ worker.fullName }}</a>
                  </td>
                  <td>{{ worker.nationality }}</td>
                  <td class="kg-mono">{{ worker.passportNumber }}</td>
                  <td>
                    @if (isPassportWarning(worker.passportExpiry)) {
                      <div class="kg-expiry-warning">
                        <lucide-icon [img]="ClockIcon" size="14" />
                        {{ worker.passportExpiry | kgDate }}
                      </div>
                    } @else {
                      {{ worker.passportExpiry | kgDate }}
                    }
                  </td>
                  <td><kg-status-badge [status]="worker.status" /></td>
                  <td class="kg-text-muted">{{ worker.createdAt | kgDate }}</td>
                  <td>
                    <a [routerLink]="['/workers', worker.id]" class="kg-row-action" aria-label="View worker">
                      <lucide-icon [img]="ArrowRightIcon" size="16" />
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <kg-pagination
        [currentPage]="page()"
        [totalPages]="api.workers()?.totalPages ?? 0"
        [totalCount]="api.totalCount()"
        [pageSize]="pageSize()"
        (pageChange)="onPageChange($event)"
      />
    }
  `,
  styles: [`
    .kg-filters { display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px; }
    .kg-filters__row { display: flex; gap: 8px; }
    .kg-search { position: relative; flex: 1; max-width: 360px; }
    .kg-search__icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--kg-text-secondary); pointer-events: none; }
    .kg-search__input { padding-left: 36px; }
    .kg-btn--active { border-color: var(--kg-brand-500); background: var(--kg-brand-50); color: var(--kg-brand-700); }
    .kg-filter-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--kg-brand-500); margin-left: 2px; }
    .kg-filters__expanded {
      display: flex; gap: 16px; flex-wrap: wrap; padding: 16px;
      border-radius: var(--kg-radius-md); background: var(--kg-bg-secondary); border: 1px solid var(--kg-border);
    }
    .kg-filters__field { display: flex; flex-direction: column; gap: 6px; min-width: 180px; }
    .kg-filters__label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--kg-text-secondary); }
    .kg-input--upper { text-transform: uppercase; }

    .kg-table-wrap { overflow-x: auto; }
    .kg-table-link { color: var(--kg-text-primary); font-weight: 500; text-decoration: none; }
    .kg-table-link:hover { color: var(--kg-brand-600); }
    .kg-text-muted { color: var(--kg-text-secondary); }
    .kg-expiry-warning { display: flex; align-items: center; gap: 6px; color: #D97706; font-weight: 500; }
    .kg-dark .kg-expiry-warning { color: #FCD34D; }
    .kg-row-action {
      display: flex; align-items: center; justify-content: center;
      width: 32px; height: 32px; border-radius: 8px; color: var(--kg-text-secondary);
      text-decoration: none; transition: background-color 0.15s, color 0.15s;
    }
    .kg-row-action:hover { background: var(--kg-bg-muted); color: var(--kg-text-primary); }

    .kg-empty-icon { color: var(--kg-text-tertiary); margin: 0 auto 12px; display: block; }
    .kg-empty-title { font-weight: 500; color: var(--kg-text-primary); margin: 0; }
    .kg-empty-sub { font-size: 13px; color: var(--kg-text-secondary); margin: 4px 0 0; }

    .kg-skeleton-table { display: flex; flex-direction: column; gap: 12px; }
    .kg-skeleton-row-full { height: 40px; border-radius: 8px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class WorkerListComponent implements OnInit {
  readonly api = inject(WorkersApiService);
  private readonly route  = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly page       = signal(1);
  readonly pageSize   = signal(20);
  readonly searchTerm = signal('');
  readonly status     = signal<WorkerStatus | ''>('');
  readonly nationality = signal('');
  readonly showFilters = signal(false);

  private searchDebounce?: ReturnType<typeof setTimeout>;

  readonly workers = computed(() => this.api.workers()?.items ?? []);
  readonly hasActiveFilters = computed(() =>
    !!this.searchTerm() || !!this.status() || !!this.nationality()
  );

  readonly statuses = WORKER_STATUSES;
  readonly PlusIcon = Plus;
  readonly SearchIcon = Search;
  readonly SlidersIcon = SlidersHorizontal;
  readonly XIcon = X;
  readonly ArrowRightIcon = ArrowRight;
  readonly ClockIcon = Clock;
  readonly ShieldIcon = Shield;

  ngOnInit(): void {
    const qp = this.route.snapshot.queryParamMap;
    this.page.set(Number(qp.get('page')) || 1);
    this.searchTerm.set(qp.get('searchTerm') ?? '');
    this.status.set((qp.get('status') as WorkerStatus) ?? '');
    this.nationality.set(qp.get('nationality') ?? '');
    if (this.status() || this.nationality()) this.showFilters.set(true);

    this.fetch();
  }

  private fetch(): void {
    this.api.loadList({
      page: this.page(),
      pageSize: this.pageSize(),
      searchTerm: this.searchTerm() || undefined,
      status: this.status() || undefined,
      nationality: this.nationality() || undefined,
    }).subscribe();
  }

  private updateUrl(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        page: this.page() > 1 ? this.page() : null,
        searchTerm: this.searchTerm() || null,
        status: this.status() || null,
        nationality: this.nationality() || null,
      },
      queryParamsHandling: 'merge',
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.page.set(1);
    if (this.searchDebounce) clearTimeout(this.searchDebounce);
    this.searchDebounce = setTimeout(() => {
      this.updateUrl();
      this.fetch();
    }, 400);
  }

  onStatusChange(value: string): void {
    this.status.set(value as WorkerStatus | '');
    this.page.set(1);
    this.updateUrl();
    this.fetch();
  }

  onNationalityChange(value: string): void {
    this.nationality.set(value.toUpperCase());
    this.page.set(1);
    this.updateUrl();
    this.fetch();
  }

  onPageChange(page: number): void {
    this.page.set(page);
    this.updateUrl();
    this.fetch();
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.status.set('');
    this.nationality.set('');
    this.page.set(1);
    this.updateUrl();
    this.fetch();
  }

  isPassportWarning(expiry: string): boolean {
    const days = Math.round((new Date(expiry).getTime() - Date.now()) / 86_400_000);
    return days <= 90;
  }
}
