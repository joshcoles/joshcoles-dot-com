import Link from 'next/link';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'outline';

const variants: Record<Variant, string> = {
	primary: 'bg-accent text-canvas',
	outline: 'border-[1.5px] border-cream text-cream',
};

/** Pill-shaped link styled as a button. */
export default function Button({
	href,
	children,
	variant = 'primary',
	external = false,
	className = '',
}: {
	href: string;
	children: ReactNode;
	variant?: Variant;
	external?: boolean;
	className?: string;
}) {
	const classes = `inline-block rounded-full px-6.5 py-3.5 text-center font-bold transition-opacity hover:opacity-80 ${variants[variant]} ${className}`;

	if (external || href.startsWith('mailto:')) {
		return (
			<a
				href={href}
				className={classes}
				{...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
			>
				{children}
			</a>
		);
	}

	return (
		<Link href={href} className={classes}>
			{children}
		</Link>
	);
}
