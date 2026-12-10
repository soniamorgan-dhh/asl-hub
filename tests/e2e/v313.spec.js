import { test, expect } from '@playwright/test';
import { seedV2 } from '../fixture-v2.js';
import { students } from './start.js';

// v3.13 edits from the teacher: Students drop-down in the Teacher Portal, no Home button,
// ECC level names, and a message board on the student's main page.
async function seeded(page) {
  await page.route('**/__seed', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>seed</title>' }));
  await page.goto('/__seed');
  await page.evaluate(`(${seedV2.toString()})(indexedDB)`);
  await page.goto('/');
  await students(page);
  await page.getByRole('button', { name: 'Demo Student A' }).click();
  await expect(page.locator('h1.hi')).toBeVisible();
}
async function portal(page) {
  await page.getByRole('button', { name: 'Teacher Portal' }).click();
  const pin = page.locator('input.bigin');
  if (await pin.isVisible().catch(() => false)) { await pin.fill('1234'); await pin.press('Enter'); }
}

test('Students drop-down lists every student and opens the one picked', async ({ page }) => {
  await seeded(page);
  await portal(page);
  await page.getByRole('button', { name: 'Students menu' }).click();
  await expect(page.getByRole('menuitem', { name: 'Back to Demo Student A' })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Demo Student B' }).click();
  await expect(page.locator('h1.hi')).toContainText('Demo Student B');
  await expect(page.locator('body')).not.toHaveClass(/grown/);
});

test('Message board sits on the main page, with no Messages tile', async ({ page }) => {
  await seeded(page);
  await expect(page.getByRole('region', { name: 'Message board' })).toBeVisible();
  await expect(page.locator('.bigtile[data-act="go-messages"]')).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Message board' }).getByRole('button', { name: /New message/ })).toBeVisible();
});

test('Setups use the ECC levels and keep old saved setups working', async ({ page }) => {
  await seeded(page);
  await portal(page);
  await page.getByRole('button', { name: 'Manage' }).click();
  await page.locator('[data-act="preset"][data-id="p_demo1"][data-p="intermediate"]').click();
  const ok = page.getByRole('button', { name: 'Use it' });
  if (await ok.isVisible().catch(() => false)) await ok.click();
  await expect(page.getByText('Demo Student A: Intermediate signer.')).toBeVisible();
});
