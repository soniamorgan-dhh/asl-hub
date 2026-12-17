import { test, expect } from '@playwright/test';
import { seedV2 } from '../fixture-v2.js';
import { students } from './start.js';

// v3.15: Memory match. Flip two cards to find a sign and its picture (or written word). Made-up data only.
async function seeded(page) {
  await page.route('**/__seed', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>seed</title>' }));
  await page.goto('/__seed');
  await page.evaluate(`(${seedV2.toString()})(indexedDB)`);
  await page.goto('/');
  await students(page);
  await page.getByRole('button', { name: 'Demo Student A' }).click();
  await expect(page.locator('h1.hi')).toBeVisible();
}
const attempts = (page) => page.evaluate(() => new Promise((res) => {
  const r = indexedDB.open('sign-dictionary'); r.onsuccess = () => { const q = r.result.transaction('attempts').objectStore('attempts').getAll(); q.onsuccess = () => res(q.result); };
}));

test('Memory match: find every pair, then it says All done', async ({ page }) => {
  await seeded(page);
  const before = (await attempts(page)).length;
  await page.getByRole('button', { name: 'Practice' }).click();
  await page.getByRole('button', { name: /Memory match/ }).click();
  await page.locator('#pCount').selectOption('2');
  await page.getByRole('button', { name: 'Start' }).click();
  const cards = page.locator('.mcard');
  await expect(cards).toHaveCount(4);
  await expect(page.locator('#mprog')).toHaveText('0 of 2 pairs found');
  // try pairs until both are found; a wrong pair turns back over by itself
  for (let guard = 0; guard < 12 && await page.locator('.mcard.match').count() < 4; guard++) {
    const left = [];
    for (let i = 0; i < 4; i++) if (!(await cards.nth(i).getAttribute('class')).includes('match')) left.push(i);
    let matched = false;
    for (let k = 1; k < left.length && !matched; k++) {
      await cards.nth(left[0]).click();
      await expect(cards.nth(left[0])).toHaveClass(/up/);
      await cards.nth(left[k]).click();
      if ((await cards.nth(left[k]).getAttribute('class')).includes('match')) matched = true;
      else await expect(cards.nth(left[0])).not.toHaveClass(/up/, { timeout: 4000 });
    }
  }
  await expect(page.getByRole('heading', { name: 'All done!' })).toBeVisible();
  await expect(page.getByText('You found all 2 pairs.')).toBeVisible();
  expect((await attempts(page)).length).toBe(before + 2);
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByRole('heading', { name: 'Practice' })).toBeVisible();
});

test('Memory match: with the written word off, it needs 2 words with a picture', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: 'Practice' }).click();
  await page.getByRole('button', { name: /Memory match/ }).click();
  await page.locator('#pPrint').uncheck();
  await expect(page.locator('#pWarn')).toContainText('at least 2 words need a picture');
  await expect(page.getByRole('button', { name: 'Start' })).toBeDisabled();
});

test('Dev Kit: the Memory match check passes on the practice copy', async ({ page }) => {
  test.setTimeout(60000);
  await seeded(page); // sets the made-up PIN 1234
  await page.getByRole('button', { name: 'Dev Kit tester' }).click();
  await page.locator('input.bigin').fill('1234');
  await page.locator('input.bigin').press('Enter');
  const suite = page.locator('.dk-suite[data-id="memory"]');
  await suite.locator('[data-dk="one"]').click();
  await expect(suite).toHaveClass(/dk-(pass|fail|warn)/, { timeout: 45000 });
  expect(await suite.getAttribute('class'), await suite.innerText()).toContain('dk-pass');
});
