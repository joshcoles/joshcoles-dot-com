'use client';

import {
	type TextSection,
	type TextSectionForm,
	type TextSectionKey,
	textSections,
	textSectionSchema,
} from '@/admin/textSections';
import EditorForm from '@/components/admin/EditorForm';
import { TextField } from '@/components/admin/fields';
import { useSectionForm } from '@/components/admin/useSectionForm';
import { saveTextSection } from './actions';

/** The form for any section that's only text. */
export default function TextSectionEditor({
	section: key,
	initial,
}: {
	section: TextSectionKey;
	initial: TextSectionForm;
}) {
	const section: TextSection = textSections[key];
	const form = useSectionForm({
		initial,
		schema: textSectionSchema(key),
		save: changed => saveTextSection(key, changed),
		toDraft: saved => saved,
		contentOf: ({ values }) => section.fields.map(({ name }) => values[name]),
	});
	const { values } = form.draft;

	return (
		<EditorForm form={form} path={section.path} hash={section.hash}>
			{section.fields.map(field => (
				<TextField
					key={field.name}
					label={field.label}
					hint={field.hint}
					multiline={field.multiline}
					inputMode={field.address ? 'url' : undefined}
					value={values[field.name]}
					error={form.errors[`values.${field.name}`]}
					onChange={value => form.edit({ values: { ...values, [field.name]: value } })}
				/>
			))}
			{section.note && <p className="text-[15px] text-sand">{section.note}</p>}
		</EditorForm>
	);
}
