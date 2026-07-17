import { Component, inject, signal, computed, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule, Users, FileText, RefreshCw, Plane, MapPin,
  Stethoscope, BarChart3, Settings, ChevronLeft, Briefcase,
  FileArchive, Shield,
} from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';

interface NavItem {
  label: string;
  href: string;
  icon: typeof Users;
  requiredRole?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Workers',    href: '/workers',    icon: Users },
  { label: 'Employment', href: '/employment', icon: Briefcase },
  { label: 'Permits',    href: '/permits',    icon: FileText },
  { label: 'Renewals',   href: '/renewals',   icon: RefreshCw },
  { label: 'Medical',    href: '/medical',    icon: Stethoscope },
  { label: 'Travel',     href: '/travel',     icon: Plane },
  { label: 'Arrivals',   href: '/arrivals',   icon: MapPin },
  { label: 'Documents',  href: '/documents',  icon: FileArchive },
  { label: 'Reports',    href: '/reports',    icon: BarChart3 },
];

const ADMIN_ITEMS: NavItem[] = [
  { label: 'Users & Roles', href: '/admin/users',    icon: Shield,    requiredRole: ['tenant_admin', 'superadmin'] },
  { label: 'Settings',      href: '/admin/settings', icon: Settings, requiredRole: ['tenant_admin', 'superadmin'] },
];

@Component({
  selector: 'kg-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="kg-sidebar" [class.kg-sidebar--collapsed]="collapsed()">
      <!-- Logo -->
      <div class="kg-sidebar__header">
        @if (!collapsed()) {
          <div class="kg-sidebar__brand">
            <div class="kg-sidebar__logo">K</div>
            <div class="kg-sidebar__brand-text">
              <p class="kg-sidebar__brand-name">KG Atlas</p>
              <p class="kg-sidebar__tenant">{{ tenantName() }}</p>
            </div>
          </div>
        } @else {
          <div class="kg-sidebar__logo kg-sidebar__logo--center">K</div>
        }
      </div>

      <!-- Navigation -->
      <nav class="kg-sidebar__nav">
        @for (item of navItems; track item.href) {
          <a
            class="kg-sidebar__link"
            [class.kg-sidebar__link--collapsed]="collapsed()"
            [routerLink]="item.href"
            routerLinkActive="kg-sidebar__link--active"
            [routerLinkActiveOptions]="{ exact: item.href === '/' }"
            [title]="collapsed() ? item.label : ''"
          >
            <lucide-icon [img]="item.icon" size="16" />
            @if (!collapsed()) {
              <span>{{ item.label }}</span>
            }
          </a>
        }

        @if (visibleAdminItems().length > 0) {
          @if (!collapsed()) {
            <p class="kg-sidebar__section-label">Administration</p>
          } @else {
            <div class="kg-sidebar__divider"></div>
          }
          @for (item of visibleAdminItems(); track item.href) {
            <a
              class="kg-sidebar__link"
              [class.kg-sidebar__link--collapsed]="collapsed()"
              [routerLink]="item.href"
              routerLinkActive="kg-sidebar__link--active"
              [title]="collapsed() ? item.label : ''"
            >
              <lucide-icon [img]="item.icon" size="16" />
              @if (!collapsed()) {
                <span>{{ item.label }}</span>
              }
            </a>
          }
        }
      </nav>

      <!-- Collapse toggle -->
      <div class="kg-sidebar__footer">
        <button
          class="kg-sidebar__toggle"
          (click)="collapsed.set(!collapsed())"
          [attr.aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          <lucide-icon [img]="ChevronLeftIcon" size="16" [class.kg-sidebar__toggle-icon--rotated]="collapsed()" />
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .kg-sidebar {
      display: flex; flex-direction: column;
      background: var(--kg-brand-900); color: white;
      width: 240px; flex-shrink: 0;
      transition: width 0.3s ease-in-out;
      height: 100vh;
    }
    .kg-sidebar--collapsed { width: 64px; }

    .kg-sidebar__header {
      height: 64px; display: flex; align-items: center; padding: 0 16px;
      border-bottom: 1px solid var(--kg-brand-800); flex-shrink: 0;
    }
    .kg-sidebar__brand { display: flex; align-items: center; gap: 10px; overflow: hidden; }
    .kg-sidebar__logo {
      width: 32px; height: 32px; border-radius: 8px; background: var(--kg-brand-500);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 14px; flex-shrink: 0;
    }
    .kg-sidebar__logo--center { margin: 0 auto; }
    .kg-sidebar__brand-text { overflow: hidden; }
    .kg-sidebar__brand-name { font-size: 14px; font-weight: 600; line-height: 1.3; }
    .kg-sidebar__tenant {
      font-size: 11px; color: var(--kg-brand-400); white-space: nowrap;
      overflow: hidden; text-overflow: ellipsis; max-width: 130px;
    }

    .kg-sidebar__nav {
      flex: 1; overflow-y: auto; padding: 16px 8px;
      display: flex; flex-direction: column; gap: 2px;
    }
    .kg-sidebar__link {
      display: flex; align-items: center; gap: 12px;
      border-radius: 8px; padding: 8px 12px;
      font-size: 13px; font-weight: 500;
      color: var(--kg-brand-300); text-decoration: none;
      transition: background-color 0.15s, color 0.15s;
    }
    .kg-sidebar__link:hover { background: var(--kg-brand-800); color: white; }
    .kg-sidebar__link--active { background: var(--kg-brand-700); color: white; }
    .kg-sidebar__link--collapsed { justify-content: center; padding: 8px; }

    .kg-sidebar__section-label {
      font-size: 10px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
      color: var(--kg-brand-500); padding: 16px 12px 4px;
    }
    .kg-sidebar__divider { margin: 8px 0; border-top: 1px solid var(--kg-brand-800); }

    .kg-sidebar__footer { border-top: 1px solid var(--kg-brand-800); padding: 8px; flex-shrink: 0; }
    .kg-sidebar__toggle {
      width: 100%; display: flex; align-items: center; justify-content: center;
      border-radius: 8px; padding: 8px; background: transparent; border: none;
      color: var(--kg-brand-400); cursor: pointer; transition: background-color 0.15s, color 0.15s;
    }
    .kg-sidebar__toggle:hover { background: var(--kg-brand-800); color: white; }
    .kg-sidebar__toggle-icon--rotated { transform: rotate(180deg); transition: transform 0.3s; }
  `],
})
export class SidebarComponent {
  private readonly auth = inject(AuthService);

  readonly collapsed = signal(false);
  readonly navItems  = NAV_ITEMS;

  readonly tenantName = computed(() => this.auth.session()?.tenantName || 'Loading…');

  readonly visibleAdminItems = computed(() => {
    const session = this.auth.session();
    const roles = session?.roles ?? [];
    return ADMIN_ITEMS.filter(
      (item) => !item.requiredRole || item.requiredRole.some((r) => roles.includes(r))
    );
  });

  readonly ChevronLeftIcon = ChevronLeft;
}
