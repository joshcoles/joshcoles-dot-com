import type pg from 'pg';
import { type CardForm, isExternal, type RightNowForm } from '@/admin/rightNow';

/** The "Right now" section, read and written by its form in the admin. */

export async function readRightNow(db: pg.Pool | pg.PoolClient): Promise<RightNowForm> {
	// ->> reads a field out of the JSON as text. updated_at is cast to text because it's compared
	// later, and a JavaScript Date would drop its microseconds.
	const section = await db.query<{ version: string; label: string; heading: string }>(`
		select
			updated_at::text as version,
			content ->> 'label' as label,
			content ->> 'heading' as heading
		from sections
		where key = 'rightNow'
	`);
	if (section.rows.length === 0) throw new Error('The rightNow section is missing.');

	const cards = await db.query<
		Omit<CardForm, 'link'> & { link_label: string | null; link_href: string | null }
	>(`
		select id, tag, tone, title, body, link_label, link_href
		from status_cards
		order by sort_order
	`);
	return {
		...section.rows[0],
		cards: cards.rows.map(({ link_label, link_href, ...card }) => ({
			...card,
			link:
				link_label !== null && link_href !== null
					? { label: link_label, href: link_href }
					: null,
		})),
	};
}

/**
 * Saves the whole section and returns it as saved. Returns null, changing nothing, if it was edited
 * somewhere else since the form was opened.
 */
export async function writeRightNow(
	pool: pg.Pool,
	form: RightNowForm,
): Promise<RightNowForm | null> {
	// A transaction has to stay on one connection, so this borrows one instead of using the pool.
	const client = await pool.connect();
	try {
		await client.query('begin');
		// The sort_order constraints are checked at commit rather than after every statement, so cards
		// can pass through each other's places while they're being reordered.
		await client.query('set constraints all deferred');

		// Only matches if nobody saved in between. `||` merges the new fields into the JSON, and the
		// trigger on this table moves updated_at on, which becomes the next version.
		const section = await client.query(
			`update sections
			set content = content || jsonb_build_object('label', $1::text, 'heading', $2::text)
			where key = 'rightNow' and updated_at = $3::timestamptz`,
			[form.label, form.heading, form.version],
		);
		if (section.rowCount === 0) {
			await client.query('rollback');
			return null;
		}

		// Cards that are no longer in the form. `<> all` means "not equal to any of these".
		await client.query('delete from status_cards where id <> all($1::bigint[])', [
			form.cards.flatMap(card => card.id ?? []),
		]);
		for (const [order, card] of form.cards.entries()) {
			const values = [
				card.tag,
				card.tone,
				card.title,
				card.body,
				card.link?.label ?? null,
				card.link?.href ?? null,
				card.link ? isExternal(card.link.href) : false,
				order,
			];
			if (card.id === null) {
				await client.query(
					`insert into status_cards
						(tag, tone, title, body, link_label, link_href, link_external, sort_order)
					values ($1, $2, $3, $4, $5, $6, $7, $8)`,
					values,
				);
				continue;
			}
			const updated = await client.query(
				`update status_cards
				set tag = $1, tone = $2, title = $3, body = $4,
					link_label = $5, link_href = $6, link_external = $7, sort_order = $8
				where id = $9`,
				[...values, card.id],
			);
			// The card was deleted some other way, such as with SQL.
			if (updated.rowCount === 0) {
				await client.query('rollback');
				return null;
			}
		}

		const saved = await readRightNow(client);
		await client.query('commit');
		return saved;
	} catch (error) {
		await client.query('rollback').catch(() => {});
		throw error;
	} finally {
		client.release();
	}
}
