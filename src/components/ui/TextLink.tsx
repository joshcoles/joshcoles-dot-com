import Link from 'next/link';
import type { SiteLink } from '@/content/types';

/** Bold underlined link with a trailing arrow (↗ for external links). */
export default function TextLink({ link, className = '' }: { link: SiteLink; className?: string }) {
	const classes = `self-start font-bold text-cream underline underline-offset-4 transition-opacity hover:opacity-80 ${className}`;
	const label = `${link.label} ${link.external ? '↗' : '→'}`;

	if (link.external) {
		return (
			<a href={link.href} target="_blank" rel="noopener noreferrer" className={classes}>
				{label}
			</a>
		);
	}

	return (
		<Link href={link.href} className={classes}>
			{label}
		</Link>
	);
}
