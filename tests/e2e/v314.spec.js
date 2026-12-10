import { test, expect } from '@playwright/test';
import { seedV2 } from '../fixture-v2.js';
import { students } from './start.js';

// v3.14: Language samples in Tracking (RDSPD Language Sample Analysis Log/Tracker). Made-up lines only.
async function portalSamples(page) {
  await page.route('**/__seed', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>seed</title>' }));
  await page.goto('/__seed');
  await page.evaluate(`(${seedV2.toString()})(indexedDB)`);
  await page.goto('/');
  await students(page);
  await page.getByRole('button', { name: 'Demo Student A' }).click();
  await page.getByRole('button', { name: 'Teacher Portal' }).click();
  const pin = page.locator('input.bigin');
  if (await pin.isVisible().catch(() => false)) { await pin.fill('1234'); await pin.press('Enter'); }
  await page.getByRole('button', { name: 'Tracking' }).click();
  await page.getByRole('button', { name: 'Language samples' }).click();
}

test('Type a spontaneous sample; the tracker fills in and it survives a reload', async ({ page }) => {
  await portalSamples(page);
  await page.getByRole('button', { name: /Spontaneous sample/ }).click();
  for (const t of ['Ok look my favorite', 'What they doing XXX?', 'girl sad']) { await page.fill('#lsAddText', t); await page.keyboard.press('Enter'); }
  await page.locator('.lspaste summary').click();
  await page.fill('#lsPaste', '(peer asks a question)\nP: now my turn\nC: Yes sure [SV]');
  await page.getByRole('button', { name: 'Add these lines' }).click();
  await expect(page.locator('.lsline')).toHaveCount(6);
  const stat = (n) => page.locator('.lsstats div').filter({ hasText: n }).locator('b');
  await expect(stat('Utterances')).toHaveText('4');
  await expect(stat('Fully intelligible')).toHaveText('3');
  // move a word to another box
  await page.locator('.wchip', { hasText: 'girl' }).click();
  await page.locator('[data-m="adjective"]').click();
  await expect(page.locator('.lst.pos tr', { hasText: 'Adjectives' }).locator('.wchip', { hasText: 'girl' })).toBeVisible();
  await page.fill('[data-ls="plaafp"]', 'Uses 2–3 sign combinations.');
  await page.waitForTimeout(600);
  await page.reload();
  await students(page);
  await page.getByRole('button', { name: 'Demo Student A' }).click();
  await page.getByRole('button', { name: 'Teacher Portal' }).click();
  const pin = page.locator('input.bigin');
  if (await pin.isVisible().catch(() => false)) { await pin.fill('1234'); await pin.press('Enter'); }
  await page.getByRole('button', { name: 'Tracking' }).click();
  await page.getByRole('button', { name: 'Language samples' }).click();
  await page.locator('.lsrow').first().click();
  await expect(page.locator('.lsline')).toHaveCount(6);
  await expect(page.locator('[data-ls="plaafp"]')).toHaveValue('Uses 2–3 sign combinations.');
  await expect(page.locator('.lst.pos tr', { hasText: 'Adjectives' }).locator('.wchip', { hasText: 'girl' })).toBeVisible();
});

test('Samples stay out of Quick log reports, and two kinds give a comparison draft', async ({ page }) => {
  await portalSamples(page);
  await page.getByRole('button', { name: /Picture-elicited sample/ }).click();
  await page.fill('#lsAddText', 'mom dad going to wash the car'); await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Back to language samples' }).click();
  await page.getByRole('button', { name: /Spontaneous sample/ }).click();
  await page.fill('#lsAddText', 'yay ok'); await page.keyboard.press('Enter');
  await expect(page.locator('.lscompare')).toContainText('Compared to the Elicited Language Sample');
  await page.getByRole('button', { name: 'Add this to my notes below' }).click();
  await expect(page.locator('[data-ls="plaafp"]')).toHaveValue(/less language when not prompted/);
  await page.getByRole('button', { name: 'Back to language samples' }).click();
  await page.getByRole('button', { name: 'Reports' }).click();
  await expect(page.locator('main')).not.toContainText('wash the car');
});
