'use client';

import Link from 'next/link';
import { useEffect, useId, useState } from 'react';
import type { SiteLink } from '@/content/types';

/** "Menu" pill that opens a drop-down panel of nav links below the header on small screens. */
export default function MobileMenu({ links }: { links: SiteLink[] }) {
	const [open, setOpen] = useState(false);
	const panelId = useId();

	useEffect(() => {
		if (!open) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setOpen(false);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [open]);

	const close = () => setOpen(false);

	return (
		<div className="lg:hidden">
			<button
				type="button"
				aria-expanded={open}
				aria-controls={panelId}
				onClick={() => setOpen(value => !value)}
				className="rounded-full border-[1.5px] border-cream px-4.5 py-2.5 text-sm font-bold text-cream"
			>
				{open ? 'Close' : 'Menu'}
			</button>

			<nav
				id={panelId}
				aria-label="Main"
				hidden={!open}
				className="absolute inset-x-0 top-full z-40 border-b-[1.5px] border-line bg-surface px-5 pt-2 pb-6 shadow-lg shadow-canvas/60"
			>
				<ul className="flex flex-col">
					{links.map(link => (
						<li key={link.href} className="border-b border-line/50">
							{link.external ? (
								<a
									href={link.href}
									target="_blank"
									rel="noopener noreferrer"
									onClick={close}
									className="block py-3.5 text-lg font-medium text-cream"
								>
									{link.label} ↗
								</a>
							) : (
								<Link
									href={link.href}
									onClick={close}
									className="block py-3.5 text-lg font-medium text-cream"
								>
									{link.label}
								</Link>
							)}
						</li>
					))}
				</ul>
				<Link
					href="/#contact"
					onClick={close}
					className="mt-5 block rounded-full bg-accent px-5 py-3.5 text-center font-bold text-canvas"
				>
					Say hello
				</Link>
			</nav>
		</div>
	);
}
