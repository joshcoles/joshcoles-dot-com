import { z } from 'zod';
import { TONES } from '@/content/tones';

/**
 * What the "Right now" form edits. The browser and the server check it with the same schema: the
 * browser to help, the server because it can't trust the browser.
 */

const line = (max: number) =>
	z.string().trim().min(1, 'This can’t be empty.').max(max, `Keep this under ${max} characters.`);

/** A page on this site, an email address or a web address. Nothing else, `javascript:` included. */
const href = z
	.string()
	.trim()
	.regex(
		/^(\/(?!\/)|#|https?:\/\/[^\s/]|mailto:[^\s@]+@)\S*$/i,
		'Start with /, https:// or mailto:, with no spaces.',
	);

const cardSchema = z.object({
	/** The row's id, or null for a card that hasn't been saved yet. */
	id: z.string().regex(/^\d+$/).nullable(),
	tag: line(30),
	tone: z.enum(TONES),
	title: line(80),
	body: line(500),
	link: z.object({ label: line(50), href }).nullable(),
});

export const rightNowSchema = z.object({
	/** When the section was last saved, to notice an edit made somewhere else in the meantime. */
	version: z.string(),
	label: line(40),
	heading: line(80),
	cards: z
		.array(cardSchema)
		.min(1, 'Keep at least one card.')
		.max(9, 'That’s too many cards. Nine is the most.'),
});

export type RightNowForm = z.infer<typeof rightNowSchema>;
export type CardForm = z.infer<typeof cardSchema>;

/** Messages by field, such as `cards.0.title`. */
export type FieldErrors = Record<string, string>;

/** The first message for each field that failed. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
	const errors: FieldErrors = {};
	for (const issue of error.issues) errors[issue.path.join('.')] ??= issue.message;
	return errors;
}

/** Links to other sites open in a new tab. The site's own address counts as this site. */
export function isExternal(link: string): boolean {
	return /^https?:\/\/(?!(www\.)?joshcoles\.com(\/|$|\?|#))/i.test(link);
}
