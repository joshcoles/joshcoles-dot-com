import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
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

/** Shared by the public site and the admin, which each add their own header and navigation. */
export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html lang="en" className={dmSans.variable}>
			<body className="flex min-h-screen flex-col">{children}</body>
		</html>
	);
}
