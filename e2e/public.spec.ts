import { expect, test } from './support/admin';

// Refilling the database behind the site's back leaves it showing the last test's content. Saving
// something clears that.
test.beforeEach(async ({ admin }) => {
	await admin.open('contact');
	await admin.box('Heading').fill('Get in touch');
	await admin.save();
});

test('the home page shows every section', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Josh');
	for (const name of [
		'Employers',
		"What I'm up to",
		'From the keyboard to the course',
		'The rest of me',
		'Get in touch',
	]) {
		await expect(page.getByRole('region', { name, exact: true })).toBeVisible();
	}
	await expect(page.locator('#now li')).not.toHaveCount(0);
	await expect(page.locator('#things img')).toHaveCount(4);
});

test('the work page lists the roles', async ({ page }) => {
	await page.goto('/work');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work history');
	await expect(page.getByRole('region', { name: 'Roles' }).locator('ol > li')).toHaveCount(3);
});

test('the phone menu opens', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');
	await page.getByRole('button', { name: 'Menu', exact: true }).click();
	await page.getByRole('link', { name: 'Work History', exact: true }).click();
	await expect(page).toHaveURL('/work');
});

test('an unknown address gets the 404 page', async ({ page }) => {
	const response = await page.goto('/no-such-page');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Out of bounds');
});
