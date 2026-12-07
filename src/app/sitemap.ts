import type { MetadataRoute } from 'next';
import { site } from '@/content/site';

export const dynamic = 'force-static';

/** Every public page. Add new routes here so search engines find them. */
const routes = ['/', '/work'];

export default function sitemap(): MetadataRoute.Sitemap {
	const lastModified = new Date();
	return routes.map(route => ({
		url: new URL(route, site.meta.url).toString(),
		lastModified,
	}));
}
