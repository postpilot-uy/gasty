import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.beforeEach(async ({ page }) => {
    // Clear any existing auth state
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());
  });

  test('should display login page', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('h1, h2').filter({ hasText: /login|sign in/i })).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should display register page', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('h1, h2').filter({ hasText: /register|sign up|create account/i })).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should show error on invalid login credentials', async ({ page }) => {
    await page.goto('/login');

    await page.fill('input[type="email"]', 'invalid@example.com');
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');

    // Wait for error message
    await expect(page.locator('text=/invalid|error|incorrect/i').first()).toBeVisible({ timeout: 10000 });
  });

  test('should navigate between login and register', async ({ page }) => {
    await page.goto('/login');

    // Find and click register link
    await page.click('a[href*="register"], text=/sign up|register|create account/i');
    await expect(page).toHaveURL(/register/);

    // Go back to login
    await page.click('a[href*="login"], text=/sign in|login|already have/i');
    await expect(page).toHaveURL(/login/);
  });

  test('should redirect to login when accessing protected route without auth', async ({ page }) => {
    await page.goto('/');

    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });

  test('should register a new user', async ({ page }) => {
    await page.goto('/register');

    const uniqueEmail = `test-${Date.now()}@example.com`;

    // Fill registration form
    await page.fill('input[type="email"]', uniqueEmail);
    await page.fill('input[type="password"]', 'TestPassword123!');

    // Fill name if field exists
    const nameField = page.locator('input[name="name"], input[placeholder*="name"]').first();
    if (await nameField.isVisible()) {
      await nameField.fill('Test User');
    }

    await page.click('button[type="submit"]');

    // Should redirect to dashboard or show success
    await expect(page).toHaveURL(/\/$|dashboard/, { timeout: 10000 });
  });

  test('should login and access dashboard', async ({ page }) => {
    // First register a user
    await page.goto('/register');
    const uniqueEmail = `login-test-${Date.now()}@example.com`;

    await page.fill('input[type="email"]', uniqueEmail);
    await page.fill('input[type="password"]', 'TestPassword123!');

    const nameField = page.locator('input[name="name"], input[placeholder*="name"]').first();
    if (await nameField.isVisible()) {
      await nameField.fill('Login Test User');
    }

    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/$|dashboard/, { timeout: 10000 });

    // Logout
    await page.click('text=/logout|sign out/i');
    await expect(page).toHaveURL(/login/);

    // Login again
    await page.fill('input[type="email"]', uniqueEmail);
    await page.fill('input[type="password"]', 'TestPassword123!');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/$|dashboard/, { timeout: 10000 });
  });

  test('should logout successfully', async ({ page }) => {
    // Register and login first
    await page.goto('/register');
    const uniqueEmail = `logout-test-${Date.now()}@example.com`;

    await page.fill('input[type="email"]', uniqueEmail);
    await page.fill('input[type="password"]', 'TestPassword123!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/$|dashboard/, { timeout: 10000 });

    // Find and click logout
    await page.click('text=/logout|sign out/i');

    // Should be on login page
    await expect(page).toHaveURL(/login/);

    // Should not be able to access dashboard
    await page.goto('/');
    await expect(page).toHaveURL(/login/);
  });
});
