'use server';

import { updateTag } from 'next/cache';
import {
	type FieldErrors,
	type RightNowForm,
	rightNowSchema,
	toFieldErrors,
} from '@/admin/rightNow';
import { getAdmin } from '@/auth/session';
import { SITE_TAG } from '@/content/tags';
import { getPool } from '@/db/pool';
import { writeRightNow } from '@/db/rightNow';

export type SaveResult =
	{ ok: true; saved: RightNowForm } | { ok: false; message: string; errors?: FieldErrors };

export async function saveRightNow(input: unknown): Promise<SaveResult> {
	// Not requireAdmin(), which would leave the page and lose what was typed.
	if (!(await getAdmin())) {
		return {
			ok: false,
			message:
				'Nothing was saved, because you’ve been signed out. Sign in again in another tab, then come back and save.',
		};
	}

	const form = rightNowSchema.safeParse(input);
	if (!form.success) {
		return {
			ok: false,
			message: 'Some fields need fixing.',
			errors: toFieldErrors(form.error),
		};
	}

	let saved: RightNowForm | null;
	try {
		saved = await writeRightNow(getPool(), form.data);
	} catch (error) {
		console.error('Saving "Right now" failed:', error);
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
