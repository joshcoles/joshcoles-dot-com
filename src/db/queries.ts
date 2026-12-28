import type pg from 'pg';
import { z } from 'zod';
import { sectionSchemas } from '../content/schemas.ts';
import type {
	Activity,
	Employer,
	ImageSlot,
	Role,
	SiteContent,
	SiteLink,
	StatusCard,
	Tag,
	Tone,
} from '../content/types.ts';

/**
 * Every query the site makes. Each function turns its rows into the types in types.ts, so nothing
 * outside this folder knows what the tables look like.
 */

interface LinkColumns {
	link_label: string | null;
	link_href: string | null;
	link_external: boolean;
}

/** The link stored on a card's or activity's own row. */
function toLink(row: LinkColumns): SiteLink | undefined {
	// A check constraint keeps these both set or both null.
	if (row.link_label === null || row.link_href === null) return undefined;
	return { label: row.link_label, href: row.link_href, external: row.link_external };
}

interface ImageColumns {
	src: string | null;
	alt: string | null;
	position: string | null;
	brief: string;
	tone: Tone;
}

function toImage(row: ImageColumns): ImageSlot {
	return {
		// An empty spot has no photo to describe, so its placeholder is described by the brief.
		alt: row.alt ?? row.brief,
		src: row.src ?? undefined,
		position: row.position ?? undefined,
		brief: row.brief,
		tone: row.tone,
	};
}

/** The one-off copy, checked against its schemas. Fails if a section is missing or malformed. */
async function readSections(pool: pg.Pool) {
	const { rows } = await pool.query<{ key: string; content: unknown }>(
		'select key, content from sections',
	);
	const result = z
		.object(sectionSchemas)
		.safeParse(Object.fromEntries(rows.map(row => [row.key, row.content])));
	if (!result.success) {
		throw new Error(`The sections table has a problem:\n${z.prettifyError(result.error)}`);
	}
	return result.data;
}

/** The photos belonging to each section, by section key. */
async function readSectionImages(pool: pg.Pool): Promise<Map<string, ImageSlot[]>> {
	// A left join keeps spots with no photo yet: their media columns come back null.
	const { rows } = await pool.query<ImageColumns & { section_key: string }>(`
		select i.section_key, m.src, m.alt, m.position, i.brief, i.tone
		from section_images i
		left join media m on m.id = i.media_id
		order by i.section_key, i.sort_order
	`);
	return groupBy(rows, row => row.section_key, toImage);
}

/** The links in each menu, by menu name. */
async function readLinks(pool: pg.Pool): Promise<Map<string, SiteLink[]>> {
	const { rows } = await pool.query<SiteLink & { menu: string }>(
		'select menu, label, href, external from links order by menu, sort_order',
	);
	return groupBy(
		rows,
		row => row.menu,
		({ label, href, external }) => ({ label, href, external }),
	);
}

async function readEmployers(pool: pg.Pool): Promise<Employer[]> {
	const { rows } = await pool.query<Employer>(
		'select name, years from employers order by sort_order',
	);
	return rows;
}

async function readStatusCards(pool: pg.Pool): Promise<StatusCard[]> {
	const { rows } = await pool.query<Omit<StatusCard, 'link'> & LinkColumns>(`
		select tag, tone, title, body, link_label, link_href, link_external
		from status_cards
		order by sort_order
	`);
	return rows.map(row => ({
		tag: row.tag,
		tone: row.tone,
		title: row.title,
		body: row.body,
		link: toLink(row),
	}));
}

async function readActivities(pool: pg.Pool): Promise<Activity[]> {
	// The inner select runs once per activity and packs its tags into one JSON array, so each
	// activity stays a single row. Joining the tags instead would repeat the activity for every tag.
	// `coalesce` turns "no tags" from null into an empty array.
	const { rows } = await pool.query<
		{ slug: string; title: string; body: string; tags: Tag[] } & LinkColumns & ImageColumns
	>(`
		select
			a.slug, a.title, a.body,
			a.link_label, a.link_href, a.link_external,
			m.src, m.alt, m.position,
			a.image_brief as brief, a.image_tone as tone,
			coalesce(
				(
					select json_agg(
						json_build_object('label', t.label, 'highlight', t.highlight)
						order by t.sort_order
					)
					from activity_tags t
					where t.activity_id = a.id
				),
				'[]'
			) as tags
		from activities a
		left join media m on m.id = a.media_id
		order by a.sort_order
	`);
	return rows.map(row => ({
		id: row.slug,
		title: row.title,
		body: row.body,
		tags: row.tags.length > 0 ? row.tags : undefined,
		link: toLink(row),
		image: toImage(row),
	}));
}

async function readRoles(pool: pg.Pool): Promise<Role[]> {
	// The same pattern as the activity tags: each role's highlights arrive as an array on its row.
	const { rows } = await pool.query<Role>(`
		select
			r.title, r.company, r.location, r.dates, r.summary,
			coalesce(
				(
					select json_agg(h.body order by h.sort_order)
					from role_highlights h
					where h.role_id = r.id
				),
				'[]'
			) as highlights
		from roles r
		order by r.sort_order
	`);
	return rows;
}

/** Everything on the site, in the shape the components use. */
export async function readSite(pool: pg.Pool): Promise<SiteContent> {
	// The queries don't depend on each other, so they run at the same time.
	const [sections, images, links, employers, cards, activities, roles] = await Promise.all([
		readSections(pool),
		readSectionImages(pool),
		readLinks(pool),
		readEmployers(pool),
		readStatusCards(pool),
		readActivities(pool),
		readRoles(pool),
	]);

	const [heroImage] = images.get('hero') ?? [];
	if (!heroImage) throw new Error('The hero needs a row in section_images.');
	const [first, second, third] = images.get('offTheClock') ?? [];
	if (!first || !second || !third) {
		throw new Error('The offTheClock section needs three rows in section_images.');
	}

	return {
		...sections,
		nav: links.get('nav') ?? [],
		hero: { ...sections.hero, image: heroImage },
		workStrip: { ...sections.workStrip, employers },
		rightNow: { ...sections.rightNow, cards },
		thingsIDo: { ...sections.thingsIDo, activities },
		offTheClock: { ...sections.offTheClock, images: [first, second, third] },
		work: { ...sections.work, roles },
		notFound: { ...sections.notFound, links: links.get('notFound') ?? [] },
	};
}

/** Splits rows into lists by key, keeping their order. */
function groupBy<Row, Item>(
	rows: Row[],
	key: (row: Row) => string,
	toItem: (row: Row) => Item,
): Map<string, Item[]> {
	const groups = new Map<string, Item[]>();
	for (const row of rows) {
		const group = groups.get(key(row)) ?? [];
		group.push(toItem(row));
		groups.set(key(row), group);
	}
	return groups;
}
