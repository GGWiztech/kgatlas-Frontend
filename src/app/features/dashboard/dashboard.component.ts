import { Component, inject, signal, computed, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, AlertTriangle, ArrowRight, TrendingUp, Users, FileText, Clock } from 'lucide-angular';
import { WorkersApiService } from '../../core/api/workers-api.service';
import { PermitsApiService } from '../../core/api/permits-api.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { KgDatePipe, KgDaysUntilPipe } from '../../shared/pipes/date.pipes';
import type { WorkerSummary } from '../../core/models/models';

interface StatCard {
  label: string;
  value: number;
  href: string;
  icon: typeof Users;
  variant: 'blue' | 'green' | 'amber';
}

@Component({
  selector: 'kg-dashboard',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, StatusBadgeComponent, KgDatePipe, KgDaysUntilPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-dashboard">
      <div class="kg-page-header">
        <div>
          <h1 class="kg-page-title">Dashboard</h1>
          <p class="kg-page-subtitle">Overview of your workforce and permit status</p>
        </div>
      </div>

      <!-- Expiring permits banner -->
      @if (expiringPermits().length > 0) {
        <div class="kg-banner">
          <div class="kg-banner__header">
            <lucide-icon [img]="AlertTriangleIcon" size="20" class="kg-banner__icon" />
            <p class="kg-banner__title">
              {{ expiringPermits().length }} permit{{ expiringPermits().length !== 1 ? 's' : '' }} eligible for renewal
            </p>
            <a routerLink="/permits" [queryParams]="{ expiringWithin60Days: true }" class="kg-banner__link">
              View all <lucide-icon [img]="ArrowRightIcon" size="14" />
            </a>
          </div>
          <div class="kg-banner__items">
            @for (permit of expiringPermits().slice(0, 3); track permit.id) {
              <div class="kg-banner__item">
                <div>
                  <div class="kg-banner__item-row">
                    <span class="kg-banner__item-name">{{ permit.workerFullName }}</span>
                    <span class="kg-mono kg-banner__item-ref">{{ permit.permitReference }}</span>
                  </div>
                  @if (permit.validUntil) {
                    <p class="kg-banner__item-sub">
                      Expires {{ permit.validUntil | kgDate }}
                      @if (permit.daysUntilExpiry !== null) {
                        · {{ permit.daysUntilExpiry }}d remaining
                      }
                    </p>
                  }
                </div>
                <a [routerLink]="['/permits', permit.id]" class="kg-banner__view">
                  View <lucide-icon [img]="ArrowRightIcon" size="12" />
                </a>
              </div>
            }
          </div>
        </div>
      }

      <!-- Stat cards -->
      <div class="kg-stats">
        @for (stat of stats(); track stat.label) {
          <a [routerLink]="stat.href" [queryParams]="stat.queryParams" class="kg-stat" [class]="'kg-stat--' + stat.variant">
            <div class="kg-stat__header">
              <p class="kg-stat__label">{{ stat.label }}</p>
              <lucide-icon [img]="ArrowRightIcon" size="16" class="kg-stat__arrow" />
            </div>
            <div class="kg-stat__value-row">
              <span class="kg-stat__value">{{ stat.value }}</span>
              <lucide-icon [img]="TrendingUpIcon" size="16" class="kg-stat__trend" />
            </div>
          </a>
        }
      </div>

      <!-- Recent workers -->
      <div class="kg-card">
        <div class="kg-card__header">
          <span class="kg-card__title">Recently Registered Workers</span>
          <a routerLink="/workers" class="kg-card__link">View all</a>
        </div>

        @if (loadingWorkers()) {
          <div class="kg-card__body kg-skeleton-list">
            @for (i of [1,2,3]; track i) {
              <div class="kg-skeleton-row">
                <div class="kg-skeleton-avatar"></div>
                <div class="kg-skeleton-text">
                  <div class="kg-skeleton-line kg-skeleton-line--wide"></div>
                  <div class="kg-skeleton-line kg-skeleton-line--narrow"></div>
                </div>
              </div>
            }
          </div>
        } @else if (recentWorkers().length === 0) {
          <div class="kg-empty-state">No workers registered yet.</div>
        } @else {
          <div class="kg-recent-list">
            @for (worker of recentWorkers(); track worker.id) {
              <a [routerLink]="['/workers', worker.id]" class="kg-recent-item">
                <div class="kg-recent-avatar">{{ worker.fullName.charAt(0).toUpperCase() }}</div>
                <div class="kg-recent-info">
                  <p class="kg-recent-name">{{ worker.fullName }}</p>
                  <p class="kg-recent-meta">
                    {{ worker.workerReference }} · {{ worker.nationality }} · {{ worker.createdAt | kgDate }}
                  </p>
                </div>
                <kg-status-badge [status]="worker.status" size="sm" />
              </a>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .kg-dashboard { display: flex; flex-direction: column; gap: 24px; }

    /* Banner */
    .kg-banner {
      border: 1px solid #FDE68A; background: #FFFBEB; border-radius: var(--kg-radius-lg);
      overflow: hidden;
    }
    .kg-dark .kg-banner { border-color: rgba(245,158,11,0.3); background: rgba(245,158,11,0.08); }
    .kg-banner__header {
      display: flex; align-items: center; gap: 12px; padding: 12px 20px;
      border-bottom: 1px solid #FDE68A;
    }
    .kg-dark .kg-banner__header { border-color: rgba(245,158,11,0.2); }
    .kg-banner__icon { color: #F59E0B; flex-shrink: 0; }
    .kg-banner__title { font-size: 13px; font-weight: 600; color: #92400E; flex: 1; }
    .kg-dark .kg-banner__title { color: #FCD34D; }
    .kg-banner__link {
      font-size: 12px; font-weight: 500; color: #B45309; text-decoration: none;
      display: flex; align-items: center; gap: 4px;
    }
    .kg-banner__link:hover { text-decoration: underline; }
    .kg-banner__items { display: flex; flex-direction: column; }
    .kg-banner__item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 20px; border-bottom: 1px solid rgba(253,230,138,0.4);
      transition: background-color 0.15s;
    }
    .kg-banner__item:last-child { border-bottom: none; }
    .kg-banner__item:hover { background: rgba(253,230,138,0.3); }
    .kg-banner__item-row { display: flex; align-items: center; gap: 8px; }
    .kg-banner__item-name { font-size: 13px; font-weight: 500; color: #78350F; }
    .kg-dark .kg-banner__item-name { color: #FDE68A; }
    .kg-banner__item-ref { font-size: 11px; color: #B45309; }
    .kg-banner__item-sub { font-size: 12px; color: #B45309; margin: 2px 0 0; }
    .kg-banner__view {
      font-size: 12px; font-weight: 500; color: #B45309; text-decoration: none;
      display: flex; align-items: center; gap: 4px; flex-shrink: 0; margin-left: 16px;
    }
    .kg-banner__view:hover { text-decoration: underline; }

    /* Stat cards */
    .kg-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
    .kg-stat {
      border-radius: var(--kg-radius-lg); border: 1px solid; padding: 20px;
      text-decoration: none; transition: transform 0.15s, box-shadow 0.15s;
      display: flex; flex-direction: column; gap: 12px;
    }
    .kg-stat:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.06); }
    .kg-stat--blue  { background: var(--kg-brand-50); border-color: var(--kg-brand-200); color: var(--kg-brand-700); }
    .kg-stat--green { background: #ECFDF5; border-color: #A7F3D0; color: #065F46; }
    .kg-stat--amber { background: #FFFBEB; border-color: #FDE68A; color: #92400E; }
    .kg-stat__header { display: flex; align-items: center; justify-content: space-between; }
    .kg-stat__label { font-size: 13px; font-weight: 500; opacity: 0.8; margin: 0; }
    .kg-stat__arrow { opacity: 0; transition: opacity 0.15s; }
    .kg-stat:hover .kg-stat__arrow { opacity: 0.6; }
    .kg-stat__value-row { display: flex; align-items: flex-end; gap: 8px; }
    .kg-stat__value { font-size: 36px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; }
    .kg-stat__trend { opacity: 0.4; margin-bottom: 4px; }

    /* Recent list */
    .kg-recent-list { display: flex; flex-direction: column; }
    .kg-recent-item {
      display: flex; align-items: center; gap: 12px; padding: 14px 20px;
      text-decoration: none; border-bottom: 1px solid var(--kg-border);
      transition: background-color 0.15s;
    }
    .kg-recent-item:last-child { border-bottom: none; }
    .kg-recent-item:hover { background: var(--kg-bg-secondary); }
    .kg-recent-avatar {
      width: 36px; height: 36px; border-radius: 50%; background: var(--kg-brand-900);
      color: white; display: flex; align-items: center; justify-content: center;
      font-size: 14px; font-weight: 600; flex-shrink: 0;
    }
    .kg-recent-info { flex: 1; min-width: 0; }
    .kg-recent-name {
      font-size: 13px; font-weight: 500; color: var(--kg-text-primary); margin: 0;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .kg-recent-meta { font-size: 12px; color: var(--kg-text-secondary); margin: 2px 0 0; }
    .kg-card__link { font-size: 12px; color: var(--kg-brand-600); text-decoration: none; }
    .kg-card__link:hover { text-decoration: underline; }

    /* Skeletons */
    .kg-skeleton-list { display: flex; flex-direction: column; gap: 16px; }
    .kg-skeleton-row { display: flex; align-items: center; gap: 12px; }
    .kg-skeleton-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    .kg-skeleton-text { flex: 1; display: flex; flex-direction: column; gap: 6px; }
    .kg-skeleton-line { height: 12px; border-radius: 4px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    .kg-skeleton-line--wide { width: 140px; }
    .kg-skeleton-line--narrow { width: 90px; }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class DashboardComponent implements OnInit {
  private readonly workersApi = inject(WorkersApiService);
  private readonly permitsApi = inject(PermitsApiService);

  readonly loadingWorkers = signal(true);
  readonly recentWorkers  = signal<WorkerSummary[]>([]);

  readonly expiringPermits = this.permitsApi.expiring;

  readonly stats = computed<(StatCard & { queryParams?: Record<string, unknown> })[]>(() => {
    const expiringCount = this.expiringPermits().length;
    return [
      { label: 'Total Workers',  value: this.workersApi.totalCount(), href: '/workers', icon: Users,   variant: 'blue' },
      { label: 'Active Permits', value: this.permitsApi.totalCount(), href: '/permits', icon: FileText, variant: 'green' },
      {
        label: 'Expiring (60 days)', value: expiringCount, href: '/permits', icon: Clock,
        variant: expiringCount > 0 ? 'amber' : 'green',
        queryParams: { expiringWithin60Days: true },
      },
    ];
  });

  readonly AlertTriangleIcon = AlertTriangle;
  readonly ArrowRightIcon    = ArrowRight;
  readonly TrendingUpIcon    = TrendingUp;

  ngOnInit(): void {
    // Total worker count
    this.workersApi.loadList({ pageSize: 1 }).subscribe();

    // Total permit count
    this.permitsApi.loadList({ pageSize: 1 }).subscribe();

    // Expiring permits (60 days)
    this.permitsApi.loadExpiring(60).subscribe();

    // Recent workers
    this.loadingWorkers.set(true);
    this.workersApi.loadList({ pageSize: 5, sortBy: 'created', descending: true }).subscribe({
      next: (data) => {
        this.recentWorkers.set(data.items);
        this.loadingWorkers.set(false);
      },
      error: () => this.loadingWorkers.set(false),
    });
  }
}
