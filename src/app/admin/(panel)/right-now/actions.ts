'use server';

import type { SaveResult } from '@/admin/forms';
import { type RightNowForm, rightNowSchema } from '@/admin/rightNow';
import { saveForm } from '@/admin/saveForm';
import { getPool } from '@/db/pool';
import { writeRightNow } from '@/db/rightNow';

export async function saveRightNow(input: unknown): Promise<SaveResult<RightNowForm>> {
	return saveForm(rightNowSchema, input, form => writeRightNow(getPool(), form));
}
