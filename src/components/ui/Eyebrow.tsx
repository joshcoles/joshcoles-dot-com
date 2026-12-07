import type { ReactNode } from 'react';

/** Small uppercase label that sits above section headings. */
export default function Eyebrow({
	children,
	className = '',
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<p
			className={`text-xs font-bold tracking-[0.08em] text-label uppercase md:text-[13px] ${className}`}
		>
			{children}
		</p>
	);
}
