import { test, expect } from '../../fixtures/index';
import { env } from '../../config/env';
import { randomUUID } from 'node:crypto';

test('should login successfully with valid credentials', { tag: ['@smoke', '@p1'] }, async ({ page, homePage, loginPage }) => {
  await page.goto('/');
  await homePage.signInButton.click();
  await expect(loginPage.loginForm).toBeVisible();
  await loginPage.login(env.customer.email, env.customer.password);
  await expect(page).toHaveURL(/\/account/);
});

test('should display an error with invalid credentials', { tag: '@p1' }, async ({ page, loginPage }) => {
  await page.goto('/auth/login');
  await loginPage.login(`unknown-${randomUUID()}@test.local`, 'Wrong!Pass#2026');
  await expect(loginPage.errorMessage).toHaveText('Invalid email or password');
});