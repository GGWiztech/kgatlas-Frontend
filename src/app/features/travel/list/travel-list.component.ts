import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule, Plane, Clock } from 'lucide-angular';

@Component({
  selector: 'kg-travel-list',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Travel</h1>
        <p class="kg-page-subtitle">Manage worker travel bookings and itineraries.</p>
      </div>
    </div>

    <div class="kg-coming-soon">
      <div class="kg-coming-soon__icon-wrap">
        <lucide-icon [img]="PlaneIcon" size="32" />
      </div>
      <h2 class="kg-coming-soon__title">Travel Module — Phase 3</h2>
      <p class="kg-coming-soon__body">
        This module covers outbound travel booking, flight and accommodation records,
        and departure tracking. It is planned for Phase 3 of the KG Atlas roadmap.
      </p>
      <div class="kg-coming-soon__features">
        @for (f of features; track f) {
          <div class="kg-coming-soon__feature">
            <lucide-icon [img]="ClockIcon" size="14" />
            {{ f }}
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .kg-coming-soon {
      border-radius: 12px; border: 1px dashed var(--kg-border);
      background: var(--kg-bg-secondary); padding: 48px 32px;
      text-align: center; max-width: 520px;
    }
    .kg-coming-soon__icon-wrap {
      width: 64px; height: 64px; border-radius: 16px; background: var(--kg-bg-muted);
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px; color: var(--kg-text-secondary);
    }
    .kg-coming-soon__title { font-size: 18px; font-weight: 700; color: var(--kg-text-primary); margin: 0 0 8px; }
    .kg-coming-soon__body { font-size: 13px; color: var(--kg-text-secondary); line-height: 1.7; margin: 0 0 20px; }
    .kg-coming-soon__features { display: flex; flex-direction: column; gap: 8px; text-align: left; display: inline-flex; }
    .kg-coming-soon__feature { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--kg-text-secondary); }
  `],
})
export class TravelListComponent {
  readonly PlaneIcon = Plane;
  readonly ClockIcon = Clock;
  readonly features = [
    'Outbound flight booking records',
    'Hotel and accommodation tracking',
    'Departure confirmation workflow',
    'Integration with renewal pipeline',
  ];
}
