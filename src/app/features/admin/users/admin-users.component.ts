import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule, Shield, UserPlus, Check, X } from 'lucide-angular';

interface PermissionRow {
  permission: string;
  label: string;
  roles: boolean[]; // [SuperAdmin, TenantAdmin, CaseOfficer, TravelCoord, Viewer]
}

const PERMISSION_MATRIX: PermissionRow[] = [
  { permission: 'Workers.Create',      label: 'Register workers',         roles: [true,  true,  true,  false, false] },
  { permission: 'Workers.Read',        label: 'View workers',             roles: [true,  true,  true,  true,  true]  },
  { permission: 'Workers.Update',      label: 'Edit workers',             roles: [true,  true,  true,  false, false] },
  { permission: 'Permits.Create',      label: 'Create permits',           roles: [true,  true,  true,  false, false] },
  { permission: 'Permits.Submit',      label: 'Submit permits',           roles: [true,  true,  true,  false, false] },
  { permission: 'Permits.Approve',     label: 'Approve / reject permits', roles: [true,  true,  false, false, false] },
  { permission: 'Renewals.Initiate',   label: 'Initiate renewals',        roles: [true,  true,  true,  false, false] },
  { permission: 'Travel.Create',       label: 'Manage travel',            roles: [true,  true,  true,  true,  false] },
  { permission: 'Arrivals.Confirm',    label: 'Confirm arrivals',         roles: [true,  true,  true,  true,  false] },
  { permission: 'Documents.Upload',    label: 'Upload documents',         roles: [true,  true,  true,  false, false] },
  { permission: 'Documents.PermDel',   label: 'Permanently delete docs',  roles: [true,  true,  false, false, false] },
  { permission: 'Reports.Export',      label: 'Export reports',           roles: [true,  true,  false, false, true]  },
  { permission: 'Admin.ManageUsers',   label: 'Manage users',             roles: [true,  true,  false, false, false] },
  { permission: 'Admin.ManageTenant',  label: 'Tenant settings',          roles: [true,  true,  false, false, false] },
];

const ROLE_HEADERS = ['SuperAdmin', 'TenantAdmin', 'CaseOfficer', 'TravelCoord.', 'Viewer'];

@Component({
  selector: 'kg-admin-users',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kg-page-header">
      <div>
        <h1 class="kg-page-title">Users &amp; Roles</h1>
        <p class="kg-page-subtitle">Manage users, assign roles, and control access within your tenant.</p>
      </div>
      <button class="kg-btn kg-btn--primary">
        <lucide-icon [img]="UserPlusIcon" size="16" />Invite user
      </button>
    </div>

    <!-- Permission matrix -->
    <div class="kg-card">
      <div class="kg-card__header">
        <span class="kg-card__title">
          <lucide-icon [img]="ShieldIcon" size="16" />Role Permissions Matrix
        </span>
      </div>
      <div class="kg-matrix-wrapper">
        <table class="kg-matrix">
          <thead>
            <tr>
              <th class="kg-matrix__perm-col">Permission</th>
              @for (role of roles; track role) {
                <th class="kg-matrix__role-col">{{ role }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of matrix; track row.permission) {
              <tr>
                <td class="kg-matrix__perm">{{ row.label }}</td>
                @for (has of row.roles; track $index) {
                  <td class="kg-matrix__cell">
                    @if (has) {
                      <span class="kg-matrix__check">
                        <lucide-icon [img]="CheckIcon" size="12" />
                      </span>
                    } @else {
                      <span class="kg-matrix__cross">
                        <lucide-icon [img]="XIcon" size="12" />
                      </span>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .kg-matrix-wrapper { overflow-x: auto; }
    .kg-matrix {
      width: 100%; border-collapse: collapse; font-size: 13px;
    }
    .kg-matrix thead { background: var(--kg-bg-secondary); border-bottom: 1px solid var(--kg-border); }
    .kg-matrix th {
      padding: 12px 16px; font-size: 11px; font-weight: 600;
      text-transform: uppercase; letter-spacing: 0.05em; color: var(--kg-text-secondary);
    }
    .kg-matrix__perm-col { text-align: left; min-width: 200px; }
    .kg-matrix__role-col { text-align: center; min-width: 100px; }
    .kg-matrix tbody tr { border-bottom: 1px solid var(--kg-border); transition: background-color 0.15s; }
    .kg-matrix tbody tr:last-child { border-bottom: none; }
    .kg-matrix tbody tr:hover { background: var(--kg-bg-secondary); }
    .kg-matrix__perm { padding: 12px 16px; font-weight: 500; color: var(--kg-text-primary); text-align: left; }
    .kg-matrix__cell { padding: 12px 16px; text-align: center; }
    .kg-matrix__check {
      display: inline-flex; align-items: center; justify-content: center;
      width: 20px; height: 20px; border-radius: 50%;
      background: #D1FAE5; color: #059669;
    }
    .kg-matrix__cross {
      display: inline-flex; align-items: center; justify-content: center;
      width: 20px; height: 20px; border-radius: 50%;
      background: var(--kg-bg-muted); color: var(--kg-text-secondary);
    }
  `],
})
export class AdminUsersComponent {
  readonly ShieldIcon   = Shield;
  readonly UserPlusIcon = UserPlus;
  readonly CheckIcon    = Check;
  readonly XIcon        = X;

  readonly matrix = PERMISSION_MATRIX;
  readonly roles  = ROLE_HEADERS;
}
