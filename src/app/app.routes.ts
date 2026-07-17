import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth routes — public
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },

  // App shell — protected
  {
    path: '',
    loadComponent: () =>
      import('./shared/components/shell/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        title: 'Dashboard | KG Atlas',
      },
      {
        path: 'workers',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/workers/list/worker-list.component').then((m) => m.WorkerListComponent),
            title: 'Workers | KG Atlas',
          },
          {
            path: 'new',
            loadComponent: () =>
              import('./features/workers/new/worker-new.component').then((m) => m.WorkerNewComponent),
            title: 'Register Worker | KG Atlas',
          },
          {
            path: ':workerId',
            loadComponent: () =>
              import('./features/workers/detail/worker-detail.component').then((m) => m.WorkerDetailComponent),
            title: 'Worker | KG Atlas',
          },
        ],
      },
      {
        path: 'permits',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/permits/list/permit-list.component').then((m) => m.PermitListComponent),
            title: 'Permits | KG Atlas',
          },
          {
            path: 'new',
            loadComponent: () =>
              import('./features/permits/new/permit-new.component').then((m) => m.PermitNewComponent),
            title: 'Create Permit | KG Atlas',
          },
          {
            path: ':permitId',
            loadComponent: () =>
              import('./features/permits/detail/permit-detail.component').then((m) => m.PermitDetailComponent),
            title: 'Permit | KG Atlas',
          },
        ],
      },
      {
        path: 'employment',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/employment/list/employment-list.component').then((m) => m.EmploymentListComponent),
            title: 'Employment | KG Atlas',
          },
          {
            path: 'new',
            loadComponent: () =>
              import('./features/employment/new/employment-new.component').then((m) => m.EmploymentNewComponent),
            title: 'Open Employment Case | KG Atlas',
          },
          {
            path: ':caseId',
            loadComponent: () =>
              import('./features/employment/detail/employment-detail.component').then((m) => m.EmploymentDetailComponent),
            title: 'Employment Case | KG Atlas',
          },
        ],
      },
      {
        path: 'renewals',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/renewals/list/renewals-list.component').then((m) => m.RenewalsListComponent),
            title: 'Renewals | KG Atlas',
          },
          {
            path: 'new',
            loadComponent: () =>
              import('./features/renewals/new/renewals-new.component').then((m) => m.RenewalsNewComponent),
            title: 'Initiate Renewal | KG Atlas',
          },
        ],
      },
      {
        path: 'medical',
        loadComponent: () =>
          import('./features/medical/list/medical-list.component').then((m) => m.MedicalListComponent),
        title: 'Medical | KG Atlas',
      },
      {
        path: 'travel',
        loadComponent: () =>
          import('./features/travel/list/travel-list.component').then((m) => m.TravelListComponent),
        title: 'Travel | KG Atlas',
      },
      {
        path: 'arrivals',
        loadComponent: () =>
          import('./features/arrivals/list/arrivals-list.component').then((m) => m.ArrivalsListComponent),
        title: 'Arrivals | KG Atlas',
      },
      {
        path: 'documents',
        loadComponent: () =>
          import('./features/documents/upload/document-upload.component').then((m) => m.DocumentUploadComponent),
        title: 'Documents | KG Atlas',
      },
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/reports/reports.component').then((m) => m.ReportsComponent),
        title: 'Reports | KG Atlas',
      },
      // Admin routes — role-gated
      {
        path: 'admin',
        canActivate: [adminGuard],
        children: [
          {
            path: 'users',
            loadComponent: () =>
              import('./features/admin/users/admin-users.component').then((m) => m.AdminUsersComponent),
            title: 'Users & Roles | KG Atlas',
          },
          {
            path: 'settings',
            loadComponent: () =>
              import('./features/admin/settings/admin-settings.component').then((m) => m.AdminSettingsComponent),
            title: 'Settings | KG Atlas',
          },
        ],
      },
    ],
  },

  // Redirect unknown routes
  { path: '**', redirectTo: '' },
];
