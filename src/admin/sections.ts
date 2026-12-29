import { z } from 'zod';
import { TONES } from '@/content/tones';
import type { SiteContent } from '@/content/types';
import { linkAddress, optionalLinkAddress, optionalText, requiredText } from './forms';
import type { Field, List, Section } from './sectionTypes';

const ADDRESS_HINT = 'A page here, like /work or /#contact, or a full https:// address.';

/** The fields for a link shown as a button. */
function button(name: string, label: string): Field[] {
	return [
		{ name: `${name}.label`, label: `${label} text`, rule: requiredText(40) },
		{
			name: `${name}.href`,
			label: `${label} address`,
			hint: ADDRESS_HINT,
			rule: linkAddress,
			kind: 'address',
		},
	];
}

/** The fields for a row of the links table. */
const linkFields: Field[] = [
	{ name: 'label', label: 'Text', rule: requiredText(40) },
	{ name: 'href', label: 'Address', hint: ADDRESS_HINT, rule: linkAddress, kind: 'address' },
];

const smallLabel: Field = { name: 'label', label: 'Small label', rule: requiredText(40) };
const heading: Field = { name: 'heading', label: 'Heading', rule: requiredText(80) };

/** A plain list of text kept in the section's JSON. */
function textList(name: string, title: string, singular: string, max: number): List {
	return {
		name,
		title,
		singular,
		fields: [{ name: 'text', label: 'Text', rule: requiredText(120) }],
		min: 1,
		max,
	};
}

/**
 * Every section of the site, in the order of the admin's menu. The navigation links are edited with
 * the footer, since they don't have a row of their own in the sections table.
 */
export const sections = {
	rightNow: {
		slug: 'right-now',
		title: 'Right now',
		path: '/',
		hash: 'now',
		fields: [smallLabel, heading],
		lists: [
			{
				name: 'cards',
				title: 'Cards',
				singular: 'card',
				nameField: 'title',
				fields: [
					{ name: 'tag', label: 'Badge', rule: requiredText(30) },
					{ name: 'tone', label: 'Badge colour', rule: z.enum(TONES), kind: 'tone' },
					{ name: 'title', label: 'Title', rule: requiredText(80) },
					{ name: 'body', label: 'Text', rule: requiredText(500), kind: 'multiline' },
				],
				link: true,
				table: { name: 'status_cards' },
				min: 1,
				max: 9,
			},
		],
	},
	hero: {
		slug: 'hero',
		title: 'Hero',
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
			{ name: 'headline', label: 'Headline', rule: requiredText(160), kind: 'multiline' },
			{ name: 'intro', label: 'Introduction', rule: requiredText(600), kind: 'multiline' },
			...button('primaryCta', 'Main button'),
			...button('secondaryCta', 'Second button'),
		],
	},
	workStrip: {
		slug: 'employers',
		title: 'Employers',
		path: '/',
		hash: 'work',
		note: 'This is the short strip on the home page. The full version is under “Work history”.',
		fields: [smallLabel, ...button('link', 'Link')],
		lists: [
			{
				name: 'employers',
				title: 'Employers',
				singular: 'employer',
				fields: [
					{ name: 'name', label: 'Name', rule: requiredText(60) },
					{
						name: 'years',
						label: 'Years',
						hint: 'Like 2020–24.',
						rule: requiredText(20),
					},
				],
				table: { name: 'employers' },
				min: 1,
				max: 8,
			},
		],
	},
	thingsIDo: {
		slug: 'things-i-do',
		title: 'Things I do',
		path: '/',
		hash: 'things',
		note: 'Photos can’t be changed here yet. Tiles can’t be added or deleted until they can.',
		fields: [
			smallLabel,
			heading,
			{ name: 'intro', label: 'Introduction', rule: requiredText(300), kind: 'multiline' },
		],
		lists: [
			{
				name: 'activities',
				title: 'Tiles',
				singular: 'tile',
				fields: [
					{ name: 'title', label: 'Title', rule: requiredText(60) },
					{ name: 'body', label: 'Text', rule: requiredText(700), kind: 'multiline' },
				],
				link: true,
				lists: [
					{
						name: 'tags',
						title: 'Tags',
						singular: 'tag',
						fields: [
							{ name: 'label', label: 'Text', rule: requiredText(40) },
							{
								name: 'highlight',
								label: 'Make it stand out',
								rule: z.enum(['true', 'false']),
								kind: 'switch',
							},
						],
						table: { name: 'activity_tags', parent: 'activity_id' },
						max: 8,
					},
				],
				table: { name: 'activities' },
				max: 12,
				fixed: true,
			},
		],
	},
	offTheClock: {
		slug: 'off-the-clock',
		title: 'Off the clock',
		path: '/',
		hash: 'offclock',
		note: 'The photos can’t be changed here yet.',
		fields: [
			smallLabel,
			heading,
			{ name: 'body', label: 'Text', rule: requiredText(500), kind: 'multiline' },
		],
		lists: [
			textList('interests', 'Interests', 'interest', 12),
			textList('education', 'Education', 'line', 6),
			textList('languages', 'Languages', 'language', 8),
		],
	},
	contact: {
		slug: 'contact',
		title: 'Contact',
		path: '/',
		hash: 'contact',
		note: 'Your email and LinkedIn addresses are under “Your details”.',
		fields: [
			{ name: 'heading', label: 'Heading', rule: requiredText(80) },
			{ name: 'body', label: 'Text', rule: requiredText(400), kind: 'multiline' },
		],
	},
	work: {
		slug: 'work-history',
		title: 'Work history',
		path: '/work',
		note: 'The short list of employers on the home page is separate. Change it under “Employers”.',
		fields: [
			heading,
			{ name: 'intro', label: 'Introduction', rule: requiredText(500), kind: 'multiline' },
		],
		lists: [
			{
				name: 'roles',
				title: 'Roles',
				singular: 'role',
				fields: [
					{ name: 'title', label: 'Job title', rule: requiredText(80) },
					{ name: 'company', label: 'Company', rule: requiredText(60) },
					{ name: 'location', label: 'Location', rule: requiredText(60) },
					{
						name: 'dates',
						label: 'Dates',
						hint: 'Like June 2025 – November 2026.',
						rule: requiredText(60),
					},
					{
						name: 'summary',
						label: 'Summary',
						rule: requiredText(400),
						kind: 'multiline',
					},
				],
				lists: [
					{
						name: 'highlights',
						title: 'Highlights',
						singular: 'highlight',
						fields: [
							{
								name: 'body',
								label: 'Text',
								rule: requiredText(400),
								kind: 'multiline',
							},
						],
						table: { name: 'role_highlights', parent: 'role_id' },
						max: 10,
					},
				],
				table: { name: 'roles' },
				min: 1,
				max: 12,
			},
			textList('earlier', 'Earlier and alongside', 'line', 15),
		],
	},
	person: {
		slug: 'person',
		title: 'Your details',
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
				kind: 'address',
			},
			{
				name: 'resumePdf',
				label: 'Résumé address',
				hint: 'Adds résumé links to the menu, the contact section and the work page. Leave it empty to hide them.',
				rule: optionalLinkAddress,
				kind: 'address',
				omitEmpty: true,
			},
		],
	},
	footer: {
		slug: 'menu-and-footer',
		title: 'Menu and footer',
		path: '/',
		note: 'The “Say hello” button in the menu is always there.',
		fields: [
			{
				name: 'note',
				label: 'Footer note',
				hint: 'Shown across from the copyright line. Leave it empty to hide it.',
				rule: optionalText(120),
			},
		],
		lists: [
			{
				name: 'nav',
				title: 'Menu links',
				singular: 'link',
				fields: linkFields,
				table: {
					name: 'links',
					only: { column: 'menu', value: 'nav' },
					external: { column: 'external', address: 'href' },
				},
				max: 6,
			},
		],
	},
	notFound: {
		slug: 'not-found',
		title: '404 page',
		path: '/no-such-page',
		fields: [
			{ name: 'label', label: 'Small label', rule: requiredText(40) },
			{ name: 'heading', label: 'Heading', rule: requiredText(80) },
			{ name: 'body', label: 'Text', rule: requiredText(300), kind: 'multiline' },
		],
		lists: [
			{
				name: 'links',
				title: 'Buttons',
				singular: 'button',
				fields: linkFields,
				table: {
					name: 'links',
					only: { column: 'menu', value: 'notFound' },
					external: { column: 'external', address: 'href' },
				},
				min: 1,
				max: 4,
			},
		],
	},
	meta: {
		slug: 'meta',
		title: 'Search and sharing',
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
				kind: 'multiline',
			},
		],
	},
} satisfies Record<Exclude<keyof SiteContent, 'nav'>, Section>;

export type SectionKey = keyof typeof sections;

export const sectionKeys = Object.keys(sections) as SectionKey[];

export function getSection(key: SectionKey): Section {
	return sections[key];
}

export function isSectionKey(key: unknown): key is SectionKey {
	return typeof key === 'string' && Object.hasOwn(sections, key);
}
