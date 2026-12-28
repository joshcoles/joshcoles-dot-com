import pg from 'pg';
import { secureUrl } from './url.ts';

function createPool(): pg.Pool {
	const connectionString = process.env.DATABASE_URL;
	if (!connectionString) {
		throw new Error(
			'DATABASE_URL is not set. Locally, run "neon checkout <branch>" to fill in .env.local. On App Hosting it comes from the database-url secret (apphosting.yaml).',
		);
	}

	const pool = new pg.Pool({
		connectionString: secureUrl(connectionString).href,
		// Reads are cached, so a few connections per instance is plenty.
		max: 5,
		// Neon can be asleep, and takes a moment to wake up.
		connectionTimeoutMillis: 15_000,
		// Let `next build` and scripts finish without waiting for idle connections to time out.
		allowExitOnIdle: true,
	});
	// Neon closes idle connections when it goes to sleep. Without a listener, that error would crash
	// the server. The pool has already dropped the connection and opens a new one when needed.
	pool.on('error', error => console.warn('Idle database connection closed:', error.message));
	return pool;
}

// `next dev` reloads modules on every edit. Keeping the pool on globalThis stops each reload from
// opening another one.
const store = globalThis as typeof globalThis & { databasePool?: pg.Pool };

/**
 * The shared connection pool. Created on first use, so importing this file never needs a database.
 */
export function getPool(): pg.Pool {
	store.databasePool ??= createPool();
	return store.databasePool;
}
