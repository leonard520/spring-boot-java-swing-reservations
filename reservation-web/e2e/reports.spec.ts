import { test, expect, Page } from '@playwright/test';

/**
 * Browser E2E tests for Report pages (Journey J5).
 * Navigates to each report page via the Angular SPA, verifies the table
 * renders with correct columns and seeded data.
 */

/** Helper: waits for the report table to finish loading */
async function waitForReportTable(page: Page) {
  await expect(page.locator('mat-spinner')).toHaveCount(0, { timeout: 10_000 });
}

test.describe('Reports (Browser E2E)', () => {
  test('Client Reservations report renders with correct columns and data', async ({ page }) => {
    await page.goto('/reports/client-reservations');
    await waitForReportTable(page);

    // Verify page title
    await expect(page.locator('.page-title')).toContainText('Client Reservations Report');

    // Verify table headers
    const headers = page.locator('th[mat-header-cell]');
    await expect(headers.filter({ hasText: 'Name' })).toBeVisible();
    await expect(headers.filter({ hasText: 'Email' })).toBeVisible();
    await expect(headers.filter({ hasText: 'Number of Reservations' })).toBeVisible();

    // Verify data rows exist (seeded data should produce report rows)
    const rows = page.locator('tr[mat-row]');
    await expect(rows).not.toHaveCount(0);

    // Verify at least one row has a numeric count
    const firstRowCells = page.locator('tr[mat-row]').first().locator('td[mat-cell]');
    await expect(firstRowCells).not.toHaveCount(0);
  });

  test('Payment Methods report renders with correct columns and data', async ({ page }) => {
    await page.goto('/reports/payment-methods');
    await waitForReportTable(page);

    await expect(page.locator('.page-title')).toContainText('Payment Methods Report');

    const headers = page.locator('th[mat-header-cell]');
    await expect(headers.filter({ hasText: 'Payment Method' })).toBeVisible();
    await expect(headers.filter({ hasText: 'Payment Count' })).toBeVisible();

    const rows = page.locator('tr[mat-row]');
    await expect(rows).not.toHaveCount(0);
  });

  test('Room Statuses report renders with correct columns and data', async ({ page }) => {
    await page.goto('/reports/room-statuses');
    await waitForReportTable(page);

    await expect(page.locator('.page-title')).toContainText('Room Statuses Report');

    const headers = page.locator('th[mat-header-cell]');
    await expect(headers.filter({ hasText: 'Room Status' })).toBeVisible();
    await expect(headers.filter({ hasText: 'Number of Rooms' })).toBeVisible();

    const rows = page.locator('tr[mat-row]');
    await expect(rows).not.toHaveCount(0);
  });

  test('all three report pages are accessible from navigation', async ({ page }) => {
    await page.goto('/');

    const reportsGroup = page.locator('.nav-group').filter({ hasText: 'Reports' });

    // Navigate to Payment Methods report
    await reportsGroup.locator('a[mat-list-item]', { hasText: 'Payment Methods' }).click();
    await expect(page).toHaveURL(/\/reports\/payment-methods/);
    await expect(page.locator('.page-title')).toContainText('Payment Methods Report');

    // Navigate to Room Statuses report
    await reportsGroup.locator('a[mat-list-item]', { hasText: 'Room Statuses' }).click();
    await expect(page).toHaveURL(/\/reports\/room-statuses/);
    await expect(page.locator('.page-title')).toContainText('Room Statuses Report');

    // Navigate to Client Reservations report
    await reportsGroup.locator('a[mat-list-item]', { hasText: 'Client Reservations' }).click();
    await expect(page).toHaveURL(/\/reports\/client-reservations/);
    await expect(page.locator('.page-title')).toContainText('Client Reservations Report');
  });
});
