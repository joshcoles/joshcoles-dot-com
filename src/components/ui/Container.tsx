import type { ReactNode } from 'react';

/** Centers content at the design's 1120px width with page gutters. */
export default function Container({
	children,
	className = '',
}: {
	children: ReactNode;
	className?: string;
}) {
	return <div className={`mx-auto w-full max-w-page px-5 md:px-10 ${className}`}>{children}</div>;
}
