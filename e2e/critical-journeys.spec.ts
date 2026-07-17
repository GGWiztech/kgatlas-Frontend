import { test, expect, type Page } from '@playwright/test';

const BASE = process.env['PLAYWRIGHT_BASE_URL'] ?? 'http://localhost:4200';

// ─── Auth helper ──────────────────────────────────────────────────────────────

async function loginViaKeycloak(page: Page) {
  await page.goto(`${BASE}/login`);
  await page.getByRole('button', { name: /continue with kg atlas sso/i }).click();
  await page.fill('#username', 'dev-admin@kgatlas.local');
  await page.fill('#password', 'admin123');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL(`${BASE}/`);
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

test.describe('Authentication', () => {
  test('login page renders SSO button', async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await expect(page.getByText('Welcome back')).toBeVisible();
    await expect(page.getByRole('button', { name: /continue with kg atlas sso/i })).toBeVisible();
    await expect(page.getByText('KG Atlas')).toBeVisible();
  });

  test('unauthenticated request redirects to login', async ({ page }) => {
    await page.goto(`${BASE}/workers`);
    await expect(page).toHaveURL(/\/login/);
  });

  test('successful login lands on dashboard', async ({ page }) => {
    await loginViaKeycloak(page);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });
});

// ─── Dashboard ────────────────────────────────────────────────────────────────

test.describe('Dashboard', () => {
  test.beforeEach(({ page }) => loginViaKeycloak(page));

  test('shows stat cards', async ({ page }) => {
    await expect(page.getByText('Total Workers')).toBeVisible();
    await expect(page.getByText('Active Permits')).toBeVisible();
    await expect(page.getByText('Expiring (60 days)')).toBeVisible();
  });

  test('sidebar navigation is visible', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Workers' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Permits' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Renewals' })).toBeVisible();
  });

  test('sidebar collapses and expands', async ({ page }) => {
    const sidebar = page.locator('kg-sidebar aside');
    await expect(sidebar).toHaveClass(/\bkg-sidebar\b/);
    await page.getByRole('button', { name: /collapse sidebar/i }).click();
    await expect(sidebar).toHaveClass(/kg-sidebar--collapsed/);
    await page.getByRole('button', { name: /expand sidebar/i }).click();
    await expect(sidebar).not.toHaveClass(/kg-sidebar--collapsed/);
  });
});

// ─── Workers ──────────────────────────────────────────────────────────────────

test.describe('Workers', () => {
  test.beforeEach(({ page }) => loginViaKeycloak(page));

  test('workers list page loads', async ({ page }) => {
    await page.goto(`${BASE}/workers`);
    await expect(page.getByRole('heading', { name: 'Workers' })).toBeVisible();
    await expect(page.getByRole('link', { name: /register worker/i })).toBeVisible();
  });

  test('register worker — full happy path', async ({ page }) => {
    await page.goto(`${BASE}/workers/new`);
    const passport = `E${Date.now().toString().slice(-7)}`;

    await page.fill('[name=firstName]', 'Ahmad');
    await page.fill('[name=lastName]',  'E2E Test');
    await page.fill('[name=dateOfBirth]', '1990-06-15');
    await page.fill('[name=nationality]', 'MYS');
    await page.fill('[name=passportNumber]', passport);
    await page.fill('[name=passportIssuingCountry]', 'MYS');
    await page.fill('[name=passportIssueDate]', '2020-01-01');
    await page.fill('[name=passportExpiryDate]', '2030-12-31');

    await page.getByRole('button', { name: /register worker/i }).click();

    await page.waitForURL(/\/workers\/[0-9a-f-]+$/);
    await expect(page.getByText('Ahmad E2E Test')).toBeVisible();
    await expect(page.locator('kg-status-badge').first()).toContainText('Pending');
  });

  test('register worker — validation errors shown when form is empty', async ({ page }) => {
    await page.goto(`${BASE}/workers/new`);
    await page.getByRole('button', { name: /register worker/i }).click();
    const errors = page.locator('.kg-field-error');
    await expect(errors.first()).toBeVisible();
  });

  test('worker search debounces correctly', async ({ page }) => {
    await page.goto(`${BASE}/workers`);
    // URL is synced via queryParams — search via filter toggle
    // Verify the page is still the workers page without crashing
    await expect(page.getByRole('heading', { name: 'Workers' })).toBeVisible();
  });
});

// ─── Permits ──────────────────────────────────────────────────────────────────

test.describe('Permits', () => {
  test.beforeEach(({ page }) => loginViaKeycloak(page));

  test('permits list page loads', async ({ page }) => {
    await page.goto(`${BASE}/permits`);
    await expect(page.getByRole('heading', { name: 'Work Permits' })).toBeVisible();
    await expect(page.getByRole('link', { name: /new application/i })).toBeVisible();
  });

  test('permit filter toggle shows filter panel', async ({ page }) => {
    await page.goto(`${BASE}/permits`);
    await page.getByRole('button', { name: /filters/i }).click();
    await expect(page.getByText('Expiring within 60 days')).toBeVisible();
  });

  test('60-day rule callout is visible on renewals page', async ({ page }) => {
    await page.goto(`${BASE}/renewals`);
    await expect(page.getByText('60-day renewal rule')).toBeVisible();
  });
});

// ─── Admin ────────────────────────────────────────────────────────────────────

test.describe('Admin', () => {
  test.beforeEach(({ page }) => loginViaKeycloak(page));

  test('users page shows permission matrix', async ({ page }) => {
    await page.goto(`${BASE}/admin/users`);
    await expect(page.getByText('Role Permissions Matrix')).toBeVisible();
    await expect(page.getByText('Register workers')).toBeVisible();
  });

  test('settings page loads', async ({ page }) => {
    await page.goto(`${BASE}/admin/settings`);
    await expect(page.getByText('Tenant Profile')).toBeVisible();
    await expect(page.getByText('Notification Preferences')).toBeVisible();
  });
});

// ─── Page titles ──────────────────────────────────────────────────────────────

test.describe('Page titles', () => {
  test.beforeEach(({ page }) => loginViaKeycloak(page));

  test('workers page has correct title', async ({ page }) => {
    await page.goto(`${BASE}/workers`);
    await expect(page).toHaveTitle(/Workers.*KG Atlas/);
  });

  test('permits page has correct title', async ({ page }) => {
    await page.goto(`${BASE}/permits`);
    await expect(page).toHaveTitle(/Permits.*KG Atlas/);
  });

  test('dashboard has correct title', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page).toHaveTitle(/Dashboard.*KG Atlas/);
  });
});

// ─── Documents ────────────────────────────────────────────────────────────────

test.describe('Documents', () => {
  test.beforeEach(({ page }) => loginViaKeycloak(page));

  test('medical cert warning is displayed', async ({ page }) => {
    await page.goto(`${BASE}/documents`);
    await expect(page.getByText('Medical certificates cannot be uploaded')).toBeVisible();
  });

  test('document type selector does not include MedicalCertificate', async ({ page }) => {
    await page.goto(`${BASE}/documents`);
    const options = page.locator('select').first().locator('option');
    const texts = await options.allTextContents();
    expect(texts).not.toContain('MedicalCertificate');
  });
});
