'use client';

import { useId } from 'react';
import type { Field } from '@/admin/sectionTypes';
import { Badge } from '@/components/ui/Pill';
import { TONE_LABELS, TONES } from '@/content/tones';
import { TextField } from './fields';

/** The right control for a field, whatever kind it is. */
export default function FieldInput({
	field,
	value,
	error,
	label = field.label,
	onChange,
}: {
	field: Field;
	value: string;
	error?: string;
	/** Used instead of the field's own label. */
	label?: string;
	onChange: (value: string) => void;
}) {
	const id = useId();

	if (field.kind === 'tone') {
		return (
			<div role="radiogroup" aria-labelledby={id}>
				<p id={id} className="mb-1.5 text-sm font-bold text-cream">
					{label}
				</p>
				<div className="flex flex-wrap gap-2">
					{TONES.map(tone => (
						<label
							key={tone}
							className="flex min-h-10 cursor-pointer items-center rounded-full border-2 border-transparent px-1.5 has-checked:border-cream has-focus-visible:outline-2 has-focus-visible:outline-label"
						>
							<input
								type="radio"
								name={id}
								checked={value === tone}
								onChange={() => onChange(tone)}
								className="sr-only"
							/>
							<span className="flex">
								<Badge tone={tone}>{TONE_LABELS[tone]}</Badge>
							</span>
						</label>
					))}
				</div>
			</div>
		);
	}

	if (field.kind === 'switch') {
		return (
			<label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-[15px] text-cream">
				<input
					type="checkbox"
					checked={value === 'true'}
					onChange={event => onChange(String(event.target.checked))}
					className="size-5 accent-accent"
				/>
				{label}
			</label>
		);
	}

	return (
		<TextField
			label={label}
			hint={field.hint}
			multiline={field.kind === 'multiline'}
			inputMode={field.kind === 'address' ? 'url' : undefined}
			value={value}
			error={error}
			onChange={onChange}
		/>
	);
}
