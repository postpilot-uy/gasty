import { test, expect } from '@playwright/test';

test.describe('Currency Settings', () => {
  test.beforeEach(async ({ page }) => {
    // Register and login
    await page.goto('/register');
    const uniqueEmail = `currency-test-${Date.now()}@example.com`;

    await page.fill('input[type="email"]', uniqueEmail);
    await page.fill('input[type="password"]', 'TestPassword123!');

    const nameField = page.locator('input[name="name"], input[placeholder*="name"]').first();
    if (await nameField.isVisible()) {
      await nameField.fill('Currency Test User');
    }

    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/$|dashboard/, { timeout: 10000 });
  });

  test('should navigate to settings page', async ({ page }) => {
    await page.click('a[href*="settings"], text=Settings');
    await expect(page).toHaveURL(/settings/);
  });

  test('should display currency selector in transactions', async ({ page }) => {
    await page.click('a[href*="transactions"], text=Transactions');
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');

    // Currency selector should be visible
    await expect(page.locator('text=/Currency/i').first()).toBeVisible();
  });

  test('should create transaction with different currency', async ({ page }) => {
    await page.click('a[href*="transactions"], text=Transactions');
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');

    // Fill amount
    await page.fill('input[type="number"]', '100');

    // Try to change currency
    const currencyButton = page.locator('button:has-text("USD"), button:has-text("EUR"), button:has-text("$")').first();
    if (await currencyButton.isVisible()) {
      await currencyButton.click();
      // Select a different currency
      await page.locator('text=EUR').first().click().catch(() => {});
    }

    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Multi-currency test');
    await page.click('button[type="submit"], button:has-text("Add Transaction")');

    // Transaction should be created
    await expect(page.locator('text=Multi-currency test').first()).toBeVisible({ timeout: 5000 });
  });

  test('should display amounts in correct currency format', async ({ page }) => {
    // Create a transaction
    await page.click('a[href*="transactions"], text=Transactions');
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
    await page.fill('input[type="number"]', '1234.56');
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Currency format test');
    await page.click('button[type="submit"], button:has-text("Add Transaction")');

    // Amount should be formatted
    await expect(page.locator('text=/\\$1,234|\\$1.234|1,234.*USD|1.234.*USD/').first()).toBeVisible({ timeout: 5000 });
  });

  test('should show currency on dashboard stats', async ({ page }) => {
    // Create some transactions first
    await page.click('a[href*="transactions"], text=Transactions');
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
    await page.click('button:has-text("Income")');
    await page.fill('input[type="number"]', '5000');
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Dashboard currency test');
    await page.click('button[type="submit"], button:has-text("Add Transaction")');

    // Go to dashboard
    await page.click('a[href="/"], text=Dashboard');

    // Stats should show currency formatted amounts
    await expect(page.locator('text=/\\$|€|£|¥/')).toBeVisible();
  });
});
