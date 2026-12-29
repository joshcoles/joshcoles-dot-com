'use client';

import { usePathname } from 'next/navigation';
import { GuardedLink } from '@/components/admin/unsavedChanges';
import { adminSections } from '../sections';

/** A sidebar on wide screens, and a row that scrolls sideways on a phone. */
export default function SectionNav() {
	const pathname = usePathname();

	return (
		<nav
			aria-label="Sections"
			className="border-b-[1.5px] border-line lg:w-60 lg:shrink-0 lg:border-r-[1.5px] lg:border-b-0"
		>
			<ul className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:px-4 lg:py-8">
				{adminSections.map(({ slug, title }) => {
					const href = `/admin/${slug}`;
					const current = pathname === href;
					return (
						<li key={slug}>
							<GuardedLink
								href={href}
								aria-current={current ? 'page' : undefined}
								className={`block rounded-xl px-3.5 py-2.5 text-[15px] font-medium whitespace-nowrap ${
									current
										? 'bg-accent text-canvas'
										: 'text-cream hover:bg-surface'
								}`}
							>
								{title}
							</GuardedLink>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
