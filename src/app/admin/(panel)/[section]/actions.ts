'use server';

import type { SaveResult } from '@/admin/forms';
import { saveForm } from '@/admin/saveForm';
import { isTextSection, type TextSectionForm, textSectionSchema } from '@/admin/textSections';
import { getPool } from '@/db/pool';
import { writeTextSection } from '@/db/textSections';

export async function saveTextSection(
	key: unknown,
	input: unknown,
): Promise<SaveResult<TextSectionForm>> {
	if (!isTextSection(key)) return { ok: false, message: 'There’s no section like that.' };
	return saveForm(textSectionSchema(key), input, form => writeTextSection(getPool(), key, form));
}
