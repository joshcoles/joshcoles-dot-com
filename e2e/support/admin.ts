import { test as base, expect, type Page } from '@playwright/test';
import { ADMIN_EMAILS } from '../../src/auth/admins';
import { resetDatabase } from './database';
import { signInAs } from './session';

/** The admin, signed in, with the starting content in the database. */
export class AdminPage {
	constructor(readonly page: Page) {}

	readonly saveButton = this.page.getByRole('button', { name: 'Save', exact: true });
	readonly status = this.page.locator('form').getByRole('status');

	async open(slug: string) {
		await this.page.goto(`/admin/${slug}`);
		await expect(this.saveButton).toBeVisible();
	}

	async save() {
		await this.saveButton.click();
		await expect(this.status).toContainText('Saved.');
	}

	/** Tries to save, expecting it to be refused with this message. */
	async saveRefused(message: string) {
		await this.saveButton.click();
		await expect(this.status).toContainText(message);
	}

	/** A text box, by its whole label. */
	box(label: string) {
		return this.page.getByRole('textbox', { name: label, exact: true });
	}

	button(name: string) {
		return this.page.getByRole('button', { name, exact: true });
	}

	/** An item in a list, such as "Card 2". */
	item(name: string) {
		return this.page.getByRole('group', { name, exact: true });
	}
}

export const test = base.extend<{ admin: AdminPage; reset: void }>({
	reset: [
		async ({}, provide) => {
			await resetDatabase();
			await provide();
		},
		{ auto: true },
	],
	admin: async ({ page, context }, provide) => {
		await signInAs(context, ADMIN_EMAILS[0]);
		await provide(new AdminPage(page));
	},
});

export { expect };
