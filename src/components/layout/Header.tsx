import Link from 'next/link';
import { getSite } from '@/content/getSite';
import type { SiteContent, SiteLink } from '@/content/types';
import MobileMenu from './MobileMenu';

/** Nav links plus the resume link when a PDF is available. */
function navLinks({ nav, person }: SiteContent): SiteLink[] {
	const { resumePdf } = person;
	return resumePdf ? [...nav, { label: 'Resume', href: resumePdf, external: true }] : nav;
}

export default async function Header() {
	const site = await getSite();
	const links = navLinks(site);

	return (
		<header className="relative border-b-[1.5px] border-line bg-surface">
			<div className="flex items-center justify-between gap-4 px-5 py-3.5 md:px-10 md:py-5">
				<Link href="/" className="text-lg font-bold text-cream md:text-xl">
					{site.person.name}
				</Link>

				<nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
					{links.map(link =>
						link.external ? (
							<a
								key={link.href}
								href={link.href}
								target="_blank"
								rel="noopener noreferrer"
								className="text-[15px] font-medium text-sand underline underline-offset-4 hover:opacity-80"
							>
								{link.label}
							</a>
						) : (
							<Link
								key={link.href}
								href={link.href}
								className="text-[15px] font-medium text-cream hover:opacity-80"
							>
								{link.label}
							</Link>
						),
					)}
					<Link
						href="/#contact"
						className="rounded-full bg-accent px-5 py-2.5 text-[15px] font-bold text-canvas hover:opacity-80"
					>
						Say hello
					</Link>
				</nav>

				<MobileMenu links={links} />
			</div>
		</header>
	);
}
