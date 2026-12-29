import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	// Served by a Next.js server on Firebase App Hosting. Pages are still prerendered at build
	// time wherever possible; Cache Components decides what can be.
	cacheComponents: true,
	partialPrefetching: true,
	experimental: {
		// Puts the styles in each page instead of a separate file. The CDN can hand out a page from
		// before a deploy, and the stylesheet that page asks for no longer exists.
		inlineCss: true,
		serverActions: {
			// Server Actions reject requests from other sites by comparing Origin with the host. These
			// are the site's own addresses, in case App Hosting's proxy reports a different host.
			allowedOrigins: [
				'joshcoles.com',
				'www.joshcoles.com',
				'joshcoles-com--portfolio-site-5672a.us-east4.hosted.app',
			],
		},
	},
	images: {
		// Photos are resized and converted to WebP by hand before they go in public/images, so
		// there's nothing for the image optimizer to do yet. Revisit with the upload pipeline
		// (ROADMAP.md, Phase 5).
		unoptimized: true,
	},
	// The share card is regenerated on the server when its cache expires, so the font and photo
	// it reads from disk have to be deployed with it.
	outputFileTracingIncludes: {
		'/opengraph-image': [
			'./assets/og-photo.jpg',
			'./node_modules/@fontsource/dm-sans/files/dm-sans-latin-{400,700}-normal.woff',
		],
	},
	async headers() {
		return [
			// How long App Hosting's CDN keeps a page. It can't be told that content changed, so this
			// is short: a save shows up within a minute. After that it may hand out the old page once
			// while it fetches the new one, but never one more than a day old.
			...['/', '/work'].map(source => ({
				source,
				headers: [
					{
						key: 'Cache-Control',
						value: 'public, s-maxage=60, stale-while-revalidate=86400',
					},
				],
			})),
			{
				// Keep the admin out of search results, and stop other sites from framing it to trick
				// a signed-in admin into clicking something.
				source: '/admin/:path*',
				headers: [
					{ key: 'X-Robots-Tag', value: 'noindex, nofollow' },
					{ key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
				],
			},
			{
				// Photos keep their file names across deploys, so cache for a week rather than
				// forever. Next sets a year-long cache on /_next/static/ by itself.
				source: '/images/:path*',
				headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }],
			},
		];
	},
	turbopack: {
		rules: {
			'*.css': {
				loaders: ['@tailwindcss/turbopack'],
				as: '*.css',
			},
		},
	},
};

export default nextConfig;
