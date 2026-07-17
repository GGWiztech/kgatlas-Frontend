// ─── Medical List ─────────────────────────────────────────────────────────────
import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Plus, Stethoscope, AlertTriangle } from 'lucide-angular';
import { MedicalApiService } from '../../../core/api/medical-api.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { KgDatePipe } from '../../../shared/pipes/date.pipes';

@Component({
  selector: 'kg-medical-list',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, StatusBadgeComponent, KgDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Medical Examinations</h1>
        <p class="kg-page-subtitle">Metadata tracking only — no files stored in this system.</p>
      </div>
      <a routerLink="/medical/record" class="kg-btn kg-btn--primary">
        <lucide-icon [img]="PlusIcon" size="16" />Record exam
      </a>
    </div>

    <!-- No-storage banner -->
    <div class="kg-no-storage-banner">
      <lucide-icon [img]="AlertTriangleIcon" size="18" class="kg-banner__icon" />
      <div>
        <p class="kg-banner__title">Medical certificates cannot be uploaded</p>
        <p class="kg-banner__body">
          Medical certificates must never be stored. Record examination metadata here;
          use the <a routerLink="/documents" class="kg-banner__link">Documents</a> module for other paperwork.
        </p>
      </div>
    </div>

    <p class="kg-hint">Select a worker from the <a routerLink="/workers" class="kg-link">Workers</a> page to view their medical records.</p>
  `,
  styles: [`
    .kg-no-storage-banner {
      display: flex; align-items: flex-start; gap: 12px; border-radius: 10px;
      border: 1px solid #FDE68A; background: #FFFBEB; padding: 14px 16px; margin-bottom: 16px;
    }
    .kg-banner__icon { color: #D97706; flex-shrink: 0; margin-top: 1px; }
    .kg-banner__title { font-size: 13px; font-weight: 600; color: #92400E; margin: 0 0 4px; }
    .kg-banner__body { font-size: 12px; color: #92400E; margin: 0; line-height: 1.6; }
    .kg-banner__link { color: #92400E; font-weight: 500; }
    .kg-hint { font-size: 13px; color: var(--kg-text-secondary); margin: 0; }
    .kg-link { color: var(--kg-brand-500); font-weight: 500; }
  `],
})
export class MedicalListComponent {
  readonly PlusIcon          = Plus;
  readonly AlertTriangleIcon = AlertTriangle;
}
export { MedicalListComponent as default };
