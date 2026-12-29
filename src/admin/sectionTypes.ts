import { z } from 'zod';
import { linkAddress, requiredText, version } from './forms';

/**
 * How the admin describes a section of the site. The form, its checks and the SQL that saves it are
 * all made from these descriptions (sections.ts), so adding a field is one entry in a list.
 */

export interface Field {
	/**
	 * Where the value is stored: a column, or a place in the section's JSON. `primaryCta.label` is a
	 * field inside a field.
	 */
	name: string;
	label: string;
	hint?: string;
	/** Every value is text on its way through the form, a colour or a switch included. */
	rule: z.ZodType<string>;
	/** How it's shown. A single line if left out. */
	kind?: 'multiline' | 'address' | 'tone' | 'switch';
	/** Leaves the field out of the JSON when it's empty, for ones the site treats as "not set". */
	omitEmpty?: boolean;
}

export interface List {
	name: string;
	title: string;
	/** One of them, as it reads in a sentence: "Add a card". */
	singular: string;
	/** The field that says which item is which, for screen readers. The first one if left out. */
	nameField?: string;
	fields: Field[];
	/** Each item can have a link, kept in its link_label, link_href and link_external columns. */
	link?: boolean;
	/** Lists inside each item. */
	lists?: List[];
	min?: number;
	max: number;
	/** Items can be edited and moved, but not added or deleted. */
	fixed?: boolean;
	/** Rows in a table, or left out for an array of text in the section's JSON. */
	table?: {
		name: string;
		/** The column pointing at the item this list is inside. */
		parent?: string;
		/** Picks out this list when a table holds several, and is set on new rows. */
		only?: { column: string; value: string };
		/** A column that says whether this other column's address leaves the site. */
		external?: { column: string; address: string };
	};
}

export interface Section {
	slug: string;
	title: string;
	/** Where to see it on the site. */
	path: string;
	hash?: string;
	/** Anything the form leaves out. */
	note?: string;
	fields: Field[];
	lists?: List[];
}

export interface Item {
	/** The row's id. Null for one that hasn't been saved, and in lists that aren't in a table. */
	id: string | null;
	values: Record<string, string>;
	link: { label: string; href: string } | null;
	lists: Record<string, Item[]>;
}

export interface SectionForm {
	version: string;
	values: Record<string, string>;
	lists: Record<string, Item[]>;
}

const fieldsSchema = (fields: Field[]) =>
	z.object(Object.fromEntries(fields.map(field => [field.name, field.rule])));

function listsSchema(lists: List[] = []): z.ZodType<Record<string, Item[]>> {
	return z.object(
		Object.fromEntries(
			lists.map(list => {
				const item: z.ZodType<Item> = z.object({
					id: z.string().regex(/^\d+$/).nullable(),
					values: fieldsSchema(list.fields),
					link: list.link
						? z.object({ label: requiredText(50), href: linkAddress }).nullable()
						: z.null(),
					lists: listsSchema(list.lists),
				});
				const min = list.min ?? 0;
				return [
					list.name,
					z
						.array(item)
						.min(min, `Keep at least ${min}.`)
						.max(list.max, `That’s too many. ${list.max} is the most.`),
				];
			}),
		),
	);
}

/** Only knows the section's own fields and lists, so nothing else can be written through it. */
export function sectionFormSchema(section: Section): z.ZodType<SectionForm> {
	return z.object({
		version,
		values: fieldsSchema(section.fields),
		lists: listsSchema(section.lists),
	});
}
