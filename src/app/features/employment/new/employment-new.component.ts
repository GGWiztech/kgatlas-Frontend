import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, ArrowLeft, Loader2 } from 'lucide-angular';
import { EmploymentApiService } from '../../../core/api/employment-api.service';
import { NotificationService } from '../../../core/signals/notification.service';

@Component({
  selector: 'kg-employment-new',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-breadcrumb">
      <a routerLink="/employment" class="kg-breadcrumb__link">
        <lucide-icon [img]="ArrowLeftIcon" size="16" />Employment
      </a>
      <span class="kg-breadcrumb__sep">/</span>
      <span class="kg-breadcrumb__current">Open case</span>
    </div>

    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Open employment case</h1>
        <p class="kg-page-subtitle">Creates a new case via POST /api/v1/employment.</p>
      </div>
    </div>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="kg-card kg-form">
      <div class="kg-card__body">
        <div class="kg-grid-2">
          <div class="kg-field">
            <label class="kg-label">Worker ID<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="workerId" placeholder="worker-123" />
          </div>
          <div class="kg-field">
            <label class="kg-label">Start Date<span class="kg-label__required">*</span></label>
            <input type="date" class="kg-input" formControlName="startDate" />
          </div>
        </div>

        <div class="kg-grid-2">
          <div class="kg-field">
            <label class="kg-label">Company Name<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="companyName" />
          </div>
          <div class="kg-field">
            <label class="kg-label">Company Registration Number<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="companyRegistrationNumber" />
          </div>
        </div>

        <div class="kg-grid-2">
          <div class="kg-field">
            <label class="kg-label">Industry<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="industry" />
          </div>
          <div class="kg-field">
            <label class="kg-label">Work Location<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="workLocation" />
          </div>
        </div>

        <div class="kg-grid-2">
          <div class="kg-field">
            <label class="kg-label">Job Title<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="jobTitle" />
          </div>
          <div class="kg-field">
            <label class="kg-label">Job Category<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="jobCategory" />
          </div>
        </div>

        <div class="kg-grid-2">
          <div class="kg-field">
            <label class="kg-label">Monthly Salary<span class="kg-label__required">*</span></label>
            <input type="number" min="0" step="0.01" class="kg-input" formControlName="monthlySalary" />
          </div>
          <div class="kg-field">
            <label class="kg-label">Salary Currency<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="salaryCurrency" />
          </div>
        </div>

        <div class="kg-grid-2">
          <div class="kg-field">
            <label class="kg-label">Contact Email<span class="kg-label__required">*</span></label>
            <input type="email" class="kg-input" formControlName="contactEmail" />
          </div>
          <div class="kg-field">
            <label class="kg-label">Contact Phone<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="contactPhone" />
          </div>
        </div>

        <div class="kg-grid-2">
          <div class="kg-field">
            <label class="kg-label">Address Line 1<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="registeredAddressLine1" />
          </div>
          <div class="kg-field">
            <label class="kg-label">City<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="registeredAddressCity" />
          </div>
        </div>

        <div class="kg-grid-2">
          <div class="kg-field">
            <label class="kg-label">Postal Code<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="registeredAddressPostalCode" />
          </div>
          <div class="kg-field">
            <label class="kg-label">Country<span class="kg-label__required">*</span></label>
            <input class="kg-input" formControlName="registeredAddressCountry" />
          </div>
        </div>
      </div>

      <div class="kg-form__actions">
        <a routerLink="/employment" class="kg-btn kg-btn--secondary kg-flex-1">Cancel</a>
        <button type="submit" class="kg-btn kg-btn--primary kg-flex-1" [disabled]="api.saving()">
          @if (api.saving()) {
            <lucide-icon [img]="Loader2Icon" size="16" class="kg-spin" />
            Opening...
          } @else {
            Open case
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

    .kg-form { max-width: 900px; }
    .kg-card__body { display: flex; flex-direction: column; gap: 16px; }
    .kg-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 700px) { .kg-grid-2 { grid-template-columns: 1fr; } }

    .kg-field { display: flex; flex-direction: column; gap: 6px; }
    .kg-label { font-size: 12px; color: var(--kg-text-secondary); font-weight: 500; }
    .kg-label__required { color: #DC2626; margin-left: 2px; }

    .kg-form__actions {
      display: flex; gap: 12px; padding: 16px 20px;
      border-top: 1px solid var(--kg-border);
    }
    .kg-flex-1 { flex: 1; }
    .kg-spin { animation: kg-spin 1s linear infinite; }
    @keyframes kg-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  `],
})
export class EmploymentNewComponent {
  readonly api = inject(EmploymentApiService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);

  readonly ArrowLeftIcon = ArrowLeft;
  readonly Loader2Icon = Loader2;

  readonly form = this.fb.nonNullable.group({
    workerId: ['', Validators.required],
    companyName: ['', Validators.required],
    companyRegistrationNumber: ['', Validators.required],
    industry: ['', Validators.required],
    registeredAddressLine1: ['', Validators.required],
    registeredAddressCity: ['', Validators.required],
    registeredAddressPostalCode: ['', Validators.required],
    registeredAddressCountry: ['', Validators.required],
    contactEmail: ['', [Validators.required, Validators.email]],
    contactPhone: ['', Validators.required],
    jobTitle: ['', Validators.required],
    jobCategory: ['', Validators.required],
    workLocation: ['', Validators.required],
    monthlySalary: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    salaryCurrency: ['MYR', Validators.required],
    startDate: ['', Validators.required],
  });

  constructor() {
    const workerId = this.route.snapshot.queryParamMap.get('workerId');
    if (workerId) {
      this.form.patchValue({ workerId });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.api.open(this.form.getRawValue()).subscribe({
      next: ({ caseId }) => {
        this.notification.success('Employment case opened.');
        void this.router.navigate(['/employment', caseId]);
      },
      error: (err) => {
        this.notification.error(err.detail ?? 'Failed to open employment case.');
      },
    });
  }
}
