import { test, expect } from '@playwright/test';

/**
 * Browser E2E tests for sidebar navigation and page access (Journey J2).
 * Verifies Angular SPA loads, sidebar renders, and all routes navigate correctly.
 */

const FORM_NAV_ITEMS = [
  { label: 'Addresses', route: '/forms/addresses', title: 'Addresses' },
  { label: 'Clients', route: '/forms/clients', title: 'Clients' },
  { label: 'Reservation Statuses', route: '/forms/reservation-statuses', title: 'Reservation Statuses' },
  { label: 'Payment Methods', route: '/forms/payment-methods', title: 'Payment Methods' },
  { label: 'Payments', route: '/forms/payments', title: 'Payments' },
  { label: 'Reservations', route: '/forms/reservations', title: 'Reservations' },
  { label: 'Room Statuses', route: '/forms/room-statuses', title: 'Room Statuses' },
  { label: 'Room Types', route: '/forms/room-types', title: 'Room Types' },
  { label: 'Rooms', route: '/forms/rooms', title: 'Rooms' },
  { label: 'Rates', route: '/forms/rates', title: 'Rates' },
  { label: 'Room Reservations', route: '/forms/room-reservations', title: 'Room Reservations' },
];

const REPORT_NAV_ITEMS = [
  { label: 'Payment Methods', route: '/reports/payment-methods', title: 'Payment Methods Report' },
  { label: 'Room Statuses', route: '/reports/room-statuses', title: 'Room Statuses Report' },
  { label: 'Client Reservations', route: '/reports/client-reservations', title: 'Client Reservations Report' },
];

test.describe('Navigation & Page Access (Browser E2E)', () => {
  test('app loads at root URL with toolbar and sidebar', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('mat-toolbar')).toContainText('Hotel Reservations');
    await expect(page.locator('mat-sidenav')).toBeVisible();

    // Verify logo/brand link
    await expect(page.locator('.logo-link')).toContainText('Reservations');
  });

  test('sidebar contains Forms group with all 11 nav items', async ({ page }) => {
    await page.goto('/');

    const formsGroup = page.locator('.nav-group').filter({ hasText: 'Forms' });
    await expect(formsGroup).toBeVisible();

    for (const item of FORM_NAV_ITEMS) {
      const navLink = formsGroup.locator(`a[mat-list-item][href="${item.route}"]`);
      await expect(navLink).toBeVisible();
      await expect(navLink).toContainText(item.label);
    }
  });

  test('sidebar contains Reports group with all 3 nav items', async ({ page }) => {
    await page.goto('/');

    const reportsGroup = page.locator('.nav-group').filter({ hasText: 'Reports' });
    await expect(reportsGroup).toBeVisible();

    for (const item of REPORT_NAV_ITEMS) {
      const navLink = reportsGroup.locator('a[mat-list-item]', { hasText: item.label });
      await expect(navLink).toBeVisible();
    }
  });

  for (const item of FORM_NAV_ITEMS) {
    test(`navigating to ${item.label} renders page with title`, async ({ page }) => {
      await page.goto('/');

      // Click the sidebar nav link
      const navLink = page.locator('mat-sidenav a[mat-list-item]', { hasText: item.label }).first();
      await navLink.click();

      // Verify URL changed
      await expect(page).toHaveURL(new RegExp(item.route.replace('/', '\\/')));

      // Verify page title renders
      await expect(page.locator('.page-title')).toContainText(item.title);
    });
  }

  for (const item of REPORT_NAV_ITEMS) {
    test(`navigating to report ${item.label} renders page with title`, async ({ page }) => {
      await page.goto('/');

      // For reports group, click on the specific link
      const reportsGroup = page.locator('.nav-group').filter({ hasText: 'Reports' });
      const navLink = reportsGroup.locator('a[mat-list-item]', { hasText: item.label });
      await navLink.click();

      await expect(page).toHaveURL(new RegExp(item.route.replace('/', '\\/')));
      await expect(page.locator('.page-title')).toContainText(item.title);
    });
  }

  test('active nav link is highlighted', async ({ page }) => {
    await page.goto('/forms/addresses');

    const activeLink = page.locator('mat-sidenav a.active-link');
    await expect(activeLink).toBeVisible();
    await expect(activeLink).toContainText('Addresses');
  });

  test('unknown route redirects to home', async ({ page }) => {
    await page.goto('/nonexistent-page');
    await expect(page).toHaveURL('/');
  });
});
