import { z } from 'zod';
import type { SiteContent } from './types.ts';

/**
 * The fields of each row in the `sections` table. Postgres only knows that `content` is a JSON
 * object, so this is where its shape is checked. Lists with their own table aren't in here.
 */

const text = z.string().min(1);

const link = z.object({
	label: text,
	href: text,
	external: z.boolean().optional(),
});

export const sectionSchemas = {
	person: z.object({
		name: text,
		location: text,
		timezone: text,
		email: z.email(),
		linkedin: z.url(),
		resumePdf: text.optional(),
	}),
	meta: z.object({
		title: text,
		description: text,
		url: z.url(),
		analyticsId: text.optional(),
	}),
	hero: z.object({
		availability: text,
		availabilityShort: text,
		headline: text,
		intro: text,
		primaryCta: link,
		secondaryCta: link,
	}),
	workStrip: z.object({ label: text, link }),
	rightNow: z.object({ label: text, heading: text, updated: text }),
	thingsIDo: z.object({ label: text, heading: text, intro: text }),
	offTheClock: z.object({
		label: text,
		heading: text,
		body: text,
		interests: z.array(text),
		education: z.array(text),
		languages: z.array(text),
	}),
	contact: z.object({ heading: text, body: text }),
	// The footer note can be empty, which hides it.
	footer: z.object({ note: z.string() }),
	work: z.object({ heading: text, intro: text, earlier: z.array(text) }),
	notFound: z.object({ label: text, heading: text, body: text }),
} satisfies Record<Exclude<keyof SiteContent, 'nav'>, z.ZodType>;
