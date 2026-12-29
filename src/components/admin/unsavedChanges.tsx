'use client';

import Link from 'next/link';
import { type ComponentProps, useEffect } from 'react';
import { signOut } from '@/auth/actions';

/** Shared by the form and the links around it, which aren't in the same part of the page. */
let unsaved = false;

function canLeave(): boolean {
	return !unsaved || window.confirm('You have changes that aren’t saved. Leave without them?');
}

/** Warns before leaving the page while `dirty` is true. */
export function useUnsavedWarning(dirty: boolean): void {
	useEffect(() => {
		unsaved = dirty;
		if (!dirty) return;
		// Covers closing the tab, reloading and typing a new address.
		const warn = (event: BeforeUnloadEvent) => event.preventDefault();
		window.addEventListener('beforeunload', warn);
		return () => {
			unsaved = false;
			window.removeEventListener('beforeunload', warn);
		};
	}, [dirty]);
}

/** A Link that asks first when there are unsaved changes. */
export function GuardedLink(props: ComponentProps<typeof Link>) {
	return (
		<Link
			{...props}
			onNavigate={event => {
				if (!canLeave()) event.preventDefault();
			}}
		/>
	);
}

export function SignOutButton() {
	return (
		<form
			action={signOut}
			onSubmit={event => {
				if (!canLeave()) event.preventDefault();
			}}
		>
			<button
				type="submit"
				className="rounded-full border-[1.5px] border-cream px-4 py-2 text-sm font-bold text-cream hover:opacity-80"
			>
				Sign out
			</button>
		</form>
	);
}
