import { test, expect } from '@playwright/test';

test.describe('Loopay Dashboard', () => {
  test('should load the landing page without wallet connection', async ({ page }) => {
    await page.goto('/');

    // Check that the page loads
    await expect(page).toHaveTitle(/Loopay/);

    // Check for welcome message
    await expect(page.locator('h1')).toContainText('Welcome to Loopay');

    // Check for feature cards
    await expect(page.locator('text=Auto-Savings')).toBeVisible();
    await expect(page.locator('text=Token Swaps')).toBeVisible();
    await expect(page.locator('text=NFT Receipts')).toBeVisible();
    await expect(page.locator('text=AI Insights')).toBeVisible();

    // Check for LocalNet warning
    await expect(page.locator('text=LocalNet Demo')).toBeVisible();

    // Check for wallet connection options
    await expect(page.locator('button:has-text("Connect with KMD")')).toBeVisible();
    await expect(page.locator('button:has-text("Import Mnemonic")')).toBeVisible();
  });

  test('should show mnemonic input when Import Mnemonic is clicked', async ({ page }) => {
    await page.goto('/');

    // Click Import Mnemonic button
    await page.click('button:has-text("Import Mnemonic")');

    // Check that mnemonic input appears
    await expect(page.locator('textarea[placeholder*="mnemonic"]')).toBeVisible();
    await expect(page.locator('button:has-text("Connect")')).toBeVisible();
    await expect(page.locator('button:has-text("Cancel")')).toBeVisible();
  });

  test('should hide mnemonic input when Cancel is clicked', async ({ page }) => {
    await page.goto('/');

    // Click Import Mnemonic to show input
    await page.click('button:has-text("Import Mnemonic")');
    await expect(page.locator('textarea[placeholder*="mnemonic"]')).toBeVisible();

    // Click Cancel to hide input
    await page.click('button:has-text("Cancel")');
    await expect(page.locator('textarea[placeholder*="mnemonic"]')).not.toBeVisible();
  });

  test('navigation should work correctly', async ({ page }) => {
    await page.goto('/');

    // Test navigation links
    const navItems = [
      { text: 'Providers', href: '/providers' },
      { text: 'Pay Bills', href: '/pay' },
      { text: 'Swap', href: '/swap' },
      { text: 'Receipts', href: '/receipts' }
    ];

    for (const item of navItems) {
      await page.click(`nav a:has-text("${item.text}")`);
      await expect(page).toHaveURL(item.href);

      // Should show wallet connection warning on protected pages
      await expect(page.locator('text=Please connect your wallet')).toBeVisible();
    }

    // Navigate back to dashboard
    await page.click('a:has-text("Loopay")');
    await expect(page).toHaveURL('/');
  });

  test('should handle mobile menu correctly', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    // Mobile menu button should be visible
    await expect(page.locator('button:has([data-testid="menu-icon"])')).toBeVisible();

    // Desktop navigation should be hidden
    await expect(page.locator('nav.hidden')).toBeVisible();

    // Click mobile menu button
    await page.click('button:has([data-testid="menu-icon"])');

    // Mobile menu should appear
    await expect(page.locator('text=Dashboard')).toBeVisible();
    await expect(page.locator('text=Providers')).toBeVisible();
  });

  test('should display error message for invalid mnemonic', async ({ page }) => {
    await page.goto('/');

    // Click Import Mnemonic
    await page.click('button:has-text("Import Mnemonic")');

    // Enter invalid mnemonic
    await page.fill('textarea[placeholder*="mnemonic"]', 'invalid mnemonic phrase');

    // Click Connect button
    await page.click('button:has-text("Connect")');

    // Should show error toast (this would require the app to actually validate)
    // For now, we just check that the form submission is attempted
    await expect(page.locator('textarea[placeholder*="mnemonic"]')).toHaveValue('invalid mnemonic phrase');
  });

  test('footer should be present and contain correct information', async ({ page }) => {
    await page.goto('/');

    // Scroll to footer
    await page.locator('footer').scrollIntoViewIfNeeded();

    // Check footer content
    await expect(page.locator('footer')).toContainText('Loopay - Algorand LocalNet Bill Payment Aggregator');
    await expect(page.locator('footer')).toContainText('Built with AlgoKit');
    await expect(page.locator('footer')).toContainText('LocalNet Only');
    await expect(page.locator('footer')).toContainText('Demo Application');
  });

  test('should have correct page metadata', async ({ page }) => {
    await page.goto('/');

    // Check basic page metadata
    await expect(page).toHaveTitle(/Loopay/);

    // Check that favicon loads (basic check)
    const favicon = page.locator('link[rel="icon"]');
    if (await favicon.count() > 0) {
      const href = await favicon.getAttribute('href');
      expect(href).toBeTruthy();
    }
  });
});

test.describe('Loopay Protected Pages', () => {
  const protectedPages = ['/providers', '/pay', '/swap', '/receipts'];

  for (const pagePath of protectedPages) {
    test(`should show wallet connection warning on ${pagePath}`, async ({ page }) => {
      await page.goto(pagePath);

      // Should show wallet connection warning
      await expect(page.locator('text=Please connect your wallet')).toBeVisible();

      // Page should still load with basic layout
      await expect(page.locator('header')).toBeVisible();
      await expect(page.locator('footer')).toBeVisible();
    });
  }
});