import { execFileSync } from 'node:child_process';
import pg from 'pg';
import { isLocalDatabase } from '../../src/db/url';

/** The tests' own database. Everything in it is deleted before every test. */
export const DATABASE_URL =
	process.env.E2E_DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/postgres';

if (!isLocalDatabase(new URL(DATABASE_URL))) {
	throw new Error(
		'E2E_DATABASE_URL has to be a Postgres on this machine, because the tests delete everything in it.',
	);
}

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

export async function query<Row extends pg.QueryResultRow>(
	text: string,
	values: unknown[] = [],
): Promise<Row[]> {
	const client = new pg.Client({ connectionString: DATABASE_URL });
	await client.connect();
	try {
		return (await client.query<Row>(text, values)).rows;
	} finally {
		await client.end();
	}
}

/** One column of every row, such as all the employers' names in order. */
export async function column(text: string): Promise<unknown[]> {
	return (await query(text)).map(row => Object.values(row)[0] as unknown);
}

export function runScript(name: 'migrate' | 'seed') {
	execFileSync(process.execPath, [`db/${name}.mts`], {
		env: { ...process.env, DATABASE_URL_UNPOOLED: DATABASE_URL },
		stdio: 'pipe',
	});
}

/** Puts back the content of site.ts. */
export async function resetDatabase() {
	await query(`truncate ${TABLES.join(', ')} restart identity cascade`);
	runScript('seed');
}

/** Every row of every table, without the times they changed. */
export async function snapshot() {
	const tables: Record<string, unknown[]> = {};
	for (const table of TABLES) {
		tables[table] = await column(
			`select to_jsonb(t) - 'created_at' - 'updated_at' as row from ${table} t order by 1`,
		);
	}
	return tables;
}
