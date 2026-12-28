import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import Analytics from '@/components/layout/Analytics';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ServiceWorkerCleanup from '@/components/layout/ServiceWorkerCleanup';
import { getSite } from '@/content/getSite';
import './globals.css';

const dmSans = DM_Sans({
	variable: '--font-dm-sans',
	subsets: ['latin'],
});

export async function generateMetadata(): Promise<Metadata> {
	const { meta, person } = await getSite();

	return {
		metadataBase: new URL(meta.url),
		title: meta.title,
		description: meta.description,
		openGraph: {
			title: meta.title,
			description: meta.description,
			url: meta.url,
			siteName: person.name,
			locale: 'en_CA',
			type: 'website',
		},
		twitter: { card: 'summary_large_image' },
	};
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
	const { meta } = await getSite();

	return (
		<html lang="en" className={dmSans.variable}>
			<body className="flex min-h-screen flex-col">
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
			</body>
		</html>
	);
}
