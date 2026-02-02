import { test, expect } from '@playwright/test';

test.describe('Full User Journey', () => {
  const uniqueEmail = `journey-test-${Date.now()}@example.com`;
  const password = 'TestPassword123!';

  test('complete user journey from registration to expense tracking', async ({ page }) => {
    // Step 1: Register
    await test.step('Register new account', async () => {
      await page.goto('/register');

      await page.fill('input[type="email"]', uniqueEmail);
      await page.fill('input[type="password"]', password);

      const nameField = page.locator('input[name="name"], input[placeholder*="name"]').first();
      if (await nameField.isVisible()) {
        await nameField.fill('Journey Test User');
      }

      await page.click('button[type="submit"]');
      await expect(page).toHaveURL(/\/$|dashboard/, { timeout: 10000 });
    });

    // Step 2: View empty dashboard
    await test.step('View empty dashboard', async () => {
      await expect(page.locator('text=/Balance|Dashboard/i').first()).toBeVisible();
    });

    // Step 3: Add income transaction
    await test.step('Add income transaction', async () => {
      await page.click('a[href*="transactions"], text=Transactions');
      await page.click('button:has-text("Add Transaction"), button:has-text("Add")');

      await page.click('button:has-text("Income")');
      await page.fill('input[type="number"]', '5000');
      await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Monthly Salary');
      await page.click('button[type="submit"], button:has-text("Add Transaction")');

      await expect(page.locator('text=Monthly Salary').first()).toBeVisible({ timeout: 5000 });
    });

    // Step 4: Add expense transactions
    await test.step('Add expense transactions', async () => {
      // Expense 1: Rent
      await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
      await page.click('button:has-text("Expense")');
      await page.fill('input[type="number"]', '1500');
      await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Rent Payment');
      await page.click('button[type="submit"], button:has-text("Add Transaction")');
      await expect(page.locator('text=Rent Payment').first()).toBeVisible({ timeout: 5000 });

      // Expense 2: Groceries
      await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
      await page.fill('input[type="number"]', '300');
      await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Weekly Groceries');
      await page.click('button[type="submit"], button:has-text("Add Transaction")');
      await expect(page.locator('text=Weekly Groceries').first()).toBeVisible({ timeout: 5000 });

      // Expense 3: Utilities
      await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
      await page.fill('input[type="number"]', '150');
      await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Utility Bills');
      await page.click('button[type="submit"], button:has-text("Add Transaction")');
      await expect(page.locator('text=Utility Bills').first()).toBeVisible({ timeout: 5000 });
    });

    // Step 5: Verify transaction filters
    await test.step('Verify transaction filters', async () => {
      // Filter by income
      await page.click('button:has-text("Income")');
      await expect(page.locator('text=Monthly Salary')).toBeVisible();
      await expect(page.locator('text=Rent Payment')).not.toBeVisible();

      // Filter by expense
      await page.click('button:has-text("Expense")');
      await expect(page.locator('text=Rent Payment')).toBeVisible();
      await expect(page.locator('text=Monthly Salary')).not.toBeVisible();

      // Show all
      await page.click('button:has-text("All")');
      await expect(page.locator('text=Monthly Salary')).toBeVisible();
      await expect(page.locator('text=Rent Payment')).toBeVisible();
    });

    // Step 6: Check dashboard stats
    await test.step('Verify dashboard reflects transactions', async () => {
      await page.click('a[href="/"], text=Dashboard');

      // Should show balance (5000 - 1500 - 300 - 150 = 3050)
      await expect(page.locator('text=/3,050|3050/').first()).toBeVisible({ timeout: 5000 });

      // Should show income
      await expect(page.locator('text=/5,000|5000/').first()).toBeVisible();

      // Should show expenses (1950)
      await expect(page.locator('text=/1,950|1950/').first()).toBeVisible();
    });

    // Step 7: Edit a transaction
    await test.step('Edit a transaction', async () => {
      await page.click('a[href*="transactions"], text=Transactions');

      const transactionRow = page.locator('text=Weekly Groceries').first().locator('xpath=ancestor::*[contains(@class, "group")]');
      await transactionRow.hover();
      await transactionRow.locator('button:has(svg)').first().click();

      await page.fill('input[type="number"]', '350');
      await page.click('button[type="submit"], button:has-text("Save")');

      await expect(page.locator('text=350').first()).toBeVisible({ timeout: 5000 });
    });

    // Step 8: Delete a transaction
    await test.step('Delete a transaction', async () => {
      page.on('dialog', dialog => dialog.accept());

      const transactionRow = page.locator('text=Utility Bills').first().locator('xpath=ancestor::*[contains(@class, "group")]');
      await transactionRow.hover();
      await transactionRow.locator('button').last().click();

      await expect(page.locator('text=Utility Bills')).not.toBeVisible({ timeout: 5000 });
    });

    // Step 9: Check recurring transactions (if available)
    await test.step('Check recurring transactions section', async () => {
      const recurringLink = page.locator('a[href*="recurring"], text=Recurring');
      if (await recurringLink.isVisible()) {
        await recurringLink.click();
        await expect(page).toHaveURL(/recurring/);
        await expect(page.locator('h1, h2').filter({ hasText: /recurring/i })).toBeVisible();
      }
    });

    // Step 10: Logout
    await test.step('Logout successfully', async () => {
      await page.click('text=/logout|sign out/i');
      await expect(page).toHaveURL(/login/);
    });

    // Step 11: Login again and verify data persists
    await test.step('Login and verify data persists', async () => {
      await page.fill('input[type="email"]', uniqueEmail);
      await page.fill('input[type="password"]', password);
      await page.click('button[type="submit"]');

      await expect(page).toHaveURL(/\/$|dashboard/, { timeout: 10000 });

      // Go to transactions and verify data
      await page.click('a[href*="transactions"], text=Transactions');
      await expect(page.locator('text=Monthly Salary')).toBeVisible();
      await expect(page.locator('text=Rent Payment')).toBeVisible();
      await expect(page.locator('text=Weekly Groceries')).toBeVisible();
    });
  });
});
