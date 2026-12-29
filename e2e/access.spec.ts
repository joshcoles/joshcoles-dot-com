import { SESSION_COOKIE } from '../src/auth/cookie';
import { expect, test } from './support/admin';
import { query, snapshot } from './support/database';
import { signInAs } from './support/session';

test('signed out, the admin goes to the sign-in page', async ({ page }) => {
	const response = await page.goto('/admin/hero');
	await expect(page).toHaveURL('/admin/sign-in');
	await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeVisible();
	expect(response?.headers()['x-robots-tag']).toContain('noindex');
});

test('a made-up session gets nowhere', async ({ page, context }) => {
	await context.addCookies([
		{ name: SESSION_COOKIE, value: 'made-up', domain: 'localhost', path: '/admin' },
	]);
	await page.goto('/admin/hero');
	await expect(page).toHaveURL('/admin/sign-in');
});

test('a real Google account that isn’t an admin gets nowhere', async ({ page, context }) => {
	await signInAs(context, 'stranger@example.com');
	await page.goto('/admin/hero');
	await expect(page).toHaveURL('/admin/sign-in');
});

test('signing out ends the session', async ({ admin, page }) => {
	await admin.open('hero');
	await admin.button('Sign out').click();
	await expect(page).toHaveURL('/admin/sign-in');
	await page.goto('/admin/hero');
	await expect(page).toHaveURL('/admin/sign-in');
});

test('saving after the session ends changes nothing and keeps the text', async ({
	admin,
	context,
}) => {
	const before = await snapshot();
	await admin.open('contact');
	await admin.box('Heading').fill('Typed while signed out');
	await context.clearCookies();
	await admin.saveRefused('signed out');
	await expect(admin.box('Heading')).toHaveValue('Typed while signed out');
	expect(await snapshot()).toEqual(before);
});

test('saving is refused when the section changed somewhere else', async ({ admin }) => {
	await admin.open('contact');
	await admin.box('Heading').fill('From an old tab');
	await query(
		`update sections set content = content || '{"heading": "Newer"}' where key = 'contact'`,
	);
	await admin.saveRefused('changed somewhere else');
	await expect(admin.box('Heading')).toHaveValue('From an old tab');

	await admin.open('contact');
	await expect(admin.box('Heading')).toHaveValue('Newer');
});
