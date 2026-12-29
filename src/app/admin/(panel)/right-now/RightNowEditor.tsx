'use client';

import { type CardForm, type RightNowForm, rightNowSchema } from '@/admin/rightNow';
import EditorForm from '@/components/admin/EditorForm';
import { SmallButton, TextField } from '@/components/admin/fields';
import { useSectionForm } from '@/components/admin/useSectionForm';
import { saveRightNow } from './actions';
import CardFields from './CardFields';

/** React needs a steady key per card, and a new card has no id until it's saved. */
type Draft = Omit<RightNowForm, 'cards'> & { cards: (CardForm & { key: string })[] };

const toDraft = (form: RightNowForm): Draft => ({
	...form,
	cards: form.cards.map(card => ({ ...card, key: card.id ?? crypto.randomUUID() })),
});

const contentOf = ({ label, heading, cards }: Draft) => [
	label,
	heading,
	cards.map(({ id, tag, tone, title, body, link }) => [
		id,
		tag,
		tone,
		title,
		body,
		link && [link.label, link.href],
	]),
];

export default function RightNowEditor({ initial }: { initial: RightNowForm }) {
	const form = useSectionForm({
		initial,
		schema: rightNowSchema,
		save: saveRightNow,
		toDraft,
		contentOf,
	});
	const { draft, edit, errors } = form;

	/** Changes which cards there are, or their order. Messages are by position, so they're cleared. */
	const editCards = (cards: Draft['cards']) => {
		edit({ cards });
		form.clearErrors();
	};

	return (
		<EditorForm form={form} path="/" hash="now">
			<TextField
				label="Small label"
				value={draft.label}
				error={errors.label}
				onChange={label => edit({ label })}
			/>
			<TextField
				label="Heading"
				value={draft.heading}
				error={errors.heading}
				onChange={heading => edit({ heading })}
			/>

			{draft.cards.map((card, index) => (
				<CardFields
					key={card.key}
					card={card}
					index={index}
					count={draft.cards.length}
					errors={errors}
					onChange={changed =>
						edit({
							cards: draft.cards.map(other =>
								other.key === card.key ? { ...changed, key: card.key } : other,
							),
						})
					}
					onMove={to => {
						const cards = draft.cards.filter(other => other.key !== card.key);
						cards.splice(to, 0, card);
						editCards(cards);
					}}
					onDelete={() => editCards(draft.cards.filter(other => other.key !== card.key))}
				/>
			))}
			{errors.cards && <p className="text-sm font-bold text-label">{errors.cards}</p>}
			<div>
				<SmallButton
					onClick={() =>
						editCards([
							...draft.cards,
							{
								key: crypto.randomUUID(),
								id: null,
								tag: '',
								tone: 'accent',
								title: '',
								body: '',
								link: null,
							},
						])
					}
				>
					+ Add a card
				</SmallButton>
			</div>
		</EditorForm>
	);
}
