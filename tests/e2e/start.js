// v3.12: the app opens on the launch screen. Tests that are about student screens tap "Students" first.
export async function students(page) {
  const b = page.getByRole('button', { name: 'Students', exact: true });
  await b.waitFor({ timeout: 15000 });
  await b.click();
}

// v3.13: no Home button. Back buttons lead to the student's main page.
export async function home(page) {
  for (let i = 0; i < 4; i++) {
    if (await page.locator('h1.hi').isVisible().catch(() => false)) return;
    const b = page.locator('[data-act="go-home"], .iconbtn[data-act^="go-"]').first();
    await b.click();
  }
  await page.locator('h1.hi').waitFor();
}
