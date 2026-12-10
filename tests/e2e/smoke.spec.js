import { test, expect } from '@playwright/test';
import { students, home } from './start.js';

// Walks the main screens on a fresh device (no PIN set yet), to catch anything that broke.
test('fresh device: draw a word, visit every student and grown-up screen with no errors', async ({ page }) => {
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await students(page);
  // The app always opens on "Who is signing?", even with one student.
  await expect(page.getByRole('heading', { name: 'Who is signing?' })).toBeVisible();
  await page.locator('[data-act="pick-student"]').first().click();
  await page.getByRole('button', { name: 'My Dictionary' }).click();
  await page.getByRole('button', { name: /Make my first word|New word/ }).first().click();
  await page.locator('#wordInput').fill('cat');
  await page.getByRole('button', { name: /Draw it/ }).click();
  const canvas = page.locator('canvas').first();
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + 40, box.y + 40); await page.mouse.down();
  await page.mouse.move(box.x + 160, box.y + 120, { steps: 8 }); await page.mouse.up();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: /Save to my dictionary/ }).click();
  await home(page);
  await expect(page.getByRole('region', { name: 'Message board' })).toBeVisible();
  for (const tile of ['My Dictionary', 'Practice', 'My projects']) {
    await page.getByRole('button', { name: tile }).click();
    await expect(page.locator('h1').first()).toBeVisible();
    await home(page);
  }
  await page.getByRole('button', { name: 'Teacher Portal' }).click(); // no PIN yet: opens straight away
  for (const tab of ['Tracking', 'Manage', 'Settings & backups', 'Review']) {
    await page.getByRole('button', { name: new RegExp('^' + tab.replace('&', '&')) }).first().click();
    await expect(page.locator('h1').first()).toBeVisible();
  }
  await page.getByRole('button', { name: 'Students menu' }).click(); await page.getByRole('menuitem', { name: /^Back to/ }).click();
  await expect(page.locator('h1.hi')).toBeVisible();
  expect(errors).toEqual([]);
});
