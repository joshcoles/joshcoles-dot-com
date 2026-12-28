import type { MetadataRoute } from 'next';
import { getSite } from '@/content/getSite';

export default async function robots(): Promise<MetadataRoute.Robots> {
	const { meta } = await getSite();

	return {
		rules: { userAgent: '*', allow: '/' },
		sitemap: new URL('/sitemap.xml', meta.url).toString(),
	};
}
