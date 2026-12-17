import { test, expect } from '@playwright/test';
import { seedV2 } from '../fixture-v2.js';
import { students } from './start.js';

// v3.16: Print for family. A grown-up prints one page of a student's This week words for the family. Made-up data only.
async function teacherManage(page) {
  await page.route('**/__seed', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>seed</title>' }));
  await page.goto('/__seed');
  await page.evaluate(`(${seedV2.toString()})(indexedDB)`);
  await page.goto('/');
  await page.getByRole('button', { name: 'Teacher', exact: true }).click();
  await page.locator('input.bigin').fill('1234');
  await page.locator('input.bigin').press('Enter');
  await expect(page.getByRole('heading', { name: 'Manage' })).toBeVisible();
}

test('Manage has a For families panel with Print for family for each student', async ({ page }) => {
  await teacherManage(page);
  await expect(page.getByRole('heading', { name: 'For families' })).toBeVisible();
  await expect(page.locator('[data-act="home-card"]')).toHaveCount(2);
});

test('With no This week words, the page shows the newest words and says so', async ({ page }) => {
  await teacherManage(page);
  await page.locator('[data-act="home-card"][data-id="p_demo1"]').click();
  await expect(page.getByRole('heading', { name: /Print for family: Demo Student A/ })).toBeVisible();
  await expect(page.getByText(/newest words/)).toBeVisible();
  await expect(page.locator('#hcPrev .hcard')).toHaveCount(2);
  const words = await page.locator('#hcPrev .hword').allInnerTexts();
  expect(words.sort()).toEqual(['apple', 'more']);
});

test('The family note shows on the page, and Print builds the printed copy', async ({ page }) => {
  await teacherManage(page);
  await page.evaluate(() => { window.print = () => { window.__printed = document.querySelector('#print') && document.querySelector('#print').innerText; }; });
  await page.locator('[data-act="home-card"][data-id="p_demo1"]').click();
  await page.locator('#hcNote').fill('We are learning food signs.');
  await expect(page.locator('#hcPrev .hnote')).toContainText('We are learning food signs.');
  await page.getByRole('button', { name: 'Print', exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.__printed || '')).toContain('Signs to practice at home');
  const printed = await page.evaluate(() => window.__printed);
  expect(printed).toContain('Demo Student A');
  expect(printed).toContain('We are learning food signs.');
});

test('A student whose word has no picture yet still gets the word listed', async ({ page }) => {
  await teacherManage(page);
  await page.locator('[data-act="home-card"][data-id="p_demo2"]').click();
  // Demo Student B has one word ("dog") with no picture or sign yet: it still lists it
  await expect(page.locator('#hcPrev .hword')).toHaveText(['dog']);
});

test('Dev Kit: the Print for family check passes on the practice copy', async ({ page }) => {
  test.setTimeout(60000);
  await teacherManage(page);
  await page.getByRole('button', { name: 'Dev Kit tester' }).click();
  if (await page.locator('input.bigin').isVisible().catch(() => false)) { await page.locator('input.bigin').fill('1234'); await page.locator('input.bigin').press('Enter'); }
  const suite = page.locator('.dk-suite[data-id="homecard"]');
  await suite.locator('[data-dk="one"]').click();
  await expect(suite).toHaveClass(/dk-(pass|fail|warn)/, { timeout: 45000 });
  expect(await suite.getAttribute('class'), await suite.innerText()).toContain('dk-pass');
});
