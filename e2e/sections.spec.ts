import { getSection, sectionKeys } from '../src/admin/sections';
import { expect, test } from './support/admin';
import { snapshot } from './support/database';

// One for every section there is, so a new one is covered as soon as it's described.
for (const key of sectionKeys) {
	const { slug, title } = getSection(key);

	test(`${title}: an edit saves, and undoing it by hand restores everything`, async ({
		admin,
	}) => {
		const before = await snapshot();
		await admin.open(slug);
		await expect(admin.saveButton).toBeDisabled();

		const field = admin.page.locator('form input[type=text]').first();
		const original = await field.inputValue();
		await field.fill(`${original}x`);
		await admin.save();
		expect(await snapshot()).not.toEqual(before);

		await field.fill(original);
		await admin.save();
		expect(await snapshot()).toEqual(before);
	});
}

test('a saved change shows on the site', async ({ admin, page }) => {
	await admin.open('hero');
	await admin.box('Headline').fill('A <b>new</b> headline');
	await admin.save();
	await page.goto('/');
	// As text, not as HTML.
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('A <b>new</b> headline');
	await expect(page.locator('#top img')).toBeVisible();
});

test('mistakes are explained next to the field', async ({ admin }) => {
	await admin.open('person');
	await admin.box('Email').fill('nope');
	await admin.box('Résumé address').fill('javascript:alert(1)');
	await admin.saveRefused('Some fields need fixing');
	await expect(admin.box('Email')).toBeFocused();
	await expect(admin.box('Email')).toHaveAccessibleDescription(/email address/);
	await expect(admin.box('Résumé address')).toHaveAccessibleDescription(/Start with/);
});

test('the résumé links appear with an address and go without one', async ({ admin, page }) => {
	await admin.open('person');
	await admin.box('Résumé address').fill('/resume.pdf');
	await admin.save();
	await page.goto('/work');
	await expect(page.locator('main a[href="/resume.pdf"]')).toBeVisible();

	await admin.open('person');
	await admin.box('Résumé address').fill('');
	await admin.save();
	await page.goto('/work');
	await expect(page.locator('a[href="/resume.pdf"]')).toHaveCount(0);
});

test('leaving with unsaved changes asks first', async ({ admin, page }) => {
	await admin.open('contact');
	await admin.box('Heading').fill('Unsaved');

	page.once('dialog', dialog => dialog.dismiss());
	await page.getByRole('link', { name: 'Hero', exact: true }).click();
	await expect(page).toHaveURL('/admin/contact');

	await admin.button('Undo changes').click();
	await expect(admin.box('Heading')).toHaveValue('Say hello');
	await page.getByRole('link', { name: 'Hero', exact: true }).click();
	await expect(page).toHaveURL('/admin/hero');
});
