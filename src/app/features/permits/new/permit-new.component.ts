import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, ArrowLeft, Loader2 } from 'lucide-angular';
import { PermitsApiService } from '../../../core/api/permits-api.service';
import { NotificationService } from '../../../core/signals/notification.service';
import type { PermitType } from '../../../core/models/models';

@Component({
  selector: 'kg-permit-new',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-breadcrumb">
      <a routerLink="/permits" class="kg-breadcrumb__link">
        <lucide-icon [img]="ArrowLeftIcon" size="16" />
        Permits
      </a>
      <span class="kg-breadcrumb__sep">/</span>
      <span class="kg-breadcrumb__current">New application</span>
    </div>

    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Create permit application</h1>
        <p class="kg-page-subtitle">This submits a new permit via POST /api/v1/permits.</p>
      </div>
    </div>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="kg-card kg-form">
      <div class="kg-card__body">
        <div class="kg-field">
          <label class="kg-label">Worker ID<span class="kg-label__required">*</span></label>
          <input class="kg-input" formControlName="workerId" placeholder="worker-123" [class.kg-input--error]="invalid('workerId')" />
          @if (invalid('workerId')) {
            <p class="kg-field-error">Worker ID is required</p>
          }
        </div>

        <div class="kg-field">
          <label class="kg-label">Employment Case ID<span class="kg-label__required">*</span></label>
          <input class="kg-input" formControlName="employmentCaseId" placeholder="employment-456" [class.kg-input--error]="invalid('employmentCaseId')" />
          @if (invalid('employmentCaseId')) {
            <p class="kg-field-error">Employment Case ID is required</p>
          }
        </div>

        <div class="kg-field">
          <label class="kg-label">Permit Type</label>
          <select class="kg-select" formControlName="permitType">
            @for (opt of permitTypes; track opt.value) {
              <option [value]="opt.value">{{ opt.label }}</option>
            }
          </select>
        </div>
      </div>

      <div class="kg-form__actions">
        <a routerLink="/permits" class="kg-btn kg-btn--secondary kg-flex-1">Cancel</a>
        <button type="submit" class="kg-btn kg-btn--primary kg-flex-1" [disabled]="api.saving()">
          @if (api.saving()) {
            <lucide-icon [img]="Loader2Icon" size="16" class="kg-spin" />
            Creating...
          } @else {
            Create permit
          }
        </button>
      </div>
    </form>
  `,
  styles: [`
    .kg-breadcrumb { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
    .kg-breadcrumb__link { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--kg-text-secondary); text-decoration: none; }
    .kg-breadcrumb__link:hover { color: var(--kg-text-primary); }
    .kg-breadcrumb__sep { color: var(--kg-border); }
    .kg-breadcrumb__current { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); }

    .kg-form { max-width: 640px; }
    .kg-card__body { display: flex; flex-direction: column; gap: 16px; }
    .kg-field { display: flex; flex-direction: column; gap: 6px; }

    .kg-label { font-size: 12px; color: var(--kg-text-secondary); font-weight: 500; }
    .kg-label__required { color: #DC2626; margin-left: 2px; }
    .kg-field-error { font-size: 12px; color: #DC2626; margin: 0; }
    .kg-input--error { border-color: #FCA5A5; }

    .kg-form__actions {
      display: flex; gap: 12px; padding: 16px 20px;
      border-top: 1px solid var(--kg-border);
    }
    .kg-flex-1 { flex: 1; }
    .kg-spin { animation: kg-spin 1s linear infinite; }
    @keyframes kg-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  `],
})
export class PermitNewComponent {
  readonly api = inject(PermitsApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly notification = inject(NotificationService);

  readonly permitTypes: { value: PermitType; label: string }[] = [
    { value: 'NewApplication', label: 'New Application' },
    { value: 'Renewal', label: 'Renewal' },
    { value: 'Replacement', label: 'Replacement' },
  ];

  readonly ArrowLeftIcon = ArrowLeft;
  readonly Loader2Icon = Loader2;

  readonly form = this.fb.nonNullable.group({
    workerId: ['', Validators.required],
    employmentCaseId: ['', Validators.required],
    permitType: this.fb.nonNullable.control<PermitType>('NewApplication'),
  });

  constructor() {
    const workerId = this.route.snapshot.queryParamMap.get('workerId');
    if (workerId) {
      this.form.patchValue({ workerId });
    }
  }

  invalid(name: 'workerId' | 'employmentCaseId'): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.api.create(this.form.getRawValue()).subscribe({
      next: ({ permitId }) => {
        this.notification.success('Permit application created.');
        void this.router.navigate(['/permits', permitId]);
      },
      error: (err) => {
        this.notification.error(err.detail ?? 'Failed to create permit application.');
      },
    });
  }
}
