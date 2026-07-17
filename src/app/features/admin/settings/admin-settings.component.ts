import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Building2, Bell, Shield, Palette } from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';

interface SettingsSection {
  icon: unknown;
  title: string;
}

@Component({
  selector: 'kg-admin-settings',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Settings</h1>
        <p class="kg-page-subtitle">Manage your tenant workspace configuration.</p>
      </div>
    </div>

    <div class="kg-settings-stack">
      <!-- Tenant profile -->
      <div class="kg-card">
        <div class="kg-card__header">
          <span class="kg-card__title"><lucide-icon [img]="Building2Icon" size="16" />Tenant Profile</span>
        </div>
        <div class="kg-card__body kg-settings-form">
          <div class="kg-settings-field">
            <label class="kg-label">Organisation name</label>
            <input class="kg-input" [value]="tenantName()" readonly />
          </div>
          <div class="kg-settings-field">
            <label class="kg-label">Workspace URL</label>
            <input class="kg-input kg-input--readonly" value="app.kgatlas.io/your-tenant" readonly />
            <p class="kg-field-hint">Cannot be changed after setup.</p>
          </div>
          <div class="kg-settings-field">
            <label class="kg-label">Subscription plan</label>
            <input class="kg-input kg-input--readonly" value="Professional" readonly />
          </div>
        </div>
      </div>

      <!-- Notifications -->
      <div class="kg-card">
        <div class="kg-card__header">
          <span class="kg-card__title"><lucide-icon [img]="BellIcon" size="16" />Notification Preferences</span>
        </div>
        <div class="kg-card__body kg-toggle-list">
          @for (item of notificationItems; track item.label) {
            <div class="kg-toggle-item">
              <div>
                <p class="kg-toggle-item__label">{{ item.label }}</p>
                <p class="kg-toggle-item__desc">{{ item.desc }}</p>
              </div>
              <label class="kg-toggle">
                <input type="checkbox" [checked]="item.enabled" />
                <div class="kg-toggle__track"></div>
              </label>
            </div>
          }
        </div>
      </div>

      <!-- Security -->
      <div class="kg-card">
        <div class="kg-card__header">
          <span class="kg-card__title"><lucide-icon [img]="ShieldIcon" size="16" />Security</span>
        </div>
        <div class="kg-card__body kg-toggle-list">
          <div class="kg-toggle-item">
            <div>
              <p class="kg-toggle-item__label">Require MFA for all users</p>
              <p class="kg-toggle-item__desc">Force TOTP for every login in this tenant</p>
            </div>
            <label class="kg-toggle">
              <input type="checkbox" [(ngModel)]="mfaEnabled" />
              <div class="kg-toggle__track"></div>
            </label>
          </div>
          <div class="kg-toggle-item">
            <div>
              <p class="kg-toggle-item__label">Session timeout</p>
              <p class="kg-toggle-item__desc">Inactivity timeout for all sessions</p>
            </div>
            <select class="kg-select kg-select--inline" [(ngModel)]="sessionTimeout">
              <option>8 hours</option>
              <option>4 hours</option>
              <option>1 hour</option>
              <option>30 minutes</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Appearance -->
      <div class="kg-card">
        <div class="kg-card__header">
          <span class="kg-card__title"><lucide-icon [img]="PaletteIcon" size="16" />Appearance</span>
        </div>
        <div class="kg-card__body">
          <p class="kg-label" style="margin-bottom:12px">Theme preference</p>
          <div class="kg-radio-group">
            @for (theme of themes; track theme) {
              <label class="kg-radio-label">
                <input type="radio" name="theme" [value]="theme" [(ngModel)]="selectedTheme" />
                {{ theme }}
              </label>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .kg-settings-stack { display: flex; flex-direction: column; gap: 20px; max-width: 640px; }
    .kg-settings-form { display: flex; flex-direction: column; gap: 16px; }
    .kg-settings-field { display: flex; flex-direction: column; gap: 6px; }
    .kg-input--readonly { background: var(--kg-bg-secondary); color: var(--kg-text-secondary); cursor: default; }
    .kg-field-hint { font-size: 12px; color: var(--kg-text-secondary); margin: 0; }

    .kg-toggle-list { display: flex; flex-direction: column; gap: 0; }
    .kg-toggle-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 0; border-bottom: 1px solid var(--kg-border); gap: 16px;
    }
    .kg-toggle-item:last-child { border-bottom: none; }
    .kg-toggle-item__label { font-size: 13px; font-weight: 500; color: var(--kg-text-primary); margin: 0 0 2px; }
    .kg-toggle-item__desc  { font-size: 12px; color: var(--kg-text-secondary); margin: 0; }

    /* Toggle switch */
    .kg-toggle { position: relative; display: inline-flex; cursor: pointer; }
    .kg-toggle input { position: absolute; opacity: 0; width: 0; height: 0; }
    .kg-toggle__track {
      width: 40px; height: 20px; border-radius: 9999px; background: var(--kg-border);
      transition: background-color 0.2s;
    }
    .kg-toggle__track::after {
      content: ''; position: absolute; top: 2px; left: 2px;
      width: 16px; height: 16px; border-radius: 50%; background: white;
      transition: transform 0.2s;
    }
    .kg-toggle input:checked + .kg-toggle__track { background: var(--kg-brand-600); }
    .kg-toggle input:checked + .kg-toggle__track::after { transform: translateX(20px); }

    .kg-select--inline { width: auto; min-width: 140px; }

    .kg-radio-group { display: flex; gap: 24px; }
    .kg-radio-label { display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }
  `],
})
export class AdminSettingsComponent {
  private readonly auth = inject(AuthService);

  readonly tenantName = () => this.auth.session()?.tenantName ?? 'Your Organisation';

  mfaEnabled = false;
  sessionTimeout = '8 hours';
  selectedTheme = 'Light';

  readonly themes = ['Light', 'Dark', 'System'];

  readonly notificationItems = [
    { label: 'Permit expiry reminders',    desc: '30 and 7 days before expiry',         enabled: true  },
    { label: 'Renewal eligibility alerts', desc: 'When permits enter 60-day window',    enabled: true  },
    { label: 'Arrival confirmations',      desc: 'When workers arrive at destination',  enabled: true  },
    { label: 'Document uploads',           desc: 'When new documents are added',        enabled: false },
  ];

  readonly Building2Icon = Building2;
  readonly BellIcon      = Bell;
  readonly ShieldIcon    = Shield;
  readonly PaletteIcon   = Palette;
}
