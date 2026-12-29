'use client';

import { useState, useTransition } from 'react';
import type { z } from 'zod';
import { type FieldErrors, type SaveResult, toFieldErrors } from '@/admin/forms';
import { useUnsavedWarning } from './unsavedChanges';

type Status = { kind: 'saved'; at: number } | { kind: 'error'; message: string };

export interface SectionFormState<Draft> {
	draft: Draft;
	/** Changes part of the draft. */
	edit: (changes: Partial<Draft>) => void;
	errors: FieldErrors;
	clearErrors: () => void;
	status?: Status;
	pending: boolean;
	dirty: boolean;
	undo: () => void;
	submit: () => void;
}

/**
 * The state behind an admin form. A draft is what's on screen, which can hold more than gets saved,
 * such as React keys.
 */
export function useSectionForm<Form, Draft extends object>({
	initial,
	schema,
	save,
	toDraft,
	contentOf,
}: {
	initial: Form;
	schema: z.ZodType<Form>;
	save: (form: Form) => Promise<SaveResult<Form>>;
	toDraft: (form: Form) => Draft;
	/** The parts of a draft that count as a change. */
	contentOf: (draft: Draft) => unknown;
}): SectionFormState<Draft> {
	const [saved, setSaved] = useState(() => toDraft(initial));
	const [draft, setDraft] = useState(saved);
	const [errors, setErrors] = useState<FieldErrors>({});
	const [status, setStatus] = useState<Status>();
	const [pending, startTransition] = useTransition();

	const dirty = JSON.stringify(contentOf(draft)) !== JSON.stringify(contentOf(saved));
	useUnsavedWarning(dirty);

	const fail = (message: string, fieldErrors: FieldErrors = {}) => {
		setErrors(fieldErrors);
		setStatus({ kind: 'error', message });
	};

	const submit = () => {
		const checked = schema.safeParse(draft);
		if (!checked.success) {
			fail('Some fields need fixing.', toFieldErrors(checked.error));
			return;
		}
		startTransition(async () => {
			try {
				const result = await save(checked.data);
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

	return {
		draft,
		edit: changes => {
			setDraft({ ...draft, ...changes });
			setStatus(undefined);
		},
		errors,
		clearErrors: () => setErrors({}),
		status,
		pending,
		dirty,
		undo: () => {
			setDraft(saved);
			setErrors({});
			setStatus(undefined);
		},
		submit,
	};
}
