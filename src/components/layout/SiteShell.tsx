import type { ReactNode } from 'react';
import { getSite } from '@/content/getSite';
import Analytics from './Analytics';
import Footer from './Footer';
import Header from './Header';
import ServiceWorkerCleanup from './ServiceWorkerCleanup';

/** Everything around a public page: skip link, header, footer and analytics. The admin has its own. */
export default async function SiteShell({ children }: { children: ReactNode }) {
	const { meta } = await getSite();

	return (
		<>
			<a
				href="#main"
				className="sr-only rounded-full bg-accent px-4 py-2 font-bold text-canvas focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
			>
				Skip to content
			</a>
			<Header />
			<main id="main" className="flex-1">
				{children}
			</main>
			<Footer />
			<ServiceWorkerCleanup />
			<Analytics id={meta.analyticsId} siteUrl={meta.url} />
		</>
	);
}
