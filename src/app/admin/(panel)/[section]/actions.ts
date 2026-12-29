'use server';

import type { SaveResult } from '@/admin/forms';
import { saveForm } from '@/admin/saveForm';
import { getSection, isSectionKey } from '@/admin/sections';
import { type SectionForm, sectionFormSchema } from '@/admin/sectionTypes';
import { getPool } from '@/db/pool';
import { writeSection } from '@/db/sections';

export async function saveSection(key: unknown, input: unknown): Promise<SaveResult<SectionForm>> {
	if (!isSectionKey(key)) return { ok: false, message: 'There’s no section like that.' };
	return saveForm(sectionFormSchema(getSection(key)), input, form =>
		writeSection(getPool(), key, form),
	);
}
