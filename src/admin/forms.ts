import { z } from 'zod';

/** What every admin form shares. The browser and the server check a form with the same schema. */

/** Messages by field, such as `cards.0.title`. */
export type FieldErrors = Record<string, string>;

/** What saving returns: the form as saved, or what went wrong. */
export type SaveResult<Form> =
	{ ok: true; saved: Form } | { ok: false; message: string; errors?: FieldErrors };

/** When a section was last saved, to notice an edit made somewhere else in the meantime. */
export const version = z.string();

/** Text that can't be left empty. */
export function requiredText(max: number) {
	return z
		.string()
		.trim()
		.min(1, 'This can’t be empty.')
		.max(max, `Keep this to ${max} characters.`);
}

/** Text that can. */
export function optionalText(max: number) {
	return z.string().trim().max(max, `Keep this to ${max} characters.`);
}

/** A page on this site, an email address or a web address. Nothing else, `javascript:` included. */
export const linkAddress = z
	.string()
	.trim()
	.regex(
		/^(\/(?!\/)|#|https?:\/\/[^\s/]|mailto:[^\s@]+@)\S*$/i,
		'Start with /, https:// or mailto:, with no spaces.',
	);

/** The same, or nothing. */
export const optionalLinkAddress = z
	.string()
	.trim()
	.refine(
		address => address === '' || linkAddress.safeParse(address).success,
		'Start with /, https:// or mailto:, with no spaces.',
	);

/** Links to other sites open in a new tab. The site's own address counts as this site. */
export function isExternal(address: string): boolean {
	return /^https?:\/\/(?!(www\.)?joshcoles\.com(\/|$|\?|#))/i.test(address);
}

/** The first message for each field that failed. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
	const errors: FieldErrors = {};
	for (const issue of error.issues) errors[issue.path.join('.')] ??= issue.message;
	return errors;
}
