import { z } from 'zod';
import { TONES } from '@/content/tones';
import { linkAddress, requiredText, version } from './forms';

const cardSchema = z.object({
	/** The row's id, or null for a card that hasn't been saved yet. */
	id: z.string().regex(/^\d+$/).nullable(),
	tag: requiredText(30),
	tone: z.enum(TONES),
	title: requiredText(80),
	body: requiredText(500),
	link: z.object({ label: requiredText(50), href: linkAddress }).nullable(),
});

/** What the "Right now" form edits. */
export const rightNowSchema = z.object({
	version,
	label: requiredText(40),
	heading: requiredText(80),
	cards: z
		.array(cardSchema)
		.min(1, 'Keep at least one card.')
		.max(9, 'That’s too many cards. Nine is the most.'),
});

export type RightNowForm = z.infer<typeof rightNowSchema>;
export type CardForm = z.infer<typeof cardSchema>;

/** Links to other sites open in a new tab. The site's own address counts as this site. */
export function isExternal(link: string): boolean {
	return /^https?:\/\/(?!(www\.)?joshcoles\.com(\/|$|\?|#))/i.test(link);
}
