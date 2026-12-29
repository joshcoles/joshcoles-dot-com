import { z } from 'zod';
import type { sectionSchemas } from '@/content/schemas';
import { linkAddress, optionalLinkAddress, optionalText, requiredText, version } from './forms';

/**
 * The sections that are only text. Each is a list of fields, and one form (TextSectionEditor) shows
 * any of them.
 */

export interface TextField {
	/** Where the value lives in the section's JSON. `primaryCta.label` is a field inside a field. */
	name: string;
	label: string;
	hint?: string;
	rule: z.ZodType<string>;
	/** A box for longer text. */
	multiline?: boolean;
	/** Shows the web address keyboard on a phone. */
	address?: boolean;
	/** Leaves the field out of the JSON when it's empty, for ones the site treats as "not set". */
	omitEmpty?: boolean;
}

export interface TextSection {
	fields: TextField[];
	/** Where to see it on the site. */
	path: string;
	hash?: string;
	/** Anything the form leaves out. */
	note?: string;
}

/** The fields for a link shown as a button. */
function button(name: string, label: string): TextField[] {
	return [
		{ name: `${name}.label`, label: `${label} text`, rule: requiredText(40) },
		{
			name: `${name}.href`,
			label: `${label} address`,
			hint: 'A page here, like /work or /#contact, or a full https:// address.',
			rule: linkAddress,
			address: true,
		},
	];
}

export const textSections = {
	hero: {
		path: '/',
		note: 'The photo can’t be changed here yet.',
		fields: [
			{
				name: 'availability',
				label: 'Availability badge',
				hint: 'Shown on wide screens.',
				rule: requiredText(70),
			},
			{
				name: 'availabilityShort',
				label: 'Availability badge on phones',
				hint: 'A shorter version of the one above. Change both together.',
				rule: requiredText(40),
			},
			{ name: 'headline', label: 'Headline', rule: requiredText(160), multiline: true },
			{ name: 'intro', label: 'Introduction', rule: requiredText(600), multiline: true },
			...button('primaryCta', 'Main button'),
			...button('secondaryCta', 'Second button'),
		],
	},
	contact: {
		path: '/',
		hash: 'contact',
		note: 'Your email and LinkedIn addresses are under “Your details”.',
		fields: [
			{ name: 'heading', label: 'Heading', rule: requiredText(80) },
			{ name: 'body', label: 'Text', rule: requiredText(400), multiline: true },
		],
	},
	person: {
		path: '/',
		fields: [
			{
				name: 'name',
				label: 'Name',
				hint: 'Shown in the header, the footer and page titles.',
				rule: requiredText(60),
			},
			{ name: 'location', label: 'Location', rule: requiredText(60) },
			{
				name: 'timezone',
				label: 'Time zone',
				hint: 'Shown under the main photo.',
				rule: requiredText(40),
			},
			{
				name: 'email',
				label: 'Email',
				rule: z.string().trim().pipe(z.email('This doesn’t look like an email address.')),
			},
			{
				name: 'linkedin',
				label: 'LinkedIn address',
				rule: z
					.string()
					.trim()
					.regex(/^https:\/\/[^\s/]\S*$/i, 'Start with https://, with no spaces.'),
				address: true,
			},
			{
				name: 'resumePdf',
				label: 'Résumé address',
				hint: 'Adds résumé links to the menu, the contact section and the work page. Leave it empty to hide them.',
				rule: optionalLinkAddress,
				address: true,
				omitEmpty: true,
			},
		],
	},
	footer: {
		path: '/',
		fields: [
			{
				name: 'note',
				label: 'Note',
				hint: 'Shown across from the copyright line. Leave it empty to hide it.',
				rule: optionalText(120),
			},
		],
	},
	notFound: {
		path: '/no-such-page',
		note: 'The buttons can’t be changed here yet.',
		fields: [
			{ name: 'label', label: 'Small label', rule: requiredText(40) },
			{ name: 'heading', label: 'Heading', rule: requiredText(80) },
			{ name: 'body', label: 'Text', rule: requiredText(300), multiline: true },
		],
	},
	meta: {
		path: '/',
		note: 'The picture on shared links isn’t made from these, so it needs a code change.',
		fields: [
			{
				name: 'title',
				label: 'Page title',
				hint: 'Shown in the browser tab, in search results and on shared links.',
				rule: requiredText(90),
			},
			{
				name: 'description',
				label: 'Description',
				hint: 'Search results usually cut this off after about 155 characters.',
				rule: requiredText(300),
				multiline: true,
			},
		],
	},
} satisfies Partial<Record<keyof typeof sectionSchemas, TextSection>>;

export type TextSectionKey = keyof typeof textSections;

export function isTextSection(key: unknown): key is TextSectionKey {
	return typeof key === 'string' && Object.hasOwn(textSections, key);
}

/** Values by field name. */
export interface TextSectionForm {
	version: string;
	values: Record<string, string>;
}

/** Only knows the section's own fields, so nothing else can be written through it. */
export function textSectionSchema(key: TextSectionKey): z.ZodType<TextSectionForm> {
	const section: TextSection = textSections[key];
	return z.object({
		version,
		values: z.object(Object.fromEntries(section.fields.map(field => [field.name, field.rule]))),
	});
}
