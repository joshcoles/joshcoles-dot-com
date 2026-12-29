import type pg from 'pg';
import { isExternal } from '@/admin/forms';
import { getSection, type SectionKey } from '@/admin/sections';
import type { Field, Item, List, SectionForm } from '@/admin/sectionTypes';
import { sectionSchemas } from '@/content/schemas';

/**
 * Reads and saves any section for the admin, following its description in src/admin/sections.ts.
 *
 * Table and column names can't be query parameters, so they're written into the SQL. They only ever
 * come from those descriptions. Everything typed into a form is a parameter.
 */

type Json = { [key: string]: unknown };
type Table = NonNullable<List['table']>;

/** Thrown inside a save to undo it, because a row it was meant to change is gone. */
class ChangedElsewhere extends Error {}

const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null;
const toText = (value: unknown) =>
	value === null || value === undefined ? '' : String(value as string | number | boolean);

// The section's JSON --------------------------------------------------------------------------------

function valuesFrom(content: Json, fields: Field[]): Record<string, string> {
	return Object.fromEntries(
		fields.map(({ name }) => {
			const value = name
				.split('.')
				.reduce<unknown>(
					(part, step) => (isObject(part) ? part[step] : undefined),
					content,
				);
			return [name, toText(value)];
		}),
	);
}

/** A list of text, as items with one field. */
function itemsFrom(content: Json, list: List): Item[] {
	const value = content[list.name];
	const texts = Array.isArray(value) ? value : [];
	return texts.map(text => ({
		id: null,
		values: { [list.fields[0].name]: toText(text) },
		link: null,
		lists: {},
	}));
}

/** The JSON with the form's values and text lists put in. Anything the form doesn't have is kept. */
function withForm(content: Json, key: SectionKey, form: SectionForm): Json {
	const { fields, lists = [] } = getSection(key);
	const result = structuredClone(content);
	for (const { name, omitEmpty } of fields) {
		const steps = name.split('.');
		const last = steps.pop() ?? name;
		let target = result;
		for (const step of steps) {
			const next = isObject(target[step]) ? target[step] : {};
			target[step] = next;
			target = next;
		}
		if (omitEmpty && form.values[name] === '') delete target[last];
		else target[last] = form.values[name];
	}
	for (const list of lists) {
		if (list.table) continue;
		result[list.name] = form.lists[list.name].map(item => item.values[list.fields[0].name]);
	}
	return result;
}

// Lists with their own table ------------------------------------------------------------------------

/** The columns that say which list a row is in, with their values. */
function scopeOf(table: Table, parentId: string | null): [column: string, value: string | null][] {
	const scope: [string, string | null][] = [];
	if (table.parent) scope.push([table.parent, parentId]);
	if (table.only) scope.push([table.only.column, table.only.value]);
	return scope;
}

/** `a = $1 and b = $2`, numbering from `first`. */
const conditions = (scope: [string, unknown][], first: number) =>
	scope.map(([column], index) => `${column} = $${first + index}`).join(' and ');

async function readList(
	db: pg.Pool | pg.PoolClient,
	list: List & { table: Table },
	parentId: string | null,
): Promise<Item[]> {
	const scope = scopeOf(list.table, parentId);
	const columns = list.fields.map(field => field.name);
	if (list.link) columns.push('link_label', 'link_href');

	const { rows } = await db.query<Record<string, unknown>>(
		`select id, ${columns.join(', ')}
		from ${list.table.name}
		${scope.length > 0 ? `where ${conditions(scope, 1)}` : ''}
		order by sort_order`,
		scope.map(([, value]) => value),
	);

	const items: Item[] = [];
	for (const row of rows) {
		const id = toText(row.id);
		items.push({
			id,
			values: Object.fromEntries(list.fields.map(({ name }) => [name, toText(row[name])])),
			link:
				list.link && row.link_href !== null
					? { label: toText(row.link_label), href: toText(row.link_href) }
					: null,
			lists: await readLists(db, list.lists, id),
		});
	}
	return items;
}

/** Every list that has a table, by name. The lists are short, so a query for each is fine. */
async function readLists(
	db: pg.Pool | pg.PoolClient,
	lists: List[] = [],
	parentId: string | null,
): Promise<Record<string, Item[]>> {
	const result: Record<string, Item[]> = {};
	for (const list of lists) {
		if (list.table)
			result[list.name] = await readList(db, { ...list, table: list.table }, parentId);
	}
	return result;
}

/** What to store for an item, as column names and values. */
function columnsOf(list: List & { table: Table }, item: Item, order: number): [string, unknown][] {
	const columns: [string, unknown][] = list.fields.map(({ name }) => [name, item.values[name]]);
	if (list.link) {
		columns.push(
			['link_label', item.link?.label ?? null],
			['link_href', item.link?.href ?? null],
			['link_external', item.link ? isExternal(item.link.href) : false],
		);
	}
	const { external } = list.table;
	if (external) columns.push([external.column, isExternal(item.values[external.address])]);
	columns.push(['sort_order', order]);
	return columns;
}

/** Makes the table match the form: deletes what's gone, then updates or adds each item in order. */
async function writeList(
	client: pg.PoolClient,
	list: List & { table: Table },
	items: Item[],
	parentId: string | null,
): Promise<void> {
	const { name: table } = list.table;
	const scope = scopeOf(list.table, parentId);
	const scopeValues = scope.map(([, value]) => value);

	if (!list.fixed) {
		// `<> all` means "not equal to any of these". Rows inside a deleted one go with it, because
		// their foreign keys say `on delete cascade`.
		await client.query(
			`delete from ${table}
			where id <> all($1::bigint[]) ${scope.length > 0 ? `and ${conditions(scope, 2)}` : ''}`,
			[items.flatMap(item => item.id ?? []), ...scopeValues],
		);
	}

	for (const [order, item] of items.entries()) {
		const columns = columnsOf(list, item, order);
		let id = item.id;
		if (id === null) {
			if (list.fixed) throw new Error(`Items can't be added to ${table}.`);
			const all = [...columns, ...scope];
			const inserted = await client.query<{ id: string }>(
				`insert into ${table} (${all.map(([column]) => column).join(', ')})
				values (${all.map((_, index) => `$${index + 1}`).join(', ')})
				returning id`,
				all.map(([, value]) => value),
			);
			id = inserted.rows[0].id;
		} else {
			// The scope is checked here too, so an id from another list can't be changed through this.
			const updated = await client.query(
				`update ${table}
				set ${columns.map(([column], index) => `${column} = $${index + 1}`).join(', ')}
				where ${conditions([['id', id], ...scope], columns.length + 1)}`,
				[...columns.map(([, value]) => value), id, ...scopeValues],
			);
			if (updated.rowCount === 0) throw new ChangedElsewhere();
		}
		await writeLists(client, list.lists, item.lists, id);
	}
}

async function writeLists(
	client: pg.PoolClient,
	lists: List[] = [],
	items: Record<string, Item[]>,
	parentId: string | null,
): Promise<void> {
	for (const list of lists) {
		if (list.table) {
			await writeList(client, { ...list, table: list.table }, items[list.name], parentId);
		}
	}
}

// Whole sections ------------------------------------------------------------------------------------

export async function readSection(
	db: pg.Pool | pg.PoolClient,
	key: SectionKey,
): Promise<SectionForm> {
	// updated_at is cast to text because it's compared later, and a JavaScript Date would drop its
	// microseconds.
	const { rows } = await db.query<{ version: string; content: Json }>(
		'select updated_at::text as version, content from sections where key = $1',
		[key],
	);
	if (rows.length === 0) throw new Error(`The ${key} section is missing.`);
	const [{ version, content }] = rows;

	const { fields, lists = [] } = getSection(key);
	return {
		version,
		values: valuesFrom(content, fields),
		lists: {
			...Object.fromEntries(
				lists
					.filter(list => !list.table)
					.map(list => [list.name, itemsFrom(content, list)]),
			),
			...(await readLists(db, lists, null)),
		},
	};
}

/**
 * Saves a section and returns it as saved. Returns null, changing nothing, if it was edited somewhere
 * else since the form was opened.
 */
export async function writeSection(
	pool: pg.Pool,
	key: SectionKey,
	form: SectionForm,
): Promise<SectionForm | null> {
	// A transaction has to stay on one connection, so this borrows one instead of using the pool.
	const client = await pool.connect();
	try {
		await client.query('begin');
		// The sort_order constraints are checked at commit rather than after every statement, so items
		// can pass through each other's places while they're being reordered.
		await client.query('set constraints all deferred');

		// `for update` locks the row until this transaction ends, so two saves of the same section wait
		// for each other. It only matches if nobody saved since the form was opened.
		const current = await client.query<{ content: Json }>(
			`select content from sections
			where key = $1 and updated_at = $2::timestamptz
			for update`,
			[key, form.version],
		);
		if (current.rows.length === 0) throw new ChangedElsewhere();

		const content = withForm(current.rows[0].content, key, form);
		// The site checks this when it reads the section, so never store something it would refuse.
		sectionSchemas[key].parse(content);
		// Runs even when only a list changed: the trigger on this table moves updated_at on, which is
		// the section's next version.
		await client.query('update sections set content = $2 where key = $1', [
			key,
			JSON.stringify(content),
		]);
		await writeLists(client, getSection(key).lists, form.lists, null);

		const saved = await readSection(client, key);
		await client.query('commit');
		return saved;
	} catch (error) {
		await client.query('rollback').catch(() => {});
		if (error instanceof ChangedElsewhere) return null;
		throw error;
	} finally {
		client.release();
	}
}
