# KG Atlas — Angular 21 Frontend

> **Stack:** Angular 21.2.4 · Zoneless Change Detection · Signal-based state · Angular Material  
> **Auth:** Keycloak OIDC via `angular-oauth2-oidc`  
> **API:** KG Atlas API (`http://localhost:5000` in dev)

---

## Project Structure

```
src/
├── app/
│   ├── app.component.ts        # Root component (RouterOutlet only)
│   ├── app.config.ts           # provideExperimentalZonelessChangeDetection + all providers
│   ├── app.routes.ts           # Lazy-loaded route tree
│   │
│   ├── core/
│   │   ├── auth/
│   │   │   └── auth.service.ts         # Keycloak OIDC, signal-based session
│   │   ├── api/
│   │   │   ├── api.service.ts          # Base HTTP wrapper
│   │   │   ├── workers-api.service.ts  # Worker CRUD + lifecycle
│   │   │   ├── permits-api.service.ts  # Permit lifecycle + renewal eligibility
│   │   │   ├── employment-api.service.ts
│   │   │   ├── medical-api.service.ts
│   │   │   ├── documents-api.service.ts
│   │   │   └── renewals-api.service.ts
│   │   ├── guards/
│   │   │   └── auth.guard.ts          # authGuard + adminGuard (functional)
│   │   ├── interceptors/
│   │   │   ├── auth.interceptor.ts    # Bearer token injection
│   │   │   └── error.interceptor.ts   # 401/403/500 global handling
│   │   ├── models/
│   │   │   └── models.ts              # All TS interfaces matching API DTOs
│   │   └── signals/
│   │       └── notification.service.ts # Signal-based toast queue
│   │
│   ├── features/
│   │   ├── auth/login/                # Login — Keycloak SSO button
│   │   ├── dashboard/                 # Dashboard — stats + expiry banner
│   │   ├── workers/
│   │   │   ├── list/                  # Worker list — URL-synced filters
│   │   │   ├── detail/               # Worker detail — profile/passport/permits/docs/medical
│   │   │   └── new/                  # Register worker — reactive form + Zod-equivalent validators
│   │   ├── permits/
│   │   │   ├── list/                  # Permit list — 60-day renewal highlight
│   │   │   └── detail/               # Permit detail — 5-step lifecycle stepper
│   │   ├── employment/
│   │   │   ├── list/                  # Employment case list
│   │   │   └── detail/               # Employment case detail + actions
│   │   ├── renewals/
│   │   │   ├── list/                  # Renewal pipeline + 60-day callout
│   │   │   └── new/                  # Initiate renewal with eligibility gate
│   │   ├── medical/list/              # Medical metadata list (no file uploads)
│   │   ├── travel/list/               # Travel — Phase 3 placeholder
│   │   ├── arrivals/list/             # Arrivals — Phase 3 placeholder
│   │   ├── documents/upload/          # Document upload with medical cert block
│   │   ├── reports/                   # Reports + permit expiry export table
│   │   └── admin/
│   │       ├── users/                 # Permission matrix (5 roles × 14 permissions)
│   │       └── settings/             # Tenant profile, notifications, security, theme
│   │
│   └── shared/
│       ├── components/
│       │   ├── shell/                 # App shell (Sidebar + TopBar + RouterOutlet)
│       │   ├── sidebar/               # Collapsible nav, role-gated admin section
│       │   ├── topbar/                # User menu, notifications, sign-out
│       │   ├── status-badge/          # Signal input, 14 status colours
│       │   ├── pagination/            # Signal-based, emits pageChange
│       │   ├── confirm-dialog/        # 3 variants, optional reason field
│       │   └── toast/                 # Toast container driven by NotificationService
│       └── pipes/
│           └── date.pipes.ts          # KgDatePipe · KgDateTimePipe · KgDaysUntilPipe · KgFileSizePipe · KgEnumLabelPipe
│
├── environments/               # environment.ts / development.ts / prod.ts
├── styles.scss                 # CSS variable design tokens + shared utility classes
└── index.html
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the API + Keycloak (from KGAtlas repo)
cd ../KGAtlas && docker compose up -d && dotnet run --project src/KGAtlas.Api

# 3. Start the Angular dev server
npm start
```

Open [http://localhost:4200](http://localhost:4200)

Default dev credentials: `dev-admin@kgatlas.local` / `admin123`

---

## Architecture Highlights

### Zoneless change detection (Angular 21)
All components use `provideExperimentalZonelessChangeDetection()` — no zone.js, no setTimeout/setInterval interference. Change detection is driven entirely by signal updates.

### Signal-based state
All API services use `signal()` + `computed()` for reactive state:
```typescript
private readonly _workers = signal<PagedList<WorkerSummary> | null>(null);
readonly workers = this._workers.asReadonly();
readonly totalCount = computed(() => this._workers()?.totalCount ?? 0);
```

### Functional guards and interceptors
```typescript
// auth.guard.ts — two guards in one file
export const authGuard: CanActivateFn = (route, state) => { ... };
export const adminGuard: CanActivateFn = (route, state) => { ... };

// auth.interceptor.ts — functional HTTP interceptor
export const authInterceptor: HttpInterceptorFn = (req, next) => { ... };
```

### Lazy loading with `loadComponent`
Every feature route uses `loadComponent` — no NgModules anywhere. Initial bundle excludes all feature code.

### Critical business rules enforced in UI
- **60-day renewal rule**: PermitListComponent highlights eligible rows + `RenewalsNewComponent` shows eligibility gate
- **Medical certificate storage prohibition**: `DocumentUploadComponent` excludes `MedicalCertificate` from type selector; `MedicalListComponent` shows explicit banner
- **RBAC**: Admin routes double-gated by `adminGuard` + `SidebarComponent` hides admin items unless role is present

---

## Running Tests

```bash
# Unit tests (Vitest)
npm test

# E2E (Playwright — requires running app + API)
npm run e2e

# E2E with UI mode
npm run e2e:ui
```

---

## Feature Status

| Route | Status |
|-------|--------|
| `/login` | ✅ Complete |
| `/` (dashboard) | ✅ Complete |
| `/workers` | ✅ Complete |
| `/workers/new` | ✅ Complete |
| `/workers/:id` | ✅ Complete |
| `/permits` | ✅ Complete |
| `/permits/:id` | ✅ Complete |
| `/employment` | ✅ Complete |
| `/employment/:id` | ✅ Complete |
| `/renewals` | ✅ Complete |
| `/renewals/new` | ✅ Complete |
| `/medical` | ✅ Complete (metadata-only) |
| `/documents` | ✅ Complete |
| `/reports` | ✅ Complete |
| `/admin/users` | ✅ Complete |
| `/admin/settings` | ✅ Complete |
| `/travel` | 🔜 Phase 3 |
| `/arrivals` | 🔜 Phase 3 |

---

*KG Atlas Angular Frontend · KG GILL Consulting · Confidential*
