import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule, CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-angular';
import { NotificationService } from '../../../core/signals/notification.service';

@Component({
  selector: 'kg-toast-container',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-toast-container">
      @for (toast of notification.toasts(); track toast.id) {
        <div class="kg-toast" [class]="'kg-toast--' + toast.type">
          <lucide-icon [img]="iconFor(toast.type)" size="18" class="kg-toast__icon" />
          <p class="kg-toast__message">{{ toast.message }}</p>
          <button class="kg-toast__close" (click)="notification.dismiss(toast.id)" aria-label="Dismiss">
            <lucide-icon [img]="XIcon" size="14" />
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .kg-toast-container {
      position: fixed; bottom: 20px; right: 20px; z-index: 100;
      display: flex; flex-direction: column; gap: 8px; max-width: 360px;
    }
    .kg-toast {
      display: flex; align-items: flex-start; gap: 10px;
      padding: 12px 14px; border-radius: 10px;
      background: var(--kg-bg); border: 1px solid var(--kg-border);
      box-shadow: 0 10px 30px -5px rgba(0,0,0,0.15);
      animation: kg-toast-in 0.2s ease-out;
    }
    @keyframes kg-toast-in {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .kg-toast--success { border-left: 3px solid #10B981; }
    .kg-toast--error   { border-left: 3px solid #EF4444; }
    .kg-toast--warning { border-left: 3px solid #F59E0B; }
    .kg-toast--info    { border-left: 3px solid #3B82F6; }
    .kg-toast__icon { flex-shrink: 0; margin-top: 1px; }
    .kg-toast--success .kg-toast__icon { color: #10B981; }
    .kg-toast--error   .kg-toast__icon { color: #EF4444; }
    .kg-toast--warning .kg-toast__icon { color: #F59E0B; }
    .kg-toast--info    .kg-toast__icon { color: #3B82F6; }
    .kg-toast__message { flex: 1; font-size: 13px; color: var(--kg-text-primary); line-height: 1.5; }
    .kg-toast__close {
      flex-shrink: 0; border: none; background: transparent; color: var(--kg-text-secondary);
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      width: 20px; height: 20px; border-radius: 4px; transition: background-color 0.15s;
    }
    .kg-toast__close:hover { background: var(--kg-bg-muted); }
  `],
})
export class ToastContainerComponent {
  readonly notification = inject(NotificationService);

  readonly XIcon = X;
  private readonly icons = {
    success: CheckCircle2,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };

  iconFor(type: string) {
    return this.icons[type as keyof typeof this.icons] ?? Info;
  }
}
