'use client';

import { getSection, type SectionKey } from '@/admin/sections';
import { type SectionForm, sectionFormSchema } from '@/admin/sectionTypes';
import { contentOf, toDraft } from '@/components/admin/drafts';
import EditorForm from '@/components/admin/EditorForm';
import FieldInput from '@/components/admin/FieldInput';
import ListEditor from '@/components/admin/ListEditor';
import { useSectionForm } from '@/components/admin/useSectionForm';
import { saveSection } from './actions';

/** The form for any section, made from its description in src/admin/sections.ts. */
export default function SectionEditor({
	section: key,
	initial,
}: {
	section: SectionKey;
	initial: SectionForm;
}) {
	const section = getSection(key);
	const form = useSectionForm({
		initial,
		schema: sectionFormSchema(section),
		save: changed => saveSection(key, changed),
		toDraft,
		contentOf,
	});
	const { draft, edit, errors } = form;

	return (
		<EditorForm form={form} path={section.path} hash={section.hash}>
			{section.fields.map(field => (
				<FieldInput
					key={field.name}
					field={field}
					value={draft.values[field.name]}
					error={errors[`values.${field.name}`]}
					onChange={value => edit({ values: { ...draft.values, [field.name]: value } })}
				/>
			))}
			{section.lists?.map(list => (
				<ListEditor
					key={list.name}
					list={list}
					items={draft.lists[list.name]}
					errors={errors}
					path={`lists.${list.name}`}
					onChange={items => edit({ lists: { ...draft.lists, [list.name]: items } })}
					onRearrange={form.clearErrors}
				/>
			))}
			{section.note && <p className="text-[15px] text-sand">{section.note}</p>}
		</EditorForm>
	);
}
