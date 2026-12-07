import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import Analytics from '@/components/layout/Analytics';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ServiceWorkerCleanup from '@/components/layout/ServiceWorkerCleanup';
import { site } from '@/content/site';
import './globals.css';

const dmSans = DM_Sans({
	variable: '--font-dm-sans',
	subsets: ['latin'],
});

export const metadata: Metadata = {
	metadataBase: new URL(site.meta.url),
	title: site.meta.title,
	description: site.meta.description,
	openGraph: {
		title: site.meta.title,
		description: site.meta.description,
		url: site.meta.url,
		siteName: site.person.name,
		locale: 'en_CA',
		type: 'website',
	},
	twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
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
				<Analytics />
			</body>
		</html>
	);
}
