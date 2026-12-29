import { tagsManifest } from 'next/dist/server/lib/incremental-cache/tags-manifest.external';
import { SITE_TAG } from '../content/tags.ts';
import { getPool } from './pool.ts';

const CHECK_EVERY_MS = 30_000;
/** Neon can take a moment to wake up, but a server shouldn't wait long to start. */
const START_TIMEOUT_MS = 5_000;

/**
 * Tells Next that anything it cached before the last content change is out of date.
 *
 * updateTag() only reaches the server that handled the save. App Hosting can run two, and stops them
 * all when nobody visits; the next one starts from the pages made at build time. Next's in-memory
 * record of cleared tags isn't a public API, so check this when upgrading Next. If it ever stopped
 * working, pages would still refresh within the hour (see getSite).
 */
async function syncContentChanges(): Promise<void> {
	const { rows } = await getPool().query<{ changed_at: Date }>(
		'select changed_at from content_changes',
	);
	const changedAt = rows[0]?.changed_at.getTime() ?? 0;
	const known = tagsManifest.get(SITE_TAG)?.expired ?? 0;
	if (changedAt > known) tagsManifest.set(SITE_TAG, { expired: changedAt });
}

async function trySync(): Promise<void> {
	try {
		await syncContentChanges();
	} catch (error) {
		// The site works without this, just with older text for a while.
		console.warn('Could not check for content changes:', error);
	}
}

/** Checks once before the server takes visitors, then regularly while it runs. */
export async function watchContentChanges(): Promise<void> {
	const timeout = new Promise<void>(resolve => {
		setTimeout(resolve, START_TIMEOUT_MS).unref();
	});
	await Promise.race([trySync(), timeout]);
	setInterval(trySync, CHECK_EVERY_MS).unref();
}
