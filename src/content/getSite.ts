import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { getPool } from '@/db/pool';
import { readSite } from '@/db/queries';
import type { SiteContent } from './types';

/** Tag on the cached content. The admin (Phase 4) clears it after a save. */
export const SITE_TAG = 'site';

/**
 * All copy for the site, read from Postgres.
 *
 * Cached, so pages are prerendered at build time and visitors never wait for the database. After an
 * hour, the next visit still gets the cached copy while a fresh one loads in the background. If the
 * database is down, that refresh fails and the cached copy keeps being served. The long `expire`
 * matters there: once an entry expires, a visitor has to wait for the database.
 */
export async function getSite(): Promise<SiteContent> {
	'use cache';
	cacheLife({ stale: 300, revalidate: 60 * 60, expire: 60 * 60 * 24 * 365 });
	cacheTag(SITE_TAG);

	return readSite(getPool());
}
