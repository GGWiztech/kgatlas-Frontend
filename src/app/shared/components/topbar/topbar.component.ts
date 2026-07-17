import { Component, inject, signal, computed, ChangeDetectionStrategy, HostListener, ElementRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Bell, ChevronDown, LogOut, Settings, User } from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'kg-topbar',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="kg-topbar">
      <div class="kg-topbar__breadcrumb"></div>

      <div class="kg-topbar__actions">
        <!-- Notification bell -->
        <button class="kg-topbar__icon-btn" aria-label="Notifications">
          <lucide-icon [img]="BellIcon" size="20" />
          <span class="kg-topbar__notif-dot"></span>
        </button>

        <!-- User menu -->
        <div class="kg-topbar__user">
          <button
            class="kg-topbar__user-btn"
            [class.kg-topbar__user-btn--open]="menuOpen()"
            (click)="menuOpen.set(!menuOpen())"
          >
            <div class="kg-topbar__avatar">{{ initials() }}</div>
            <span class="kg-topbar__user-name">{{ userName() }}</span>
            <lucide-icon [img]="ChevronDownIcon" size="14"
              [class.kg-topbar__chevron--open]="menuOpen()" />
          </button>

          @if (menuOpen()) {
            <div class="kg-topbar__menu">
              <div class="kg-topbar__menu-header">
                <p class="kg-topbar__menu-name">{{ userName() }}</p>
                <p class="kg-topbar__menu-email">{{ userEmail() }}</p>
                <span class="kg-topbar__tenant-pill">{{ tenantName() }}</span>
              </div>

              <div class="kg-topbar__menu-section">
                <button class="kg-topbar__menu-item">
                  <lucide-icon [img]="UserIcon" size="16" />
                  Profile
                </button>
                <a class="kg-topbar__menu-item" routerLink="/admin/settings" (click)="menuOpen.set(false)">
                  <lucide-icon [img]="SettingsIcon" size="16" />
                  Settings
                </a>
              </div>

              <div class="kg-topbar__menu-section kg-topbar__menu-section--bordered">
                <button class="kg-topbar__menu-item kg-topbar__menu-item--danger" (click)="signOut()">
                  <lucide-icon [img]="LogOutIcon" size="16" />
                  Sign out
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    .kg-topbar {
      height: 64px; display: flex; align-items: center; justify-content: space-between;
      padding: 0 24px; border-bottom: 1px solid var(--kg-border);
      background: var(--kg-bg); flex-shrink: 0; position: relative; z-index: 10;
    }
    .kg-topbar__breadcrumb { font-size: 13px; color: var(--kg-text-secondary); }
    .kg-topbar__actions { display: flex; align-items: center; gap: 12px; }

    .kg-topbar__icon-btn {
      position: relative; display: flex; align-items: center; justify-content: center;
      width: 36px; height: 36px; border-radius: 8px; border: none; background: transparent;
      color: var(--kg-text-secondary); cursor: pointer; transition: background-color 0.15s, color 0.15s;
    }
    .kg-topbar__icon-btn:hover { background: var(--kg-bg-muted); color: var(--kg-text-primary); }
    .kg-topbar__notif-dot {
      position: absolute; top: 6px; right: 6px; width: 8px; height: 8px;
      border-radius: 50%; background: #DC2626;
    }

    .kg-topbar__user { position: relative; }
    .kg-topbar__user-btn {
      display: flex; align-items: center; gap: 10px; border-radius: 8px;
      padding: 6px 8px; background: transparent; border: none; cursor: pointer;
      transition: background-color 0.15s;
    }
    .kg-topbar__user-btn:hover, .kg-topbar__user-btn--open { background: var(--kg-bg-muted); }
    .kg-topbar__avatar {
      width: 28px; height: 28px; border-radius: 50%; background: var(--kg-brand-900);
      color: white; display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 600; flex-shrink: 0;
    }
    .kg-topbar__user-name {
      font-size: 13px; font-weight: 500; color: var(--kg-text-primary);
      max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .kg-topbar__chevron--open { transform: rotate(180deg); transition: transform 0.2s; }

    .kg-topbar__menu {
      position: absolute; right: 0; top: calc(100% + 4px); width: 224px;
      background: var(--kg-bg); border: 1px solid var(--kg-border); border-radius: 12px;
      box-shadow: 0 20px 60px -10px rgba(0,0,0,0.3); z-index: 50; padding: 4px 0;
    }
    .kg-topbar__menu-header { padding: 12px 16px; border-bottom: 1px solid var(--kg-border); }
    .kg-topbar__menu-name { font-size: 13px; font-weight: 600; color: var(--kg-text-primary);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .kg-topbar__menu-email { font-size: 12px; color: var(--kg-text-secondary); margin-top: 2px;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .kg-topbar__tenant-pill {
      display: inline-flex; margin-top: 8px; background: var(--kg-brand-50);
      color: var(--kg-brand-700); font-size: 11px; font-weight: 500;
      border-radius: 6px; padding: 2px 8px;
    }
    .kg-topbar__menu-section { padding: 4px 0; }
    .kg-topbar__menu-section--bordered { border-top: 1px solid var(--kg-border); }
    .kg-topbar__menu-item {
      width: 100%; display: flex; align-items: center; gap: 12px;
      padding: 8px 16px; font-size: 13px; color: var(--kg-text-primary);
      background: transparent; border: none; cursor: pointer; text-decoration: none;
      transition: background-color 0.15s;
    }
    .kg-topbar__menu-item:hover { background: var(--kg-bg-muted); }
    .kg-topbar__menu-item--danger { color: #DC2626; }
    .kg-topbar__menu-item--danger:hover { background: #FEF2F2; }
  `],
})
export class TopbarComponent {
  private readonly auth = inject(AuthService);
  private readonly elementRef = inject(ElementRef);

  readonly menuOpen = signal(false);

  readonly userName  = computed(() => this.auth.session()?.name ?? 'User');
  readonly userEmail = computed(() => this.auth.session()?.email ?? '');
  readonly tenantName = computed(() => this.auth.session()?.tenantName ?? 'Tenant');

  readonly initials = computed(() => {
    const name = this.userName();
    return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
  });

  readonly BellIcon       = Bell;
  readonly ChevronDownIcon = ChevronDown;
  readonly LogOutIcon     = LogOut;
  readonly SettingsIcon   = Settings;
  readonly UserIcon       = User;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.menuOpen.set(false);
    }
  }

  async signOut(): Promise<void> {
    this.menuOpen.set(false);
    await this.auth.logout();
  }
}
