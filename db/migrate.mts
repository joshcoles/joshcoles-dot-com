/**
 * Applies the numbered .sql files in db/migrations/ that this database hasn't had yet, in order.
 *
 *   npm run db:migrate              apply what's pending
 *   npm run db:status               list what's applied and pending, change nothing
 *   npm run db:migrate:production   needed to apply to the production branch
 *
 * Each file runs in its own transaction, together with the row recording it in schema_migrations.
 * A file that fails leaves nothing behind.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { parseEnv } from '@neon/env';
import pg from 'pg';
import config from '../neon.ts';

const MIGRATIONS_DIR = new URL('./migrations/', import.meta.url);
const FILE_NAME = /^\d{4}_[a-z0-9_]+\.sql$/;
/** Any fixed number works: it names the lock that stops two runs overlapping. */
const LOCK_ID = 5672;

interface Migration {
	name: string;
	sql: string;
	checksum: string;
}

async function readMigrations(): Promise<Migration[]> {
	const names = (await readdir(MIGRATIONS_DIR)).filter(name => name.endsWith('.sql')).sort();

	const numbers = new Set<string>();
	for (const name of names) {
		if (!FILE_NAME.test(name)) {
			throw new Error(`${name} should be named like 0002_add_something.sql.`);
		}
		const number = name.slice(0, 4);
		if (numbers.has(number)) throw new Error(`Two migrations are numbered ${number}.`);
		numbers.add(number);
	}

	return Promise.all(
		names.map(async name => {
			// Ignore line endings, so a Windows checkout gives the same checksum.
			const sql = (await readFile(new URL(name, MIGRATIONS_DIR), 'utf8')).replaceAll(
				'\r\n',
				'\n',
			);
			return { name, sql, checksum: createHash('sha256').update(sql).digest('hex') };
		}),
	);
}

/** The migrations still to run. Throws if history and the files disagree. */
async function findPending(client: pg.Client, migrations: Migration[]): Promise<Migration[]> {
	const table = await client.query<{ present: boolean }>(
		`select to_regclass('public.schema_migrations') is not null as present`,
	);
	if (!table.rows[0].present) return migrations;

	const { rows } = await client.query<{ name: string; checksum: string }>(
		'select name, checksum from schema_migrations order by name',
	);
	const files = new Map(migrations.map(migration => [migration.name, migration]));
	for (const row of rows) {
		const file = files.get(row.name);
		if (!file) {
			throw new Error(`${row.name} was applied to this database, but its file is missing.`);
		}
		if (file.checksum !== row.checksum) {
			throw new Error(
				`${row.name} was edited after it was applied. Put it back, and make the change in a new migration.`,
			);
		}
	}

	const applied = new Set(rows.map(row => row.name));
	const pending = migrations.filter(migration => !applied.has(migration.name));
	const last = rows.at(-1)?.name;
	const late = pending.find(migration => last !== undefined && migration.name < last);
	if (late) {
		throw new Error(
			`${late.name} comes before ${last}, which is already applied. Renumber it.`,
		);
	}
	return pending;
}

async function apply(client: pg.Client, migration: Migration) {
	await client.query('begin');
	try {
		await client.query(migration.sql);
		await client.query('insert into schema_migrations (name, checksum) values ($1, $2)', [
			migration.name,
			migration.checksum,
		]);
		await client.query('commit');
	} catch (error) {
		await client.query('rollback');
		throw new Error(`${migration.name} failed and was rolled back.`, { cause: error });
	}
}

async function main() {
	const { values: flags } = parseArgs({
		options: { status: { type: 'boolean' }, production: { type: 'boolean' } },
	});

	// The direct connection, not the pooled one: the lock below belongs to a session, and the pooler
	// can hand each query to a different session.
	const { postgres } = parseEnv(config, ['DATABASE_URL_UNPOOLED']);
	const url = new URL(postgres.databaseUrlUnpooled);
	const { hostname, pathname } = url;
	const isLocal = ['localhost', '127.0.0.1'].includes(hostname);
	const branch = isLocal ? 'local' : (process.env.NEON_BRANCH ?? 'unknown');
	// Encrypt, and check the server's certificate. Neon's own URLs say `require`, which pg treats the
	// same way today but plans to loosen in version 9.
	if (!isLocal) url.searchParams.set('sslmode', 'verify-full');
	console.log(`Branch: ${branch} (${hostname}${pathname})`);

	// An unknown branch might be production, so it gets the same treatment.
	const needsFlag = branch === 'production' || branch === 'unknown';
	if (needsFlag && !flags.production && !flags.status) {
		throw new Error(
			`This would change the ${branch} branch. Use "npm run db:migrate:production" if you mean it, or switch with "neon checkout <name>".`,
		);
	}

	const migrations = await readMigrations();
	const client = new pg.Client({ connectionString: url.href });
	await client.connect();
	try {
		if (flags.status) {
			const pending = new Set(await findPending(client, migrations));
			for (const migration of migrations) {
				console.log(`${pending.has(migration) ? 'pending' : 'applied'}  ${migration.name}`);
			}
			return;
		}

		// Released when the connection closes.
		await client.query('select pg_advisory_lock($1)', [LOCK_ID]);
		const pending = await findPending(client, migrations);
		if (pending.length === 0) {
			console.log('Nothing to apply.');
			return;
		}
		await client.query(`
			create table if not exists schema_migrations (
				name text primary key,
				checksum text not null,
				applied_at timestamptz not null default now()
			)
		`);
		for (const migration of pending) {
			await apply(client, migration);
			console.log(`Applied ${migration.name}`);
		}
	} finally {
		await client.end();
	}
}

try {
	await main();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	if (error instanceof Error && error.cause) console.error(error.cause);
	process.exitCode = 1;
}
