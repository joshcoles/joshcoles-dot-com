/**
 * Checks that the database holds exactly what src/content/site.ts does, reading it the same way the
 * site does. Changes nothing, so it's safe on any branch.
 *
 *   npm run db:check
 *
 * CI runs it after seeding, to prove that the seed and the queries agree. A real database stops
 * matching as soon as its content is edited, and that's fine.
 */
import assert from 'node:assert/strict';
import { site } from '../src/content/site.ts';
import { getPool } from '../src/db/pool.ts';
import { readSite } from '../src/db/queries.ts';
import { secureUrl } from '../src/db/url.ts';
import { run } from './connect.mts';

/**
 * Drops the differences that mean nothing to the site: a missing field and an undefined one, and a
 * missing `external` or `highlight` and a false one.
 */
function normalize(content: unknown): unknown {
	return JSON.parse(
		JSON.stringify(content, (key, value) =>
			(key === 'external' || key === 'highlight') && value === false ? undefined : value,
		),
	);
}

await run(async () => {
	const pool = getPool();
	const { hostname } = secureUrl(process.env.DATABASE_URL ?? '');
	console.log(`Branch: ${process.env.NEON_BRANCH ?? 'unknown'} (${hostname})`);
	try {
		assert.deepEqual(normalize(await readSite(pool)), normalize(site));
		console.log('The database matches site.ts.');
	} finally {
		await pool.end();
	}
});
