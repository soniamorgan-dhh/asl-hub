import { test, expect } from '@playwright/test';
import { seedV2 } from '../fixture-v2.js';
import { students } from './start.js';

// v3.15: Language samples laid out like the Picture-Elicited Language Analysis Tracker. Made-up lines only.
async function openPortal(page) {
  await students(page);
  await page.getByRole('button', { name: 'Demo Student A' }).click();
  await page.getByRole('button', { name: 'Teacher Portal' }).click();
  const pin = page.locator('input.bigin');
  if (await pin.isVisible().catch(() => false)) { await pin.fill('1234'); await pin.press('Enter'); }
  await page.getByRole('button', { name: 'Tracking' }).click();
  await page.getByRole('button', { name: 'Language samples' }).click();
}
async function seeded(page) {
  await page.route('**/__seed', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>seed</title>' }));
  await page.goto('/__seed');
  await page.evaluate(`(${seedV2.toString()})(indexedDB)`);
  await page.goto('/');
  await openPortal(page);
}

test('Picture-elicited sample: 15 picture rows, totals and Content fill in, and it all survives a reload', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: /Picture-elicited sample/ }).click();
  await expect(page.locator('.lsform tbody tr')).toHaveCount(15);
  await expect(page.locator('.lsform tbody tr').first()).toContainText('Picture #1');
  await page.fill('[data-ls="birthdate"]', '2018-08-20');
  await page.fill('[data-ls="date"]', '2026-12-10');
  await expect(page.locator('#lsAge')).toHaveText('8 years, 3 months');
  await page.fill('[data-ls-row="text"][data-i="0"]', 'mom dad going to wash the car. What they doing XXX?');
  await page.fill('[data-ls-row="text"][data-i="1"]', 'girl sad');
  await page.selectOption('[data-ls-row="mode"][data-i="1"]', 'SV');
  await expect(page.locator('#lsn-0')).toContainText('10');
  const total = (n) => page.locator('.lstotals div').filter({ hasText: n }).locator('b');
  await expect(total('fully intelligible')).toHaveText('2');
  await expect(total('signed & voiced')).toHaveText('2');
  await expect(total('signed only')).toHaveText('10');
  await expect(page.locator('.lscbox', { hasText: 'Progressive' }).locator('.wchip', { hasText: 'going' })).toBeVisible();
  // move a word to another box
  await page.locator('.wchip', { hasText: 'girl' }).click();
  await page.locator('[data-m="adjective.descriptive"]').click();
  await expect(page.locator('.lscbox', { hasText: 'Descriptive' }).locator('.wchip', { hasText: 'girl' })).toBeVisible();
  await page.check('[data-ls-check="combo.0"]');
  await page.check('[data-ls-check="inf.3"]');
  await page.getByRole('button', { name: 'Yes', exact: true }).click();
  await page.fill('[data-ls-ex="combo"]', 'girl sad');
  await page.fill('[data-ls="plaafp"]', 'Uses 2–3 sign combinations.');
  await page.waitForTimeout(700);
  await page.reload();
  await openPortal(page);
  await page.locator('.lsrow').first().click();
  await expect(page.locator('[data-ls-row="text"][data-i="1"]')).toHaveValue('girl sad');
  await expect(page.locator('[data-ls-row="mode"][data-i="1"]')).toHaveValue('SV');
  await expect(page.locator('[data-ls-check="combo.0"]')).toBeChecked();
  await expect(page.locator('[data-ls-check="inf.3"]')).toBeChecked();
  await expect(page.locator('[data-ls-ex="combo"]')).toHaveValue('girl sad');
  await expect(page.locator('[data-ls="plaafp"]')).toHaveValue('Uses 2–3 sign combinations.');
  await expect(page.locator('.lscbox', { hasText: 'Descriptive' }).locator('.wchip', { hasText: 'girl' })).toBeVisible();
  await expect(page.locator('[data-act="ls-rising"][data-v="yes"]')).toHaveAttribute('aria-pressed', 'true');
});

test('Spontaneous sample adds rows; two kinds give a comparison draft; samples stay out of Reports', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: /Picture-elicited sample/ }).click();
  await page.fill('[data-ls-row="text"][data-i="0"]', 'mom dad going to wash the car');
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Back to language samples' }).click();
  await page.getByRole('button', { name: /Spontaneous sample/ }).click();
  await expect(page.locator('.lsform tbody tr')).toHaveCount(5);
  await page.getByRole('button', { name: 'Add a row' }).click();
  await expect(page.locator('.lsform tbody tr')).toHaveCount(6);
  await page.fill('[data-ls-row="text"][data-i="0"]', 'yay ok');
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Back to language samples' }).click();
  await page.locator('.lsrow').first().click();
  await expect(page.locator('.lscompare')).toContainText('Compared to the Elicited Language Sample');
  await page.getByRole('button', { name: 'Add this to my notes below' }).click();
  await expect(page.locator('[data-ls="plaafp"]')).toHaveValue(/less language when not prompted/);
  await page.getByRole('button', { name: 'Back to language samples' }).click();
  await page.getByRole('button', { name: 'Reports' }).click();
  await expect(page.locator('main')).not.toContainText('wash the car');
});
