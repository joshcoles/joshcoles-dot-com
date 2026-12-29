'use client';

import { useRef, useState, useTransition } from 'react';
import {
	type CardForm,
	type FieldErrors,
	type RightNowForm,
	rightNowSchema,
	toFieldErrors,
} from '@/admin/rightNow';
import { SmallButton, TextField } from '@/components/admin/fields';
import { useUnsavedWarning } from '@/components/admin/unsavedChanges';
import { saveRightNow } from './actions';
import CardFields from './CardFields';

/** React needs a steady key per card, and a new card has no id until it's saved. */
type Draft = Omit<RightNowForm, 'cards'> & { cards: (CardForm & { key: string })[] };

const toDraft = (form: RightNowForm): Draft => ({
	...form,
	cards: form.cards.map(card => ({ ...card, key: card.id ?? crypto.randomUUID() })),
});

const toForm = (draft: Draft): RightNowForm => ({
	...draft,
	// The schema drops the key.
	cards: draft.cards,
});

/** Whether two drafts would save the same thing. Keys and versions don't count. */
const sameContent = (a: Draft, b: Draft) => {
	const content = ({ label, heading, cards }: Draft) =>
		JSON.stringify([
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
		]);
	return content(a) === content(b);
};

type Status = { kind: 'saved'; at: number } | { kind: 'error'; message: string };

export default function RightNowEditor({ initial }: { initial: RightNowForm }) {
	const [saved, setSaved] = useState(() => toDraft(initial));
	const [draft, setDraft] = useState(saved);
	const [errors, setErrors] = useState<FieldErrors>({});
	const [status, setStatus] = useState<Status>();
	const [pending, startTransition] = useTransition();
	const form = useRef<HTMLFormElement>(null);

	const dirty = !sameContent(draft, saved);
	useUnsavedWarning(dirty);

	const edit = (changes: Partial<Draft>) => {
		setDraft({ ...draft, ...changes });
		setStatus(undefined);
	};

	/** Changes which cards there are, or their order. Messages are by position, so they're cleared. */
	const editCards = (cards: Draft['cards']) => {
		edit({ cards });
		setErrors({});
	};

	const fail = (message: string, fieldErrors: FieldErrors = {}) => {
		setErrors(fieldErrors);
		setStatus({ kind: 'error', message });
		// After React has marked the fields.
		requestAnimationFrame(() => {
			form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
		});
	};

	const save = () => {
		const checked = rightNowSchema.safeParse(toForm(draft));
		if (!checked.success) {
			fail('Some fields need fixing.', toFieldErrors(checked.error));
			return;
		}
		startTransition(async () => {
			try {
				const result = await saveRightNow(checked.data);
				if (!result.ok) {
					fail(result.message, result.errors);
					return;
				}
				const next = toDraft(result.saved);
				setSaved(next);
				setDraft(next);
				setErrors({});
				setStatus({ kind: 'saved', at: Date.now() });
			} catch {
				fail('Nothing was saved. Check your connection and try again.');
			}
		});
	};

	return (
		<form
			ref={form}
			noValidate
			onSubmit={event => {
				event.preventDefault();
				save();
			}}
			className="max-w-2xl"
		>
			{/* Turns every field off while saving, so nothing typed in between gets lost. */}
			<fieldset disabled={pending} className="flex min-w-0 flex-col gap-6">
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
						onDelete={() =>
							editCards(draft.cards.filter(other => other.key !== card.key))
						}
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
			</fieldset>

			<div className="sticky bottom-0 mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t-[1.5px] border-line bg-canvas py-4">
				<button
					type="submit"
					disabled={pending || !dirty}
					className="rounded-full bg-accent px-7 py-3 font-bold text-canvas hover:opacity-80 disabled:opacity-50"
				>
					{pending ? 'Saving…' : 'Save'}
				</button>
				{dirty && !pending && (
					<SmallButton
						onClick={() => {
							setDraft(saved);
							setErrors({});
							setStatus(undefined);
						}}
					>
						Undo changes
					</SmallButton>
				)}
				<p role="status" className="text-[15px] text-cream empty:hidden">
					{status?.kind === 'error' && status.message}
					{status?.kind === 'saved' && (
						<>
							Saved.{' '}
							{/* The query gets past the CDN's copy, which can be a minute old. */}
							<a
								href={`/?saved=${status.at}#now`}
								target="_blank"
								className="font-bold underline underline-offset-4"
							>
								View it on the site
							</a>
						</>
					)}
				</p>
			</div>
		</form>
	);
}
