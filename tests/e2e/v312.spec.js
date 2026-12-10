import { test, expect } from '@playwright/test';
import { seedV2 } from '../fixture-v2.js';

// v3.12: launch screen with the logo, then Students or Teacher.
async function seeded(page) {
  await page.route('**/__seed', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>seed</title>' }));
  await page.goto('/__seed');
  await page.evaluate(`(${seedV2.toString()})(indexedDB)`);
  await page.goto('/');
}

test('App opens on the launch screen with the logo, Students and Teacher', async ({ page }) => {
  await seeded(page);
  await expect(page.getByRole('img', { name: 'My ASL Hub' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Students' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Teacher' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Teacher Portal' })).toHaveCount(0);
});

test('Students goes to Who is signing?, and Back returns to the launch screen', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: 'Students' }).click();
  await expect(page.getByRole('heading', { name: 'Who is signing?' })).toBeVisible();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('button', { name: 'Students' })).toBeVisible();
});

test('Teacher asks for the PIN, opens Manage, and Home goes to Manage', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: 'Teacher' }).click();
  const pin = page.locator('input.bigin');
  if (await pin.isVisible().catch(() => false)) { await pin.fill('1234'); await pin.press('Enter'); }
  await expect(page.getByRole('heading', { name: 'Manage', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Review' }).click();
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByRole('heading', { name: 'Manage', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Leave Teacher Portal' }).click();
  await expect(page.getByRole('button', { name: 'Students' })).toBeVisible();
});
