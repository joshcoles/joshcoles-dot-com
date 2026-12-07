import type { ReactNode } from 'react';
import type { Tone } from '@/content/types';

const filled: Record<Tone, string> = {
	accent: 'bg-accent text-canvas',
	ember: 'bg-ember text-cream',
	line: 'bg-line text-cream',
	canvas: 'bg-canvas text-cream',
};

/** Filled status badge, e.g. "Looking" or "38th in Canada". */
export function Badge({ children, tone = 'accent' }: { children: ReactNode; tone?: Tone }) {
	return (
		<span
			className={`inline-block self-start rounded-full px-3 py-1 text-xs font-bold md:text-[13px] ${filled[tone]}`}
		>
			{children}
		</span>
	);
}

/** Outlined tag, e.g. a technology or interest. */
export function Tag({ children, size = 'sm' }: { children: ReactNode; size?: 'sm' | 'md' }) {
	const sizing =
		size === 'md'
			? 'px-3.5 py-1.5 text-sm border-[1.5px]'
			: 'px-3 py-1 text-xs md:text-[13px] border';
	return (
		<span
			className={`inline-block rounded-full border-line bg-canvas font-medium text-cream ${sizing}`}
		>
			{children}
		</span>
	);
}
