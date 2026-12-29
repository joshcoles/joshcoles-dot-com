import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { getPool } from '@/db/pool';
import { readSite } from '@/db/queries';
import { SITE_TAG } from './tags';
import type { SiteContent } from './types';

/**
 * All copy for the site, read from Postgres.
 *
 * Cached, so pages are prerendered at build time and visitors never wait for the database. A save in
 * the admin clears it, and other servers notice through contentChanges.ts. Failing that, after an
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
