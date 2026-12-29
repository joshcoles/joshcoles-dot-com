import type { Item, List, SectionForm } from '@/admin/sectionTypes';

/**
 * What's on screen. It's the form plus a steady key for each item, which React needs, and which a new
 * item can't get from its id.
 */
export interface DraftItem extends Item {
	key: string;
	lists: Record<string, DraftItem[]>;
}

export interface Draft extends SectionForm {
	lists: Record<string, DraftItem[]>;
}

const mapLists = <From, To>(lists: Record<string, From[]>, change: (item: From) => To) =>
	Object.fromEntries(Object.entries(lists).map(([name, items]) => [name, items.map(change)]));

const toDraftItem = (item: Item): DraftItem => ({
	...item,
	key: item.id ?? crypto.randomUUID(),
	lists: mapLists(item.lists, toDraftItem),
});

export const toDraft = (form: SectionForm): Draft => ({
	...form,
	lists: mapLists(form.lists, toDraftItem),
});

const itemContent = ({ id, values, link, lists }: DraftItem): unknown => [
	id,
	values,
	link,
	mapLists(lists, itemContent),
];

/** The parts of a draft that count as a change, which leaves out keys and the version. */
export const contentOf = ({ values, lists }: Draft) => [values, mapLists(lists, itemContent)];

export const emptyItem = (list: List): DraftItem => ({
	key: crypto.randomUUID(),
	id: null,
	values: Object.fromEntries(
		list.fields.map(({ name, kind }) => [
			name,
			kind === 'tone' ? 'accent' : kind === 'switch' ? 'false' : '',
		]),
	),
	link: null,
	lists: Object.fromEntries((list.lists ?? []).map(({ name }) => [name, []])),
});
