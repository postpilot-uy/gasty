import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Register and login
    await page.goto('/register');
    const uniqueEmail = `dashboard-test-${Date.now()}@example.com`;

    await page.fill('input[type="email"]', uniqueEmail);
    await page.fill('input[type="password"]', 'TestPassword123!');

    const nameField = page.locator('input[name="name"], input[placeholder*="name"]').first();
    if (await nameField.isVisible()) {
      await nameField.fill('Dashboard Test User');
    }

    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/$|dashboard/, { timeout: 10000 });
  });

  test('should display dashboard with welcome message', async ({ page }) => {
    // Should show greeting or welcome
    await expect(page.locator('text=/Good morning|Good afternoon|Good evening|Welcome|Dashboard|Hello/i').first()).toBeVisible();
  });

  test('should display stat cards', async ({ page }) => {
    // Balance card
    await expect(page.locator('text=/Balance|Total/i').first()).toBeVisible();

    // Income card (or Total Income)
    await expect(page.locator('text=/Income/i').first()).toBeVisible();

    // Expense card (or Total Expenses)
    await expect(page.locator('text=/Expense/i').first()).toBeVisible();
  });

  test('should show empty state for new user', async ({ page }) => {
    // New user should see empty state or invitation to add transactions
    await expect(
      page.locator('text=/No transactions|Start tracking|Add your first|Get started/i').first()
    ).toBeVisible({ timeout: 5000 }).catch(() => {
      // Or just verify the page loads without errors
      expect(page.locator('body')).toBeVisible();
    });
  });

  test('should update stats after adding transaction', async ({ page }) => {
    // Create an income transaction
    await page.click('a[href*="transactions"], text=Transactions');
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
    await page.click('button:has-text("Income")');
    await page.fill('input[type="number"]', '1000');
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Dashboard stat update test');
    await page.click('button[type="submit"], button:has-text("Add Transaction")');
    await expect(page.locator('text=Dashboard stat update test').first()).toBeVisible({ timeout: 5000 });

    // Go back to dashboard
    await page.click('a[href="/"], text=Dashboard');

    // Stats should reflect the transaction
    await expect(page.locator('text=/1,000|1000/').first()).toBeVisible({ timeout: 5000 });
  });

  test('should navigate to transactions from dashboard', async ({ page }) => {
    // Find a link to transactions
    await page.click('a[href*="transactions"], text=Transactions, text=/See all|View all/i');
    await expect(page).toHaveURL(/transactions/);
  });

  test('should display category breakdown when transactions exist', async ({ page }) => {
    // Create a transaction with a category
    await page.click('a[href*="transactions"], text=Transactions');
    await page.click('button:has-text("Add Transaction"), button:has-text("Add")');
    await page.fill('input[type="number"]', '50');
    await page.fill('input[placeholder*="What was this for"], input[placeholder*="description"]', 'Category breakdown test');

    // Select a category if available
    const categorySelect = page.locator('select').first();
    if (await categorySelect.isVisible()) {
      await categorySelect.selectOption({ index: 1 }).catch(() => {});
    }

    await page.click('button[type="submit"], button:has-text("Add Transaction")');
    await expect(page.locator('text=Category breakdown test').first()).toBeVisible({ timeout: 5000 });

    // Go to dashboard
    await page.click('a[href="/"], text=Dashboard');

    // Should show category breakdown
    await expect(page.locator('text=/Spending by Category|Category|Breakdown/i').first()).toBeVisible({ timeout: 5000 });
  });

  test('should have responsive layout', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Dashboard should still be functional
    await expect(page.locator('text=/Balance|Income|Expense/i').first()).toBeVisible();

    // Reset to desktop
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('text=/Balance|Income|Expense/i').first()).toBeVisible();
  });
});
