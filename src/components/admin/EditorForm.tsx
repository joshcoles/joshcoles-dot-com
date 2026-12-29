'use client';

import { type ReactNode, useEffect, useRef, useSyncExternalStore } from 'react';
import { SmallButton } from './fields';
import type { SectionFormState } from './useSectionForm';

const subscribe = () => () => {};

/**
 * False in the page the server sends, and true once React is running in the browser. Anything typed
 * at the moment it takes over can get mixed up with the saved text.
 */
const useReady = () =>
	useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	);

/** The form around a section's fields, with the save bar that stays at the bottom of the screen. */
export default function EditorForm<Draft>({
	form,
	path,
	hash,
	children,
}: {
	form: SectionFormState<Draft>;
	/** Where the section shows up on the site. */
	path: string;
	hash?: string;
	children: ReactNode;
}) {
	const { status, pending, dirty } = form;
	const ready = useReady();
	const element = useRef<HTMLFormElement>(null);

	// Goes to the first field with a problem, once React has marked them.
	useEffect(() => {
		if (status?.kind !== 'error') return;
		element.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
	}, [status]);

	return (
		<form
			ref={element}
			noValidate
			onSubmit={event => {
				event.preventDefault();
				form.submit();
			}}
			className="max-w-2xl"
		>
			{/* Fields are off until the page is ready, and while saving, so no typing gets lost. */}
			<fieldset disabled={pending || !ready} className="flex min-w-0 flex-col gap-6">
				{children}
			</fieldset>

			<div className="sticky bottom-0 mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t-[1.5px] border-line bg-canvas py-4">
				<button
					type="submit"
					disabled={pending || !dirty}
					className="rounded-full bg-accent px-7 py-3 font-bold text-canvas hover:opacity-80 disabled:opacity-50"
				>
					{pending ? 'Saving…' : 'Save'}
				</button>
				{dirty && !pending && <SmallButton onClick={form.undo}>Undo changes</SmallButton>}
				<p role="status" className="text-[15px] text-cream empty:hidden">
					{status?.kind === 'error' && status.message}
					{status?.kind === 'saved' && (
						<>
							Saved.{' '}
							{/* The query gets past the CDN's copy, which can be a minute old. */}
							<a
								href={`${path}?saved=${status.at}${hash ? `#${hash}` : ''}`}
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
