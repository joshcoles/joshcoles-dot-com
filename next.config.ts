import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	// Static HTML export, served by Firebase Hosting from out/.
	// Cache Components and Partial Prefetching are not supported with static export yet;
	// turn them back on when the site moves to a server (e.g. Firebase App Hosting).
	output: 'export',
	cacheComponents: false,
	partialPrefetching: false,
	images: {
		// The default image optimizer needs a server.
		unoptimized: true,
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
