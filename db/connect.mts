import { parseEnv } from '@neon/env';
import pg from 'pg';
import config from '../neon.ts';

/**
 * Opens a connection for the database scripts, after printing which branch it's for.
 *
 * Refuses production unless `allowProduction` is set, because `neon checkout` decides which database
 * .env.local points at, and that's easy to forget. `productionCommand` is named in the error.
 */
export async function connect({
	allowProduction,
	productionCommand,
}: {
	allowProduction: boolean;
	productionCommand: string;
}): Promise<pg.Client> {
	// The direct connection, not the pooled one: a session lock (see migrate.mts) needs every query to
	// reach the same session, and the pooler doesn't promise that.
	const { postgres } = parseEnv(config, ['DATABASE_URL_UNPOOLED']);
	const url = new URL(postgres.databaseUrlUnpooled);
	const isLocal = ['localhost', '127.0.0.1'].includes(url.hostname);
	const branch = isLocal ? 'local' : (process.env.NEON_BRANCH ?? 'unknown');
	console.log(`Branch: ${branch} (${url.hostname}${url.pathname})`);

	// An unknown branch might be production, so it gets the same treatment.
	if ((branch === 'production' || branch === 'unknown') && !allowProduction) {
		throw new Error(
			`This would change the ${branch} branch. Use "npm run ${productionCommand}" if you mean it, or switch with "neon checkout <name>".`,
		);
	}

	// Encrypt, and check the server's certificate. Neon's own URLs say `require`, which pg treats the
	// same way today but plans to loosen in version 9.
	if (!isLocal) url.searchParams.set('sslmode', 'verify-full');

	const client = new pg.Client({ connectionString: url.href });
	await client.connect();
	return client;
}

/** Runs a script, printing a failure as a short message instead of a stack trace. */
export async function run(main: () => Promise<void>) {
	try {
		await main();
	} catch (error) {
		console.error(error instanceof Error ? error.message : error);
		if (error instanceof Error && error.cause) console.error(error.cause);
		process.exitCode = 1;
	}
}
