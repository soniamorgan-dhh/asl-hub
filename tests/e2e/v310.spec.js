import { test, expect } from '@playwright/test';
import { students, home } from './start.js';
import { seedV2 } from '../fixture-v2.js';

// v3.10 edits from the teacher: Teacher Portal button, Home button, card picture choice,
// own pictures before built-in ones, student pictures, signer wording.
async function seeded(page) {
  await page.route('**/__seed', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>seed</title>' }));
  await page.goto('/__seed');
  await page.evaluate(`(${seedV2.toString()})(indexedDB)`);
  await page.goto('/');
  await students(page);
  await page.getByRole('button', { name: 'Demo Student A' }).click();
  await expect(page.locator('h1.hi')).toBeVisible();
}

test('Teacher Portal button replaces the padlock and opens the Teacher Portal', async ({ page }) => {
  await seeded(page);
  const btn = page.getByRole('button', { name: 'Teacher Portal' });
  await expect(btn).toBeVisible();
  await expect(btn).toContainText('Teacher Portal');
  await btn.click();
  const pin = page.locator('input.bigin');
  if (await pin.isVisible().catch(() => false)) { await pin.fill('1234'); await pin.press('Enter'); }
  await expect(page.locator('.grownbar .bt')).toHaveText('Teacher Portal');
});

test('No Home button; Back takes a student to their main page (v3.13)', async ({ page }) => {
  await seeded(page);
  await expect(page.getByRole('button', { name: 'Home' })).toHaveCount(0);
  await page.getByRole('button', { name: 'My Dictionary' }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.locator('h1.hi')).toContainText('Hi, Demo Student A');
});

test('Dictionary card shows the picture first, and a student can switch it to their sign', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: 'My Dictionary' }).click();
  const apple = page.locator('.card[aria-label="apple"] .media');
  await expect(apple).toHaveClass(/k-photo/);
  await apple.click();
  await page.locator('[data-act="card-shows"][data-v="sign"]').click();
  await expect(page.locator('#toast')).toContainText('My sign is on the card now.');
  await home(page);
  await page.getByRole('button', { name: 'My Dictionary' }).click();
  await expect(page.locator('.card[aria-label="apple"] .media')).toHaveClass(/k-video/);
  const saved = await page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('sign-dictionary');
    r.onsuccess = () => { const g = r.result.transaction('words').objectStore('words').get('w_apple'); g.onsuccess = () => res(g.result.cardShows); };
  }));
  expect(saved).toBe('sign');
});

test('Own pictures come before built-in pictures', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: 'My Dictionary' }).click();
  await page.locator('.card[aria-label="apple"]').click();
  const order = await page.locator('[data-act^="ref-"]').evaluateAll((bs) => bs.map((b) => b.dataset.act));
  expect(order.indexOf('ref-builtin')).toBeGreaterThan(order.indexOf('ref-file'));
  expect(order.indexOf('ref-builtin')).toBeGreaterThan(order.indexOf('ref-photo'));
});

test('A student can set their own picture, and it is backed up with the rest', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: 'Change my picture' }).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Choose a picture' }).click();
  await (await chooser).setFiles('public/icon-192.png');
  await expect(page.locator('#toast')).toContainText('New picture saved.');
  await expect(page.locator('.mepic .avatar.hasphoto img')).toBeVisible();
  const photoId = await page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('sign-dictionary');
    r.onsuccess = () => { const g = r.result.transaction('profiles').objectStore('profiles').get('p_demo1'); g.onsuccess = () => res(g.result.photoId); };
  }));
  expect(photoId).toBeTruthy();
});

test('Setups use signer wording', async ({ page }) => {
  await seeded(page);
  const html = await page.evaluate(() => fetch('/').then((r) => r.text()));
  expect(html).toBeTruthy();
  await page.getByRole('button', { name: 'Teacher Portal' }).click();
  const pin = page.locator('input.bigin');
  if (await pin.isVisible().catch(() => false)) { await pin.fill('1234'); await pin.press('Enter'); }
  await page.getByRole('button', { name: 'Manage' }).click();
  for (const l of ['Early signer', 'Emerging signer', 'Intermediate signer', 'Advanced signer']) await expect(page.getByText(l).first()).toBeVisible();
  await expect(page.getByText(/Older student|Developing signer/)).toHaveCount(0);
  await expect(page.getByText(/Pre-reader|Beginning reader/)).toHaveCount(0);
});

test('Manage is the first Teacher Portal tab', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: 'Teacher Portal' }).click();
  const pin = page.locator('input.bigin');
  if (await pin.isVisible().catch(() => false)) { await pin.fill('1234'); await pin.press('Enter'); }
  await expect(page.locator('.grownbar .tabs .tab')).toHaveCount(4);
  const tabs = await page.locator('.grownbar .tabs .tab').allInnerTexts();
  expect(tabs.map((t) => t.trim().split(/\s/)[0])).toEqual(['Manage', 'Review', 'Tracking', 'Settings']);
});
