import { test, expect } from '@playwright/test';
import { students } from './start.js';

test('Settings has an Open the tester button that opens the Dev Kit', async ({ page }) => {
  await page.goto('/');
  await students(page);
  await page.getByRole('button', { name: 'Teacher Portal' }).click();
  await page.getByRole('button', { name: /^Settings/ }).click();
  await page.getByRole('button', { name: 'Open the tester' }).click();
  await expect(page.getByRole('dialog', { name: 'Dev Kit tester' })).toBeVisible();
});
