import { Component, input, output, signal, ChangeDetectionStrategy, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, AlertTriangle, Loader2 } from 'lucide-angular';

export type ConfirmVariant = 'default' | 'destructive' | 'warning';

@Component({
  selector: 'kg-confirm-dialog',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div class="kg-dialog-backdrop" (click)="close.emit()"></div>
      <div class="kg-dialog" role="dialog" aria-modal="true" [attr.aria-labelledby]="titleId">
        @if (variant() !== 'default') {
          <div class="kg-dialog__icon" [class]="'kg-dialog__icon--' + variant()">
            <lucide-icon [img]="AlertTriangleIcon" size="20" />
          </div>
        }

        <div class="kg-dialog__header">
          <h3 [id]="titleId" class="kg-dialog__title">{{ title() }}</h3>
          <p class="kg-dialog__description">{{ description() }}</p>
        </div>

        @if (requireReason()) {
          <div class="kg-dialog__field">
            <label class="kg-dialog__label">
              Reason <span class="kg-dialog__required">*</span>
            </label>
            <textarea
              class="kg-dialog__textarea"
              rows="3"
              [ngModel]="reason()"
              (ngModelChange)="onReasonChange($event)"
              placeholder="Please provide a reason…"
            ></textarea>
          </div>
        }

        <div class="kg-dialog__actions">
          <button
            class="kg-dialog__btn kg-dialog__btn--secondary"
            [disabled]="isLoading()"
            (click)="close.emit()"
          >
            Cancel
          </button>
          <button
            class="kg-dialog__btn"
            [class]="'kg-dialog__btn--' + variant()"
            [disabled]="isLoading() || (requireReason() && !reason().trim())"
            (click)="confirm.emit()"
          >
            @if (isLoading()) {
              <lucide-icon [img]="Loader2Icon" size="16" class="kg-spin" />
              Processing…
            } @else {
              {{ confirmLabel() }}
            }
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    .kg-dialog-backdrop {
      position: fixed; inset: 0; z-index: 50;
      background: rgba(0,0,0,0.5); backdrop-filter: blur(2px);
    }
    .kg-dialog {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      z-index: 51; width: 100%; max-width: 420px;
      background: var(--kg-bg); border: 1px solid var(--kg-border);
      border-radius: 16px; padding: 24px;
      box-shadow: 0 20px 60px -10px rgba(0,0,0,0.3);
      display: flex; flex-direction: column; gap: 16px;
    }
    .kg-dialog__icon {
      width: 40px; height: 40px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto;
    }
    .kg-dialog__icon--destructive { background: #FEE2E2; color: #DC2626; }
    .kg-dialog__icon--warning     { background: #FEF3C7; color: #D97706; }
    .kg-dialog__header { text-align: center; }
    .kg-dialog__title {
      font-size: 17px; font-weight: 600; color: var(--kg-text-primary); margin-bottom: 6px;
    }
    .kg-dialog__description {
      font-size: 13px; color: var(--kg-text-secondary); line-height: 1.6;
    }
    .kg-dialog__field { display: flex; flex-direction: column; gap: 6px; }
    .kg-dialog__label { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); }
    .kg-dialog__required { color: #DC2626; }
    .kg-dialog__textarea {
      width: 100%; border: 1px solid var(--kg-border); border-radius: 8px;
      padding: 8px 12px; font-size: 13px; resize: none;
      background: var(--kg-bg); color: var(--kg-text-primary);
      font-family: inherit;
    }
    .kg-dialog__textarea:focus { outline: 2px solid var(--kg-brand-500); outline-offset: 1px; }
    .kg-dialog__actions { display: flex; gap: 12px; }
    .kg-dialog__btn {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
      border-radius: 8px; padding: 10px 16px; font-size: 13px; font-weight: 500;
      cursor: pointer; transition: opacity 0.15s, background-color 0.15s;
      border: 1px solid transparent;
    }
    .kg-dialog__btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .kg-dialog__btn--secondary {
      border-color: var(--kg-border); background: var(--kg-bg); color: var(--kg-text-primary);
    }
    .kg-dialog__btn--secondary:hover:not(:disabled) { background: var(--kg-bg-muted); }
    .kg-dialog__btn--default { background: var(--kg-brand-900); color: white; }
    .kg-dialog__btn--default:hover:not(:disabled) { background: var(--kg-brand-800); }
    .kg-dialog__btn--destructive { background: #DC2626; color: white; }
    .kg-dialog__btn--destructive:hover:not(:disabled) { background: #B91C1C; }
    .kg-dialog__btn--warning { background: #F59E0B; color: white; }
    .kg-dialog__btn--warning:hover:not(:disabled) { background: #D97706; }
    .kg-spin { animation: kg-spin 1s linear infinite; }
    @keyframes kg-spin { to { transform: rotate(360deg); } }
  `],
})
export class ConfirmDialogComponent {
  readonly open          = input.required<boolean>();
  readonly title         = input.required<string>();
  readonly description    = input.required<string>();
  readonly confirmLabel   = input<string>('Confirm');
  readonly variant        = input<ConfirmVariant>('default');
  readonly isLoading      = input<boolean>(false);
  readonly requireReason  = input<boolean>(false);

  readonly close   = output<void>();
  readonly confirm = output<void>();
  readonly reasonChange = output<string>();

  readonly titleId = `kg-dialog-title-${Math.random().toString(36).slice(2)}`;

  private readonly _reason = signal('');
  readonly reason = this._reason.asReadonly();

  onReasonChange(value: string): void {
    this._reason.set(value);
    this.reasonChange.emit(value);
  }

  readonly AlertTriangleIcon = AlertTriangle;
  readonly Loader2Icon = Loader2;
}
