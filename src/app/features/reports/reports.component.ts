import {
  Component, inject, signal, computed, OnInit, ChangeDetectionStrategy,
} from '@angular/core';
import {
  LucideAngularModule, BarChart3, Download, Calendar, Users, FileText, RefreshCw
} from 'lucide-angular';
import { PermitsApiService } from '../../core/api/permits-api.service';
import { KgDatePipe } from '../../shared/pipes/date.pipes';

interface ReportCard {
  icon: any; // Lucide icon typee
  title: string;
  description: string;
  colorClass: string;
}

@Component({
  selector: 'kg-reports',
  standalone: true,
  imports: [LucideAngularModule, KgDatePipe,],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Reports</h1>
        <p class="kg-page-subtitle">Generate and export operational reports for your workforce.</p>
      </div>
    </div>

    <!-- Quick export cards -->
    <div class="kg-report-grid">
      @for (card of reportCards; track card.title) {
        <button class="kg-report-card" [class]="card.colorClass">
          <lucide-icon [img]="card.icon" size="24" />
          <div class="kg-report-card__body">
            <p class="kg-report-card__title">{{ card.title }}</p>
            <p class="kg-report-card__desc">{{ card.description }}</p>
          </div>
          <div class="kg-report-card__export">
            <lucide-icon [img]="DownloadIcon" size="14" />
            Export
          </div>
        </button>
      }
    </div>

    <!-- Permit expiry table -->
    <div class="kg-card">
      <div class="kg-card__header">
        <span class="kg-card__title">
          <lucide-icon [img]="CalendarIcon" size="16" />
          Permits Expiring Within 60 Days
          @if (!api.loading()) {
            <span class="kg-count-pill">{{ api.expiringCount() }}</span>
          }
        </span>
        <button class="kg-export-btn">
          <lucide-icon [img]="DownloadIcon" size="14" />
          Export CSV
        </button>
      </div>

      @if (api.loading()) {
        <div class="kg-card__body kg-skeleton-list">
          @for (i of [1,2,3]; track i) { <div class="kg-skeleton-row"></div> }
        </div>
      } @else if (api.expiring().length === 0) {
        <div class="kg-empty-state">
          <p>No permits expiring within 60 days.</p>
        </div>
      } @else {
        <div class="kg-table-wrapper">
          <table class="kg-table">
            <thead>
              <tr>
                <th>Worker</th>
                <th>Permit No.</th>
                <th>Expires</th>
                <th>Days Left</th>
                <th>Renewal</th>
              </tr>
            </thead>
            <tbody>
              @for (permit of api.expiring(); track permit.id) {
                <tr>
                  <td class="kg-td-main">{{ permit.workerFullName }}</td>
                  <td class="kg-mono-sm">{{ permit.permitNumber ?? '—' }}</td>
                  <td class="kg-td-muted">{{ permit.validUntil | kgDate }}</td>
                  <td>
                    <span class="kg-days-badge"
                      [class.kg-days-badge--danger]="permit.daysUntilExpiry !== null && permit.daysUntilExpiry <= 30">
                      {{ permit.daysUntilExpiry }}d
                    </span>
                  </td>
                  <td>
                    @if (permit.isEligibleForRenewal) {
                      <span class="kg-eligible-pill">Eligible</span>
                    } @else {
                      <span class="kg-td-muted">—</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .kg-report-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px; margin-bottom: 24px;
    }
    .kg-report-card {
      border-radius: 12px; border: 1px solid; padding: 20px;
      text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 12px;
      transition: transform 0.12s, box-shadow 0.12s; background: transparent;
    }
    .kg-report-card:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
    .kg-report-card--blue   { border-color: #BFDBFE; background: #EFF6FF; color: #1E40AF; }
    .kg-report-card--amber  { border-color: #FDE68A; background: #FFFBEB; color: #92400E; }
    .kg-report-card--green  { border-color: #A7F3D0; background: #ECFDF5; color: #065F46; }
    .kg-report-card--purple { border-color: #DDD6FE; background: #F5F3FF; color: #5B21B6; }
    .kg-report-card__body { flex: 1; }
    .kg-report-card__title { font-size: 13px; font-weight: 600; margin: 0 0 4px; }
    .kg-report-card__desc  { font-size: 12px; opacity: 0.75; margin: 0; line-height: 1.5; }
    .kg-report-card__export { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; opacity: 0.8; }

    .kg-count-pill {
      background: #FEF3C7; color: #92400E; border-radius: 9999px;
      padding: 2px 8px; font-size: 11px; font-weight: 600; margin-left: 4px;
    }
    .kg-export-btn {
      display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500;
      color: var(--kg-brand-500); background: transparent; border: none; cursor: pointer;
    }
    .kg-export-btn:hover { text-decoration: underline; }

    .kg-table-wrapper { overflow-x: auto; }
    .kg-td-main  { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); }
    .kg-td-muted { font-size: 13px; color: var(--kg-text-secondary); }
    .kg-mono-sm  { font-family: monospace; font-size: 12px; color: var(--kg-text-primary); }
    .kg-days-badge {
      display: inline-flex; font-size: 11px; font-weight: 600;
      background: #FEF3C7; color: #92400E; border-radius: 9999px; padding: 2px 8px;
    }
    .kg-days-badge--danger { background: #FEE2E2; color: #991B1B; }
    .kg-eligible-pill {
      font-size: 12px; font-weight: 500; color: #065F46;
    }

    .kg-skeleton-list { display: flex; flex-direction: column; gap: 8px; }
    .kg-skeleton-row { height: 40px; border-radius: 8px; background: var(--kg-bg-muted); animation: kg-pulse 1.5s ease-in-out infinite; }
    .kg-empty-state { padding: 32px; text-align: center; font-size: 13px; color: var(--kg-text-secondary); }
    @keyframes kg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
  `],
})
export class ReportsComponent implements OnInit {
  readonly api = inject(PermitsApiService);

  readonly BarChart3Icon = BarChart3;
  readonly DownloadIcon  = Download;
  readonly CalendarIcon  = Calendar;
  readonly UsersIcon     = Users;
  readonly FileTextIcon  = FileText;
  readonly RefreshCwIcon = RefreshCw;

  readonly reportCards: ReportCard[] = [
    { icon: Users,      title: 'Worker Status Report',  description: 'Active, suspended, and terminated workers', colorClass: 'kg-report-card kg-report-card--blue'   },
    { icon: FileText,   title: 'Permit Expiry Report',   description: 'Permits expiring in the next 90 days',      colorClass: 'kg-report-card kg-report-card--amber'  },
    { icon: RefreshCw,  title: 'Renewal Pipeline',       description: 'Permits awaiting or in renewal process',    colorClass: 'kg-report-card kg-report-card--green'  },
    { icon: BarChart3,  title: 'Nationality Summary',    description: 'Worker breakdown by nationality',           colorClass: 'kg-report-card kg-report-card--purple' },
  ];

  ngOnInit(): void {
    this.api.loadExpiring(60).subscribe();
  }
}
