import { test, expect, Page } from '@playwright/test';

/**
 * Browser E2E tests for Address CRUD lifecycle (Journey J3).
 * Navigates to the Address page via the Angular SPA, interacts with
 * the UI (table, dialog, form, snackbar) and verifies rendered content.
 */

/** Helper: waits for the address table to finish loading (spinner gone, rows present) */
async function waitForTable(page: Page) {
  // Wait for any loading spinner to disappear
  await expect(page.locator('mat-spinner')).toHaveCount(0, { timeout: 10_000 });
  // Wait for at least one data row in the table
  await expect(page.locator('table[mat-table] tr[mat-row]').first()).toBeVisible({ timeout: 10_000 });
}

test.describe('Address CRUD (Browser E2E)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/forms/addresses');
    await waitForTable(page);
  });

  test('address list page renders with table and columns', async ({ page }) => {
    // Verify page title
    await expect(page.locator('.page-title')).toContainText('Addresses');

    // Verify Add button
    const addBtn = page.locator('button', { hasText: 'Add Address' });
    await expect(addBtn).toBeVisible();

    // Verify table headers
    const headers = page.locator('th[mat-header-cell]');
    await expect(headers.filter({ hasText: 'Street' })).toBeVisible();
    await expect(headers.filter({ hasText: 'House Number' })).toBeVisible();
    await expect(headers.filter({ hasText: 'City' })).toBeVisible();
    await expect(headers.filter({ hasText: 'Postal Code' })).toBeVisible();

    // Verify seeded data rows exist
    const rows = page.locator('tr[mat-row]');
    await expect(rows).not.toHaveCount(0);
  });

  test('create address via dialog, verify in table, then delete', async ({ page }) => {
    // Count initial rows
    const initialRows = await page.locator('tr[mat-row]').count();

    // Click Add Address button
    await page.locator('button', { hasText: 'Add Address' }).click();

    // Wait for dialog to open
    const dialog = page.locator('mat-dialog-container');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('h2')).toContainText('Add Address');

    // Fill the form
    await dialog.locator('input[formcontrolname="street"]').fill('Playwright Browser St');
    await dialog.locator('input[formcontrolname="houseNumber"]').fill('42');
    await dialog.locator('input[formcontrolname="flatNumber"]').fill('7B');
    await dialog.locator('input[formcontrolname="city"]').fill('BrowserCity');
    await dialog.locator('input[formcontrolname="postalCode"]').fill('99-001');

    // Click Save
    await dialog.locator('button', { hasText: 'Save' }).click();

    // Wait for dialog to close
    await expect(dialog).toBeHidden({ timeout: 10_000 });

    // Wait for snackbar success notification and for it to dismiss
    const createdSnackbar = page.locator('mat-snack-bar-container');
    await expect(createdSnackbar).toBeVisible({ timeout: 5_000 });
    await expect(createdSnackbar).toBeHidden({ timeout: 10_000 });

    // Wait for table to reload and verify new row count
    await waitForTable(page);
    await expect(page.locator('tr[mat-row]')).toHaveCount(initialRows + 1, { timeout: 10_000 });

    // Verify the new address appears in the table
    const tableText = page.locator('table[mat-table]');
    await expect(tableText).toContainText('Playwright Browser St');
    await expect(tableText).toContainText('BrowserCity');

    // Now delete the newly created row — find the row containing our street name
    const newRow = page.locator('tr[mat-row]', { hasText: 'Playwright Browser St' });
    await newRow.locator('button[aria-label="Delete"]').click();

    // Confirm deletion in the confirmation dialog
    const confirmDialog = page.locator('mat-dialog-container');
    await expect(confirmDialog).toBeVisible();
    await expect(confirmDialog).toContainText('Confirm Delete');
    await confirmDialog.locator('button', { hasText: 'Delete' }).click();

    // Wait for confirmation dialog to close
    await expect(confirmDialog).toBeHidden({ timeout: 10_000 });

    // Wait for delete snackbar and for it to dismiss
    const deleteSnackbar = page.locator('mat-snack-bar-container');
    await expect(deleteSnackbar).toBeVisible({ timeout: 5_000 });
    await expect(deleteSnackbar).toBeHidden({ timeout: 10_000 });

    // Verify row count is back to initial
    await waitForTable(page);
    await expect(page.locator('tr[mat-row]')).toHaveCount(initialRows, { timeout: 10_000 });

    // Verify the address is gone from the table
    await expect(page.locator('table[mat-table]')).not.toContainText('Playwright Browser St');
  });

  test('add dialog shows validation errors for empty fields', async ({ page }) => {
    // Open the Add Address dialog
    await page.locator('button', { hasText: 'Add Address' }).click();

    const dialog = page.locator('mat-dialog-container');
    await expect(dialog).toBeVisible();

    // Touch all fields without filling them (click in and tab out)
    const fields = ['street', 'houseNumber', 'flatNumber', 'city', 'postalCode'];
    for (const field of fields) {
      const input = dialog.locator(`input[formcontrolname="${field}"]`);
      await input.click();
      await input.blur();
    }

    // Try clicking Save to trigger validation
    await dialog.locator('button', { hasText: 'Save' }).click();

    // Verify mat-error messages appear
    await expect(dialog.locator('mat-error')).not.toHaveCount(0);
    await expect(dialog.locator('mat-error').first()).toBeVisible();

    // Close the dialog
    await dialog.locator('button', { hasText: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
  });
});
