/**
 * Loads the content of src/content/site.ts into an empty database.
 *
 *   npm run db:seed              fill the current Neon branch
 *   npm run db:seed:production   needed to fill the production branch
 *
 * It only ever fills empty tables, so it can't overwrite edits. To start over while testing, make a
 * fresh Neon branch. Everything happens in one transaction: a failure leaves nothing behind.
 */
import { parseArgs } from 'node:util';
import type pg from 'pg';
import { site } from '../src/content/site.ts';
import type { ImageSlot, SiteLink } from '../src/content/types.ts';
import { connect, run } from './connect.mts';

/** Every table but schema_migrations. */
const TABLES = [
	'sections',
	'media',
	'section_images',
	'links',
	'employers',
	'status_cards',
	'activities',
	'activity_tags',
	'roles',
	'role_highlights',
];

async function assertEmpty(client: pg.Client) {
	for (const table of TABLES) {
		// Table names can't be query parameters. These come from the fixed list above, never input.
		const { rows } = await client.query<{ filled: boolean }>(
			`select exists (select 1 from ${table}) as filled`,
		);
		if (rows[0].filled) {
			throw new Error(`The ${table} table already has content, so nothing was changed.`);
		}
	}
}

/** One row per section, holding the fields that aren't lists with their own table. */
async function seedSections(client: pg.Client) {
	const { image, ...hero } = site.hero;
	const { employers, ...workStrip } = site.workStrip;
	const { cards, ...rightNow } = site.rightNow;
	const { activities, ...thingsIDo } = site.thingsIDo;
	const { images, ...offTheClock } = site.offTheClock;
	const { roles, ...work } = site.work;
	const { links, ...notFound } = site.notFound;
	const { person, meta, contact, footer } = site;

	const sections = {
		person,
		meta,
		hero,
		workStrip,
		rightNow,
		thingsIDo,
		offTheClock,
		contact,
		footer,
		work,
		notFound,
	};
	for (const [key, content] of Object.entries(sections)) {
		await client.query('insert into sections (key, content) values ($1, $2)', [
			key,
			JSON.stringify(content),
		]);
	}
}

/** Adds the photo in a slot and returns its id, or null for a slot still waiting for one. */
async function insertMedia(client: pg.Client, image: ImageSlot): Promise<string | null> {
	if (!image.src) return null;
	// `returning` hands back the generated id without a second query. pg gives a bigint as a string,
	// because it can be too big for a JavaScript number.
	const { rows } = await client.query<{ id: string }>(
		'insert into media (src, alt, position) values ($1, $2, $3) returning id',
		[image.src, image.alt, image.position],
	);
	return rows[0].id;
}

async function seedSectionImages(client: pg.Client, sectionKey: string, images: ImageSlot[]) {
	for (const [order, image] of images.entries()) {
		await client.query(
			`insert into section_images (section_key, media_id, brief, tone, sort_order)
			values ($1, $2, $3, $4, $5)`,
			[sectionKey, await insertMedia(client, image), image.brief, image.tone, order],
		);
	}
}

async function seedLinks(client: pg.Client, menu: string, links: SiteLink[]) {
	for (const [order, link] of links.entries()) {
		await client.query(
			`insert into links (menu, label, href, external, sort_order)
			values ($1, $2, $3, $4, $5)`,
			[menu, link.label, link.href, link.external ?? false, order],
		);
	}
}

async function seedEmployers(client: pg.Client) {
	for (const [order, employer] of site.workStrip.employers.entries()) {
		await client.query('insert into employers (name, years, sort_order) values ($1, $2, $3)', [
			employer.name,
			employer.years,
			order,
		]);
	}
}

async function seedStatusCards(client: pg.Client) {
	for (const [order, card] of site.rightNow.cards.entries()) {
		await client.query(
			`insert into status_cards
				(tag, tone, title, body, link_label, link_href, link_external, sort_order)
			values ($1, $2, $3, $4, $5, $6, $7, $8)`,
			[
				card.tag,
				card.tone,
				card.title,
				card.body,
				card.link?.label,
				card.link?.href,
				card.link?.external ?? false,
				order,
			],
		);
	}
}

async function seedActivities(client: pg.Client) {
	for (const [order, activity] of site.thingsIDo.activities.entries()) {
		const { rows } = await client.query<{ id: string }>(
			`insert into activities
				(slug, title, body, link_label, link_href, link_external,
				media_id, image_brief, image_tone, sort_order)
			values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
			returning id`,
			[
				activity.id,
				activity.title,
				activity.body,
				activity.link?.label,
				activity.link?.href,
				activity.link?.external ?? false,
				await insertMedia(client, activity.image),
				activity.image.brief,
				activity.image.tone,
				order,
			],
		);
		for (const [tagOrder, tag] of (activity.tags ?? []).entries()) {
			await client.query(
				`insert into activity_tags (activity_id, label, highlight, sort_order)
				values ($1, $2, $3, $4)`,
				[rows[0].id, tag.label, tag.highlight ?? false, tagOrder],
			);
		}
	}
}

async function seedRoles(client: pg.Client) {
	for (const [order, role] of site.work.roles.entries()) {
		const { rows } = await client.query<{ id: string }>(
			`insert into roles (title, company, location, dates, summary, sort_order)
			values ($1, $2, $3, $4, $5, $6)
			returning id`,
			[role.title, role.company, role.location, role.dates, role.summary, order],
		);
		for (const [highlightOrder, highlight] of role.highlights.entries()) {
			await client.query(
				'insert into role_highlights (role_id, body, sort_order) values ($1, $2, $3)',
				[rows[0].id, highlight, highlightOrder],
			);
		}
	}
}

async function main() {
	const { values: flags } = parseArgs({ options: { production: { type: 'boolean' } } });
	const client = await connect({
		allowProduction: Boolean(flags.production),
		productionCommand: 'db:seed:production',
	});
	try {
		await client.query('begin');
		await assertEmpty(client);
		// Sections first: section_images has a foreign key to them.
		await seedSections(client);
		await seedSectionImages(client, 'hero', [site.hero.image]);
		await seedSectionImages(client, 'offTheClock', site.offTheClock.images);
		await seedLinks(client, 'nav', site.nav);
		await seedLinks(client, 'notFound', site.notFound.links);
		await seedEmployers(client);
		await seedStatusCards(client);
		await seedActivities(client);
		await seedRoles(client);

		const counts: string[] = [];
		for (const table of TABLES) {
			const { rows } = await client.query<{ count: number }>(
				`select count(*)::int as count from ${table}`,
			);
			counts.push(`  ${table}: ${rows[0].count}`);
		}
		await client.query('commit');
		console.log(`Loaded site.ts:\n${counts.join('\n')}`);
	} finally {
		// Closing the connection before `commit` makes Postgres roll everything back.
		await client.end();
	}
}

await run(main);
