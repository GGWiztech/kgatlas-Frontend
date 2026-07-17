import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formats an ISO date string to "d MMM yyyy" e.g. "15 Jun 2025".
 * Usage: {{ worker.passportExpiry | kgDate }}
 */
@Pipe({ name: 'kgDate', standalone: true, pure: true })
export class KgDatePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '—';
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) return value;
      return date.toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
      });
    } catch {
      return value;
    }
  }
}

/**
 * Formats an ISO datetime string to "d MMM yyyy, h:mm a".
 * Usage: {{ document.createdAt | kgDateTime }}
 */
@Pipe({ name: 'kgDateTime', standalone: true, pure: true })
export class KgDateTimePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '—';
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) return value;
      return date.toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: 'numeric', minute: '2-digit',
      });
    } catch {
      return value;
    }
  }
}

/**
 * Returns the number of days until a given date (can be negative if in the past).
 * Usage: {{ permit.validUntil | kgDaysUntil }}
 */
@Pipe({ name: 'kgDaysUntil', standalone: true, pure: true })
export class KgDaysUntilPipe implements PipeTransform {
  transform(value: string | null | undefined): number | null {
    if (!value) return null;
    try {
      const date  = new Date(value);
      const today = new Date();
      date.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);
      return Math.round((date.getTime() - today.getTime()) / 86_400_000);
    } catch {
      return null;
    }
  }
}

/**
 * Formats a byte count into a human-readable size, e.g. "1.2 MB".
 * Usage: {{ document.sizeBytes | kgFileSize }}
 */
@Pipe({ name: 'kgFileSize', standalone: true, pure: true })
export class KgFileSizePipe implements PipeTransform {
  transform(bytes: number | null | undefined): string {
    if (bytes == null) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}

/**
 * Formats a permit/employment/medical status enum value into a human label.
 * Usage: {{ permit.permitType | kgEnumLabel }}
 */
@Pipe({ name: 'kgEnumLabel', standalone: true, pure: true })
export class KgEnumLabelPipe implements PipeTransform {
  private static readonly LABELS: Record<string, string> = {
    NewApplication: 'New Application',
    Renewal: 'Renewal',
    Replacement: 'Replacement',
    OnLeave: 'On Leave',
    UnderReview: 'Under Review',
    ConditionallyFit: 'Conditionally Fit',
    PreEmployment: 'Pre-Employment',
    PostIllness: 'Post-Illness',
    SpecialCircumstances: 'Special Circumstances',
    PendingEligibility: 'Pending Eligibility',
    InProgress: 'In Progress',
  };

  transform(value: string | null | undefined): string {
    if (!value) return '—';
    return KgEnumLabelPipe.LABELS[value] ?? value.replace(/([a-z])([A-Z])/g, '$1 $2');
  }
}
