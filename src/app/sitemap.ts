import type { MetadataRoute } from 'next';
import { cacheLife } from 'next/cache';
import { getSite } from '@/content/getSite';

/** Every public page. Add new routes here so search engines find them. */
const routes = ['/', '/work'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	// Cached so the sitemap is prerendered at build time instead of generated on every request
	// (it reads the current time). lastModified is the time the cache entry was made.
	'use cache';
	cacheLife('max');

	const { meta } = await getSite();
	const lastModified = new Date();
	return routes.map(route => ({
		url: new URL(route, meta.url).toString(),
		lastModified,
	}));
}
