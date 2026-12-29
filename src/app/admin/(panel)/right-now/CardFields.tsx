'use client';

import type { FieldErrors } from '@/admin/forms';
import type { CardForm } from '@/admin/rightNow';
import { SmallButton, TextField } from '@/components/admin/fields';
import { Badge } from '@/components/ui/Pill';
import { TONE_LABELS, TONES } from '@/content/tones';

/** One card's fields, with buttons to move and delete it. */
export default function CardFields({
	card,
	index,
	count,
	errors,
	onChange,
	onMove,
	onDelete,
}: {
	card: CardForm;
	index: number;
	count: number;
	errors: FieldErrors;
	onChange: (card: CardForm) => void;
	onMove: (to: number) => void;
	onDelete: () => void;
}) {
	const error = (field: string) => errors[`cards.${index}.${field}`];
	const name = card.title || `card ${index + 1}`;

	return (
		<fieldset className="min-w-0 rounded-2xl border-[1.5px] border-line p-4 md:p-6">
			<legend className="px-2 text-sm font-bold text-label">Card {index + 1}</legend>
			<div className="flex flex-col gap-5">
				<TextField
					label="Badge"
					value={card.tag}
					error={error('tag')}
					onChange={tag => onChange({ ...card, tag })}
				/>
				<div role="radiogroup" aria-label={`Badge colour for ${name}`}>
					<p className="mb-1.5 text-sm font-bold text-cream">Badge colour</p>
					<div className="flex flex-wrap gap-2">
						{TONES.map(tone => (
							<label
								key={tone}
								className="flex min-h-10 cursor-pointer items-center rounded-full border-2 border-transparent px-1.5 has-checked:border-cream has-focus-visible:outline-2 has-focus-visible:outline-label"
							>
								<input
									type="radio"
									name={`tone-${index}`}
									checked={card.tone === tone}
									onChange={() => onChange({ ...card, tone })}
									className="sr-only"
								/>
								<span className="flex">
									<Badge tone={tone}>{TONE_LABELS[tone]}</Badge>
								</span>
							</label>
						))}
					</div>
				</div>
				<TextField
					label="Title"
					value={card.title}
					error={error('title')}
					onChange={title => onChange({ ...card, title })}
				/>
				<TextField
					label="Text"
					multiline
					value={card.body}
					error={error('body')}
					onChange={body => onChange({ ...card, body })}
				/>

				{card.link ? (
					<div className="flex flex-col gap-5 rounded-xl bg-surface/60 p-4">
						<TextField
							label="Link text"
							value={card.link.label}
							error={error('link.label')}
							onChange={label =>
								onChange({
									...card,
									link: { label, href: card.link?.href ?? '' },
								})
							}
						/>
						<TextField
							label="Link address"
							inputMode="url"
							value={card.link.href}
							error={error('link.href')}
							hint="A page here, like /work or /#contact, or a full https:// address."
							onChange={href =>
								onChange({
									...card,
									link: { label: card.link?.label ?? '', href },
								})
							}
						/>
						<div>
							<SmallButton
								label={`Remove the link from ${name}`}
								onClick={() => onChange({ ...card, link: null })}
							>
								Remove link
							</SmallButton>
						</div>
					</div>
				) : (
					<div>
						<SmallButton
							label={`Add a link to ${name}`}
							onClick={() => onChange({ ...card, link: { label: '', href: '' } })}
						>
							Add a link
						</SmallButton>
					</div>
				)}

				<div className="flex flex-wrap gap-2 border-t border-line/50 pt-4">
					<SmallButton
						label={`Move ${name} earlier`}
						disabled={index === 0}
						onClick={() => onMove(index - 1)}
					>
						↑ Move up
					</SmallButton>
					<SmallButton
						label={`Move ${name} later`}
						disabled={index === count - 1}
						onClick={() => onMove(index + 1)}
					>
						↓ Move down
					</SmallButton>
					<SmallButton label={`Delete ${name}`} disabled={count === 1} onClick={onDelete}>
						Delete
					</SmallButton>
				</div>
			</div>
		</fieldset>
	);
}
