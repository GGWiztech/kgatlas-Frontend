import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { LucideAngularModule, ArrowLeft, Loader2 } from 'lucide-angular';
import { WorkersApiService } from '../../../core/api/workers-api.service';
import { NotificationService } from '../../../core/signals/notification.service';

/** Validator: date of birth must be at least 15 years ago. */
function minAge15(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const dob = new Date(control.value);
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 15);
  return dob <= cutoff ? null : { minAge: true };
}

/** Validator: must be a 3-letter ISO 3166-1 alpha-3 code. */
function iso3(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  return /^[A-Za-z]{3}$/.test(control.value) ? null : { iso3: true };
}

/** Cross-field validator: passport expiry must be after issue date. */
function expiryAfterIssue(group: AbstractControl): ValidationErrors | null {
  const issue  = group.get('passportIssueDate')?.value;
  const expiry = group.get('passportExpiryDate')?.value;
  if (!issue || !expiry) return null;
  return new Date(expiry) > new Date(issue) ? null : { expiryBeforeIssue: true };
}

@Component({
  selector: 'kg-worker-new',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-breadcrumb">
      <a routerLink="/workers" class="kg-breadcrumb__link">
        <lucide-icon [img]="ArrowLeftIcon" size="16" />
        Workers
      </a>
      <span class="kg-breadcrumb__sep">/</span>
      <span class="kg-breadcrumb__current">Register worker</span>
    </div>

    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Register new worker</h1>
        <p class="kg-page-subtitle">Enter the worker's personal details and passport information.</p>
      </div>
    </div>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="kg-card kg-form">
      <div class="kg-card__body">

        <!-- Personal details -->
        <fieldset class="kg-fieldset">
          <legend class="kg-legend">Personal Details</legend>

          <div class="kg-grid-2">
            <div class="kg-field">
              <label class="kg-label">First name<span class="kg-label__required">*</span></label>
              <input class="kg-input" formControlName="firstName" placeholder="Ahmad"
                [class.kg-input--error]="invalid('firstName')" />
              @if (invalid('firstName')) {
                <p class="kg-field-error">Required</p>
              }
            </div>
            <div class="kg-field">
              <label class="kg-label">Last name<span class="kg-label__required">*</span></label>
              <input class="kg-input" formControlName="lastName" placeholder="Razali"
                [class.kg-input--error]="invalid('lastName')" />
              @if (invalid('lastName')) {
                <p class="kg-field-error">Required</p>
              }
            </div>
          </div>

          <div class="kg-grid-2">
            <div class="kg-field">
              <label class="kg-label">Date of birth<span class="kg-label__required">*</span></label>
              <input type="date" class="kg-input" formControlName="dateOfBirth"
                [class.kg-input--error]="invalid('dateOfBirth')" />
              @if (form.get('dateOfBirth')?.hasError('required') && form.get('dateOfBirth')?.touched) {
                <p class="kg-field-error">Required</p>
              }
              @if (form.get('dateOfBirth')?.hasError('minAge') && form.get('dateOfBirth')?.touched) {
                <p class="kg-field-error">Worker must be at least 15 years old</p>
              }
            </div>
            <div class="kg-field">
              <label class="kg-label">Nationality (ISO)<span class="kg-label__required">*</span></label>
              <input class="kg-input kg-input--upper" formControlName="nationality" placeholder="MYS" maxlength="3"
                [class.kg-input--error]="invalid('nationality')" />
              @if (form.get('nationality')?.hasError('required') && form.get('nationality')?.touched) {
                <p class="kg-field-error">Required</p>
              }
              @if (form.get('nationality')?.hasError('iso3') && form.get('nationality')?.touched) {
                <p class="kg-field-error">Must be ISO 3166-1 alpha-3 (3 letters)</p>
              }
            </div>
          </div>

          <div class="kg-field">
            <label class="kg-label">Place of birth</label>
            <input class="kg-input" formControlName="placeOfBirth" placeholder="Dhaka, Bangladesh" />
          </div>
        </fieldset>

        <!-- Passport details -->
        <fieldset class="kg-fieldset">
          <legend class="kg-legend">Passport Details</legend>

          <div class="kg-grid-2">
            <div class="kg-field">
              <label class="kg-label">Passport number<span class="kg-label__required">*</span></label>
              <input class="kg-input kg-input--upper" formControlName="passportNumber" placeholder="A1234567"
                [class.kg-input--error]="invalid('passportNumber')" />
              @if (invalid('passportNumber')) {
                <p class="kg-field-error">Required</p>
              }
            </div>
            <div class="kg-field">
              <label class="kg-label">Issuing country (ISO)<span class="kg-label__required">*</span></label>
              <input class="kg-input kg-input--upper" formControlName="passportIssuingCountry" placeholder="MYS" maxlength="3"
                [class.kg-input--error]="invalid('passportIssuingCountry')" />
              @if (form.get('passportIssuingCountry')?.hasError('required') && form.get('passportIssuingCountry')?.touched) {
                <p class="kg-field-error">Required</p>
              }
              @if (form.get('passportIssuingCountry')?.hasError('iso3') && form.get('passportIssuingCountry')?.touched) {
                <p class="kg-field-error">Must be 3 letters</p>
              }
            </div>
          </div>

          <div class="kg-grid-2">
            <div class="kg-field">
              <label class="kg-label">Issue date<span class="kg-label__required">*</span></label>
              <input type="date" class="kg-input" formControlName="passportIssueDate"
                [class.kg-input--error]="invalid('passportIssueDate')" />
              @if (invalid('passportIssueDate')) {
                <p class="kg-field-error">Required</p>
              }
            </div>
            <div class="kg-field">
              <label class="kg-label">Expiry date<span class="kg-label__required">*</span></label>
              <input type="date" class="kg-input" formControlName="passportExpiryDate"
                [class.kg-input--error]="invalid('passportExpiryDate')" />
              @if (invalid('passportExpiryDate')) {
                <p class="kg-field-error">Required</p>
              }
              @if (form.hasError('expiryBeforeIssue') && form.get('passportExpiryDate')?.touched) {
                <p class="kg-field-error">Expiry must be after issue date</p>
              }
            </div>
          </div>
        </fieldset>

        <!-- Contact details -->
        <fieldset class="kg-fieldset">
          <legend class="kg-legend">Contact Details <span class="kg-legend__optional">(optional)</span></legend>

          <div class="kg-grid-2">
            <div class="kg-field">
              <label class="kg-label">Phone number</label>
              <input class="kg-input" formControlName="phoneNumber" placeholder="+60123456789" />
            </div>
            <div class="kg-field">
              <label class="kg-label">Email</label>
              <input type="email" class="kg-input" formControlName="email" placeholder="worker@example.com"
                [class.kg-input--error]="form.get('email')?.invalid && form.get('email')?.touched" />
              @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
                <p class="kg-field-error">Invalid email</p>
              }
            </div>
          </div>

          <div class="kg-field">
            <label class="kg-label">Internal notes</label>
            <textarea class="kg-textarea" rows="3" formControlName="notes" placeholder="Any relevant notes about this worker…"></textarea>
          </div>
        </fieldset>

      </div>

      <!-- Actions -->
      <div class="kg-form__actions">
        <a routerLink="/workers" class="kg-btn kg-btn--secondary kg-flex-1">Cancel</a>
        <button type="submit" class="kg-btn kg-btn--primary kg-flex-1" [disabled]="api.saving()">
          @if (api.saving()) {
            <lucide-icon [img]="Loader2Icon" size="16" class="kg-spin" />
            Registering…
          } @else {
            Register worker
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
    .kg-card__body { display: flex; flex-direction: column; gap: 24px; }

    .kg-fieldset { border: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 16px; }
    .kg-legend {
      font-size: 13px; font-weight: 600; color: var(--kg-text-primary);
      border-bottom: 1px solid var(--kg-border); padding-bottom: 8px; width: 100%;
    }
    .kg-legend__optional { font-weight: 400; color: var(--kg-text-secondary); }

    .kg-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 540px) { .kg-grid-2 { grid-template-columns: 1fr; } }

    .kg-field { display: flex; flex-direction: column; gap: 6px; }
    .kg-input--upper { text-transform: uppercase; }
    .kg-textarea { resize: none; }

    .kg-form__actions {
      display: flex; gap: 12px; padding: 16px 20px;
      border-top: 1px solid var(--kg-border); background: var(--kg-bg-secondary);
    }
    .kg-flex-1 { flex: 1; justify-content: center; }

    .kg-spin { animation: kg-spin 1s linear infinite; }
    @keyframes kg-spin { to { transform: rotate(360deg); } }
  `],
})
export class WorkerNewComponent {
  private readonly fb     = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);
  readonly api = inject(WorkersApiService);

  readonly form = this.fb.group({
    firstName:              ['', Validators.required],
    lastName:               ['', Validators.required],
    dateOfBirth:            ['', [Validators.required, minAge15]],
    nationality:            ['', [Validators.required, iso3]],
    placeOfBirth:           [''],
    passportNumber:         ['', Validators.required],
    passportIssuingCountry: ['', [Validators.required, iso3]],
    passportIssueDate:      ['', Validators.required],
    passportExpiryDate:     ['', Validators.required],
    phoneNumber:            [''],
    email:                  ['', Validators.email],
    notes:                  [''],
  }, { validators: expiryAfterIssue });

  readonly ArrowLeftIcon = ArrowLeft;
  readonly Loader2Icon = Loader2;

  invalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!ctrl && ctrl.invalid && ctrl.touched;
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const v = this.form.getRawValue();
    this.api.create({
      firstName:              v.firstName!,
      lastName:               v.lastName!,
      dateOfBirth:            v.dateOfBirth!,
      nationality:            v.nationality!.toUpperCase(),
      placeOfBirth:           v.placeOfBirth || undefined,
      passportNumber:         v.passportNumber!.toUpperCase(),
      passportIssuingCountry: v.passportIssuingCountry!.toUpperCase(),
      passportIssueDate:      v.passportIssueDate!,
      passportExpiryDate:     v.passportExpiryDate!,
      phoneNumber:            v.phoneNumber || undefined,
      email:                  v.email || undefined,
      notes:                  v.notes || undefined,
    }).subscribe({
      next: (result) => {
        this.notification.success('Worker registered successfully.');
        void this.router.navigate(['/workers', result.workerId]);
      },
      error: (err) => {
        this.notification.error(err.detail ?? 'Failed to register worker.');
      },
    });
  }
}
