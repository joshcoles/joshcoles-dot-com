'use client';

import { type FieldErrors } from '@/admin/forms';
import type { List } from '@/admin/sectionTypes';
import { type DraftItem, emptyItem } from './drafts';
import FieldInput from './FieldInput';
import { SmallButton, TextField } from './fields';

/** "a card", "an employer". */
const withArticle = (noun: string) => `${/^[aeiou]/i.test(noun) ? 'an' : 'a'} ${noun}`;
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** A list of items that can be edited, moved, added and deleted, along with any lists inside them. */
export default function ListEditor({
	list,
	items,
	errors,
	path,
	onChange,
	onRearrange,
}: {
	list: List;
	items: DraftItem[];
	errors: FieldErrors;
	/** Where this list is in the form, to find its messages: `lists.cards`. */
	path: string;
	onChange: (items: DraftItem[]) => void;
	/** Called when items change places. Messages are by position, so they no longer fit. */
	onRearrange: () => void;
}) {
	/** One field each, or one and a switch, so they don't need a box around them. */
	const compact =
		list.fields.filter(field => field.kind !== 'switch').length === 1 &&
		!list.link &&
		!list.lists;

	const rearrange = (changed: DraftItem[]) => {
		onChange(changed);
		onRearrange();
	};
	const replace = (key: string, changes: Partial<DraftItem>) =>
		onChange(items.map(item => (item.key === key ? { ...item, ...changes } : item)));
	const move = (from: number, to: number) => {
		const changed = items.toSpliced(from, 1);
		changed.splice(to, 0, items[from]);
		rearrange(changed);
	};

	return (
		<section aria-label={list.title} className="flex flex-col gap-4">
			<h2 className="text-lg font-bold text-cream">{list.title}</h2>

			{items.map((item, index) => {
				const position = `${capitalize(list.singular)} ${index + 1}`;
				const name = item.values[list.nameField ?? list.fields[0].name] || position;
				const itemPath = `${path}.${index}`;
				const { link } = item;

				const buttons = (
					<div className="flex flex-wrap gap-2">
						<SmallButton
							label={`Move ${name} earlier`}
							disabled={index === 0}
							onClick={() => move(index, index - 1)}
						>
							{compact ? '↑' : '↑ Move up'}
						</SmallButton>
						<SmallButton
							label={`Move ${name} later`}
							disabled={index === items.length - 1}
							onClick={() => move(index, index + 1)}
						>
							{compact ? '↓' : '↓ Move down'}
						</SmallButton>
						{!list.fixed && (
							<SmallButton
								label={`Delete ${name}`}
								disabled={items.length <= (list.min ?? 0)}
								onClick={() => rearrange(items.toSpliced(index, 1))}
							>
								Delete
							</SmallButton>
						)}
					</div>
				);

				const fields = list.fields.map(field => (
					<FieldInput
						key={field.name}
						field={field}
						label={compact && field.kind !== 'switch' ? position : field.label}
						value={item.values[field.name]}
						error={errors[`${itemPath}.values.${field.name}`]}
						onChange={value =>
							replace(item.key, { values: { ...item.values, [field.name]: value } })
						}
					/>
				));

				if (compact) {
					const [text, ...switches] = fields;
					return (
						<div key={item.key} className="flex flex-col gap-2">
							{text}
							<div className="flex flex-wrap items-center gap-x-5 gap-y-1">
								{buttons}
								{switches}
							</div>
						</div>
					);
				}

				return (
					<fieldset
						key={item.key}
						className="min-w-0 rounded-2xl border-[1.5px] border-line p-4 md:p-6"
					>
						<legend className="px-2 text-sm font-bold text-label">{position}</legend>
						<div className="flex flex-col gap-5">
							{fields}

							{list.link && link && (
								<div className="flex flex-col gap-5 rounded-xl bg-surface/60 p-4">
									<TextField
										label="Link text"
										value={link.label}
										error={errors[`${itemPath}.link.label`]}
										onChange={label =>
											replace(item.key, { link: { ...link, label } })
										}
									/>
									<TextField
										label="Link address"
										inputMode="url"
										value={link.href}
										error={errors[`${itemPath}.link.href`]}
										hint="A page here, like /work or /#contact, or a full https:// address."
										onChange={href =>
											replace(item.key, { link: { ...link, href } })
										}
									/>
									<div>
										<SmallButton
											label={`Remove the link from ${name}`}
											onClick={() => replace(item.key, { link: null })}
										>
											Remove link
										</SmallButton>
									</div>
								</div>
							)}
							{list.link && !link && (
								<div>
									<SmallButton
										label={`Add a link to ${name}`}
										onClick={() =>
											replace(item.key, { link: { label: '', href: '' } })
										}
									>
										Add a link
									</SmallButton>
								</div>
							)}

							{list.lists?.map(inner => (
								<ListEditor
									key={inner.name}
									list={inner}
									items={item.lists[inner.name]}
									errors={errors}
									path={`${itemPath}.lists.${inner.name}`}
									onChange={changed =>
										replace(item.key, {
											lists: { ...item.lists, [inner.name]: changed },
										})
									}
									onRearrange={onRearrange}
								/>
							))}

							<div className="border-t border-line/50 pt-4">{buttons}</div>
						</div>
					</fieldset>
				);
			})}

			{errors[path] && <p className="text-sm font-bold text-label">{errors[path]}</p>}
			{!list.fixed && (
				<div>
					<SmallButton
						disabled={items.length >= list.max}
						onClick={() => rearrange([...items, emptyItem(list)])}
					>
						+ Add {withArticle(list.singular)}
					</SmallButton>
				</div>
			)}
		</section>
	);
}
