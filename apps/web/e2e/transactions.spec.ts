import { test, expect } from '@playwright/test';

test.describe('Transactions', () => {
  // Helper to login before each test
  test.beforeEach(async ({ page }) => {
    // Register and login a fresh user
    await page.goto('/register');
    const uniqueEmail = `txn-test-${Date.now()}@example.com`;

    await page.fill('input[type="email"]', uniqueEmail);
    await page.fill('input[type="password"]', 'TestPassword123!');

    const nameField = page.locator('input[name="name"], input[placeholder*="name"]').first();
    if (await nameField.isVisible()) {
      await nameField.fill('Transaction Test User');
    }

    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/$|dashboard/, { timeout: 10000 });
  });

  test('should navigate to transactions page', async ({ page }) => {
    await page.click('a[href*="transactions"], text=Transactions');
    await expect(page).toHaveURL(/transactions/);
    await expect(page.locator('h1, h2').filter({ hasText: /transactions/i })).toBeVisible();
  });

  test('should open add transaction modal', async ({ page }) => {
    await page.click('a[href*="transactions"], text=Transactions');

    // Click add transaction button
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');

    // Modal should be visible
    await expect(page.locator('text=/Add Transaction/i').first()).toBeVisible();
    await expect(page.locator('input[type="number"]').first()).toBeVisible();
  });

  test('should create an expense transaction', async ({ page }) => {
    await page.click('a[href*="transactions"], text=Transactions');
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');

    // Select expense type (usually default)
    await page.click('button:has-text("Expense")').catch(() => {});

    // Fill amount
    await page.fill('input[type="number"]', '50');

    // Fill description
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Test grocery shopping');

    // Select date (should default to today)
    const dateInput = page.locator('input[type="date"]');
    if (await dateInput.isVisible()) {
      const today = new Date().toISOString().split('T')[0];
      await dateInput.fill(today);
    }

    // Submit
    await page.click('button[type="submit"], button:has-text("Add Transaction")');

    // Wait for modal to close
    await expect(page.locator('input[type="number"]')).not.toBeVisible({ timeout: 5000 });

    // Transaction should appear in the list
    await expect(page.locator('text=Test grocery shopping').first()).toBeVisible();
  });

  test('should create an income transaction', async ({ page }) => {
    await page.click('a[href*="transactions"], text=Transactions');
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');

    // Select income type
    await page.click('button:has-text("Income")');

    // Fill amount
    await page.fill('input[type="number"]', '1000');

    // Fill description
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Monthly salary');

    // Submit
    await page.click('button[type="submit"], button:has-text("Add Transaction")');

    // Transaction should appear
    await expect(page.locator('text=Monthly salary').first()).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=+').first()).toBeVisible();
  });

  test('should filter transactions by type', async ({ page }) => {
    // First create both expense and income
    await page.click('a[href*="transactions"], text=Transactions');

    // Create expense
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
    await page.fill('input[type="number"]', '25');
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Filter test expense');
    await page.click('button[type="submit"], button:has-text("Add Transaction")');
    await expect(page.locator('text=Filter test expense').first()).toBeVisible({ timeout: 5000 });

    // Create income
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
    await page.click('button:has-text("Income")');
    await page.fill('input[type="number"]', '100');
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Filter test income');
    await page.click('button[type="submit"], button:has-text("Add Transaction")');
    await expect(page.locator('text=Filter test income').first()).toBeVisible({ timeout: 5000 });

    // Filter by income
    await page.click('button:has-text("Income")');
    await expect(page.locator('text=Filter test income')).toBeVisible();
    await expect(page.locator('text=Filter test expense')).not.toBeVisible();

    // Filter by expense
    await page.click('button:has-text("Expense")');
    await expect(page.locator('text=Filter test expense')).toBeVisible();
    await expect(page.locator('text=Filter test income')).not.toBeVisible();

    // Show all
    await page.click('button:has-text("All")');
    await expect(page.locator('text=Filter test expense')).toBeVisible();
    await expect(page.locator('text=Filter test income')).toBeVisible();
  });

  test('should edit a transaction', async ({ page }) => {
    await page.click('a[href*="transactions"], text=Transactions');

    // Create a transaction first
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
    await page.fill('input[type="number"]', '75');
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Edit me');
    await page.click('button[type="submit"], button:has-text("Add Transaction")');
    await expect(page.locator('text=Edit me').first()).toBeVisible({ timeout: 5000 });

    // Click edit button (hover over the transaction first)
    const transactionRow = page.locator('text=Edit me').first().locator('xpath=ancestor::*[contains(@class, "group")]');
    await transactionRow.hover();
    await transactionRow.locator('button:has(svg), [aria-label*="edit"]').first().click();

    // Change the description
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Edited transaction');
    await page.click('button[type="submit"], button:has-text("Save")');

    // Should see updated transaction
    await expect(page.locator('text=Edited transaction').first()).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Edit me')).not.toBeVisible();
  });

  test('should delete a transaction', async ({ page }) => {
    await page.click('a[href*="transactions"], text=Transactions');

    // Create a transaction first
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
    await page.fill('input[type="number"]', '99');
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Delete me');
    await page.click('button[type="submit"], button:has-text("Add Transaction")');
    await expect(page.locator('text=Delete me').first()).toBeVisible({ timeout: 5000 });

    // Handle the confirmation dialog
    page.on('dialog', dialog => dialog.accept());

    // Click delete button
    const transactionRow = page.locator('text=Delete me').first().locator('xpath=ancestor::*[contains(@class, "group")]');
    await transactionRow.hover();
    await transactionRow.locator('button:has(svg[class*="trash"]), button:has(svg[class*="Trash"])').first().click();

    // Transaction should be gone
    await expect(page.locator('text=Delete me')).not.toBeVisible({ timeout: 5000 });
  });
});
