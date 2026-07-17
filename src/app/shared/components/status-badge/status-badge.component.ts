import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';

interface StatusConfig {
  label: string;
  bg: string;
  text: string;
}

const STATUS_CONFIG: Record<string, StatusConfig> = {
  // Worker statuses
  Pending:      { label: 'Pending',      bg: '#FEF3C7', text: '#92400E' },
  Active:       { label: 'Active',       bg: '#D1FAE5', text: '#065F46' },
  OnLeave:      { label: 'On Leave',     bg: '#FFEDD5', text: '#9A3412' },
  Suspended:    { label: 'Suspended',    bg: '#FFEDD5', text: '#9A3412' },
  Terminated:   { label: 'Terminated',   bg: '#F3F4F6', text: '#374151' },
  // Permit statuses
  Draft:        { label: 'Draft',        bg: '#EDE9FE', text: '#5B21B6' },
  Submitted:    { label: 'Submitted',    bg: '#DBEAFE', text: '#1E40AF' },
  UnderReview:  { label: 'Under Review', bg: '#FEF3C7', text: '#92400E' },
  Approved:     { label: 'Approved',     bg: '#D1FAE5', text: '#065F46' },
  Expired:      { label: 'Expired',      bg: '#F3F4F6', text: '#374151' },
  Revoked:      { label: 'Revoked',      bg: '#FEE2E2', text: '#991B1B' },
  Rejected:     { label: 'Rejected',     bg: '#FEE2E2', text: '#991B1B' },
  // Medical
  Fit:              { label: 'Fit',         bg: '#D1FAE5', text: '#065F46' },
  Unfit:            { label: 'Unfit',       bg: '#FEE2E2', text: '#991B1B' },
  ConditionallyFit: { label: 'Conditional', bg: '#FEF3C7', text: '#92400E' },
  // Employment
  Completed:    { label: 'Completed',    bg: '#D1FAE5', text: '#065F46' },
  // Renewal
  PendingEligibility: { label: 'Pending Eligibility', bg: '#F3F4F6', text: '#374151' },
  Initiated:    { label: 'Initiated',    bg: '#DBEAFE', text: '#1E40AF' },
  InProgress:   { label: 'In Progress',  bg: '#FEF3C7', text: '#92400E' },
};

@Component({
  selector: 'kg-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="kg-status-badge"
      [class.kg-status-badge--sm]="size() === 'sm'"
      [class.kg-status-badge--lg]="size() === 'lg'"
      [style.background]="config().bg"
      [style.color]="config().text"
    >
      {{ config().label }}
    </span>
  `,
  styles: [`
    .kg-status-badge {
      display: inline-flex;
      align-items: center;
      border-radius: 9999px;
      font-weight: 500;
      font-size: 12px;
      padding: 2px 10px;
      line-height: 1.4;
      white-space: nowrap;
    }
    .kg-status-badge--sm { font-size: 10px; padding: 1px 8px; }
    .kg-status-badge--lg { font-size: 13px; padding: 4px 12px; }
  `],
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();
  readonly size   = input<'sm' | 'md' | 'lg'>('md');

  readonly config = computed<StatusConfig>(
    () => STATUS_CONFIG[this.status()] ?? { label: this.status(), bg: '#F3F4F6', text: '#6B7280' }
  );
}
