import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { LucideAngularModule, Plus, Briefcase } from 'lucide-angular';
import { FormsModule } from '@angular/forms';
import { EmploymentApiService } from '../../../core/api/employment-api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { KgDatePipe } from '../../../shared/pipes/date.pipes';

@Component({
  selector: 'kg-employment-list',
  standalone: true,
  imports: [RouterLink, FormsModule, LucideAngularModule, StatusBadgeComponent, PaginationComponent, KgDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Employment</h1>
        <p class="kg-page-subtitle">{{ api.totalCount() }} employment case{{ api.totalCount() !== 1 ? 's' : '' }}</p>
      </div>
      <a routerLink="/employment/new" class="kg-btn kg-btn--primary">
        <lucide-icon [img]="PlusIcon" size="16" />Open case
      </a>
    </div>

    @if (api.loading()) {
      <div class="kg-skeleton-table">
        @for (i of [1,2,3,4,5]; track i) { <div class="kg-skeleton-row"></div> }
      </div>
    } @else if (!api.cases()?.items?.length) {
      <div class="kg-empty-state kg-card">
        <lucide-icon [img]="BriefcaseIcon" size="40" class="kg-empty-state__icon" />
        <p class="kg-empty-state__title">No employment cases</p>
        <p class="kg-empty-state__sub">Open a case to link a worker to an employer.</p>
      </div>
    } @else {
      <div class="kg-card kg-table-wrapper">
        <table class="kg-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Worker</th>
              <th>Employer</th>
              <th>Role</th>
              <th>Start date</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (ec of api.cases()!.items; track ec.id) {
              <tr>
                <td><span class="kg-badge-ref">{{ ec.caseReference }}</span></td>
                <td>
                  <a [routerLink]="['/workers', ec.workerId]" class="kg-table-link">{{ ec.workerFullName }}</a>
                </td>
                <td class="kg-td-main">{{ ec.companyName }}</td>
                <td class="kg-td-muted">{{ ec.jobTitle }}</td>
                <td class="kg-td-muted">{{ ec.startDate | kgDate }}</td>
                <td><kg-status-badge [status]="ec.status" /></td>
                <td>
                  <a [routerLink]="['/employment', ec.id]" class="kg-table-action">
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
        [totalPages]="api.cases()!.totalPages"
        [totalCount]="api.totalCount()"
        [pageSize]="20"
        (pageChange)="onPage($event)"
      />
    }
  `,
  styles: [`
    .kg-table-wrapper { overflow: hidden; }
    .kg-table-link { font-weight: 500; color: var(--kg-text-primary); text-decoration: none; }
    .kg-table-link:hover { color: var(--kg-brand-500); }
    .kg-td-main { font-size: 13px; color: var(--kg-text-primary); }
    .kg-td-muted { font-size: 13px; color: var(--kg-text-secondary); }
    .kg-table-action {
      display: flex; align-items: center; justify-content: center;
      width: 32px; height: 32px; border-radius: 8px;
      color: var(--kg-text-secondary); text-decoration: none;
    }
    .kg-table-action:hover { background: var(--kg-bg-muted); color: var(--kg-text-primary); }
    .kg-skeleton-table { display: flex; flex-direction: column; gap: 8px; border-radius: 12px; overflow: hidden; }
    .kg-skeleton-row { height: 52px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    .kg-empty-state { padding: 48px; text-align: center; }
    .kg-empty-state__icon { color: var(--kg-text-secondary); margin: 0 auto 12px; display: block; }
    .kg-empty-state__title { font-size: 15px; font-weight: 600; color: var(--kg-text-primary); margin: 0 0 4px; }
    .kg-empty-state__sub { font-size: 13px; color: var(--kg-text-secondary); margin: 0; }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class EmploymentListComponent implements OnInit {
  readonly api = inject(EmploymentApiService);
  private readonly router = inject(Router);
  private readonly route  = inject(ActivatedRoute);
  readonly currentPage = signal(1);
  readonly PlusIcon      = Plus;
  readonly BriefcaseIcon = Briefcase;

  ngOnInit(): void {
    this.currentPage.set(Number(this.route.snapshot.queryParamMap.get('page')) || 1);
    this.load();
  }

  onPage(page: number): void {
    this.currentPage.set(page);
    void this.router.navigate([], { queryParams: { page }, queryParamsHandling: 'merge' });
    this.load();
  }

  private load(): void {
    this.api.loadList({ page: this.currentPage(), pageSize: 20 }).subscribe();
  }
}
