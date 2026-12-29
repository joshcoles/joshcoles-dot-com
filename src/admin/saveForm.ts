import 'server-only';
import { updateTag } from 'next/cache';
import type { z } from 'zod';
import { getAdmin } from '@/auth/session';
import { SITE_TAG } from '@/content/tags';
import { type SaveResult, toFieldErrors } from './forms';

/**
 * The steps every form's Server Action takes: check who's asking, check the form, write it, and
 * refresh the site. `write` returns null if the section was changed somewhere else.
 */
export async function saveForm<Form>(
	schema: z.ZodType<Form>,
	input: unknown,
	write: (form: Form) => Promise<Form | null>,
): Promise<SaveResult<Form>> {
	// Not requireAdmin(), which would leave the page and lose what was typed.
	if (!(await getAdmin())) {
		return {
			ok: false,
			message:
				'Nothing was saved, because you’ve been signed out. Sign in again in another tab, then come back and save.',
		};
	}

	const form = schema.safeParse(input);
	if (!form.success) {
		return {
			ok: false,
			message: 'Some fields need fixing.',
			errors: toFieldErrors(form.error),
		};
	}

	let saved: Form | null;
	try {
		saved = await write(form.data);
	} catch (error) {
		console.error('Saving a form failed:', error);
		return {
			ok: false,
			message: 'Nothing was saved, because something went wrong. Try again.',
		};
	}
	if (!saved) {
		return {
			ok: false,
			message:
				'Nothing was saved, because this section was changed somewhere else. Copy anything you want to keep, then reload the page.',
		};
	}

	updateTag(SITE_TAG);
	return { ok: true, saved };
}
