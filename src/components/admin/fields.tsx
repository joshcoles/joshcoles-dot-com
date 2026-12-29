'use client';

import { type ReactNode, useId } from 'react';

/** The scroll margin keeps a focused field clear of the save bar at the bottom of the screen. */
const inputClasses =
	'w-full scroll-my-32 rounded-xl border-[1.5px] bg-canvas px-3.5 py-2.5 text-base text-cream placeholder:text-sand/60';

/** A labelled text box. `multiline` makes it a textarea that grows with its text. */
export function TextField({
	label,
	value,
	onChange,
	error,
	hint,
	multiline = false,
	inputMode,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
	error?: string;
	hint?: string;
	multiline?: boolean;
	inputMode?: 'url';
}) {
	const id = useId();
	const props = {
		id,
		value,
		'aria-invalid': error ? true : undefined,
		'aria-describedby': error || hint ? `${id}-note` : undefined,
		className: `${inputClasses} ${error ? 'border-label' : 'border-line'}`,
	};

	return (
		<div>
			<label htmlFor={id} className="mb-1.5 block text-sm font-bold text-cream">
				{label}
			</label>
			{multiline ? (
				<textarea
					{...props}
					rows={3}
					onChange={event => onChange(event.target.value)}
					className={`${props.className} field-sizing-content min-h-24`}
				/>
			) : (
				<input
					{...props}
					type="text"
					inputMode={inputMode}
					autoCapitalize={inputMode === 'url' ? 'none' : undefined}
					onChange={event => onChange(event.target.value)}
				/>
			)}
			{(error || hint) && (
				<p
					id={`${id}-note`}
					className={`mt-1.5 text-sm ${error ? 'font-bold text-label' : 'text-sand'}`}
				>
					{error ?? hint}
				</p>
			)}
		</div>
	);
}

/** Small outlined button for actions on part of a form. */
export function SmallButton({
	children,
	onClick,
	disabled,
	label,
}: {
	children: ReactNode;
	onClick: () => void;
	disabled?: boolean;
	/** What screen readers say, when the text alone isn't enough. */
	label?: string;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			disabled={disabled}
			aria-label={label}
			className="min-h-10 rounded-full border-[1.5px] border-line px-4 text-sm font-bold text-cream hover:bg-surface disabled:opacity-40"
		>
			{children}
		</button>
	);
}
