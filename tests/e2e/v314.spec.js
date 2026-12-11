import { test, expect } from '@playwright/test';
import { seedV2 } from '../fixture-v2.js';
import { students } from './start.js';

// v3.14 edits from the teacher: message videos show on the board, replies (threads),
// a "Make a new word" button after saving, and a separate My Phrases button.
async function seeded(page) {
  await page.route('**/__seed', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>seed</title>' }));
  await page.goto('/__seed');
  await page.evaluate(`(${seedV2.toString()})(indexedDB)`);
  await page.goto('/');
  await students(page);
  await page.getByRole('button', { name: 'Demo Student A' }).click();
  await expect(page.locator('h1.hi')).toBeVisible();
}
const allMessages = (page) => page.evaluate(() => new Promise((res) => {
  const r = indexedDB.open('sign-dictionary'); r.onsuccess = () => { const q = r.result.transaction('messages').objectStore('messages').getAll(); q.onsuccess = () => res(q.result); };
}));

test('Main page has four buttons, and My Phrases opens the phrases', async ({ page }) => {
  await seeded(page);
  await expect(page.locator('.bigtile')).toHaveCount(4);
  await page.getByRole('button', { name: 'My Phrases' }).click();
  await expect(page.getByRole('heading', { name: 'My Phrases' })).toBeVisible();
  await expect(page.locator('[aria-label="more apple please"]')).toBeVisible();
  await page.locator('[aria-label="more apple please"]').click();
  await page.getByRole('button', { name: 'Back to My Phrases' }).click();
  await expect(page.getByRole('heading', { name: 'My Phrases' })).toBeVisible();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByRole('button', { name: 'My Dictionary' }).click();
  await expect(page.locator('[data-act="dict-mode"]')).toHaveCount(0);
});

test('Word page has a Make a new word button', async ({ page }) => {
  await seeded(page);
  await page.getByRole('button', { name: 'My Dictionary' }).click();
  await page.locator('#grid .card').first().click();
  await page.getByRole('button', { name: /Make a new word/ }).click();
  await expect(page.locator('#wordInput')).toBeVisible();
});

test('A student can reply under a message, and the reply waits for a grown-up', async ({ page }) => {
  await seeded(page);
  const board = page.getByRole('region', { name: 'Message board' });
  await board.getByRole('button', { name: /Reply/ }).first().click();
  await expect(page.getByRole('heading', { name: /Reply to/ })).toBeVisible();
  await page.locator('#mText').fill('hello back');
  await page.getByRole('button', { name: /Send/ }).click();
  await expect(board.locator('.replies .msg')).toHaveCount(1);
  await expect(board.locator('.replies')).toContainText('hello back');
  await expect(board.locator('.replies')).toContainText('Waiting for a grown-up');
  const msgs = await allMessages(page);
  const reply = msgs.find((m) => m.text === 'hello back');
  expect(reply.replyTo).toBe('msg_1');
  expect(reply.to).toBe('all');
  expect(reply.status).toBe('pending');
});

test('A video message made on the board gets a still picture so it shows', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'uses Chromium fake camera; the real camera is an iPad check');
  await seeded(page);
  const board = page.getByRole('region', { name: 'Message board' });
  await board.getByRole('button', { name: /New message/ }).click();
  await page.getByRole('button', { name: 'Video', exact: true }).click();
  await expect(page.locator('#shutter')).toBeEnabled();
  await page.locator('#shutter').click();
  await expect(page.locator('#recPill')).toBeVisible({ timeout: 10000 });
  await page.waitForTimeout(1800);
  await page.locator('#shutter').click(); // stop early, like a short message
  await expect(page.locator('#mPrev video')).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: /Send/ }).click();
  await expect.poll(async () => (await allMessages(page)).filter((m) => m.kind === 'video').length).toBe(1);
  const v = (await allMessages(page)).find((m) => m.kind === 'video');
  expect(v.posterId).toBeTruthy();
});
