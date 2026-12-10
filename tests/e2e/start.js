// v3.12: the app opens on the launch screen. Tests that are about student screens tap "Students" first.
export async function students(page) {
  const b = page.getByRole('button', { name: 'Students', exact: true });
  await b.waitFor({ timeout: 15000 });
  await b.click();
}
