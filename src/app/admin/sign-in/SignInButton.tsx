'use client';

import { FirebaseError } from 'firebase/app';
import { useEffect, useState, useTransition } from 'react';
import { signIn } from '@/auth/actions';
import { getGoogleIdToken, prepareGoogleSignIn } from '@/auth/googleSignIn';

/** Closing the window, or clicking twice, isn't a problem worth a message. */
const QUIET_ERRORS = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

export default function SignInButton() {
	const [error, setError] = useState<string>();
	const [pending, startTransition] = useTransition();

	useEffect(prepareGoogleSignIn, []);

	const handleClick = () => {
		setError(undefined);
		startTransition(async () => {
			let idToken: string;
			try {
				idToken = await getGoogleIdToken();
			} catch (cause) {
				const code = cause instanceof FirebaseError ? cause.code : 'unknown';
				if (QUIET_ERRORS.includes(code)) return;
				setError(
					code === 'auth/popup-blocked'
						? 'Your browser blocked the sign-in window. Allow pop-ups and try again.'
						: `Google sign-in didn't work (${code}). Try again.`,
				);
				return;
			}
			// Goes to the admin if it works, so a result always means it didn't.
			const result = await signIn(idToken);
			setError(result.error);
		});
	};

	return (
		<>
			<button
				type="button"
				onClick={handleClick}
				disabled={pending}
				className="rounded-full bg-accent px-6 py-3.5 font-bold text-canvas transition-opacity hover:opacity-80 disabled:opacity-60"
			>
				{pending ? 'Signing in…' : 'Sign in with Google'}
			</button>
			<p role="alert" className="text-[15px] text-cream empty:hidden">
				{error}
			</p>
		</>
	);
}
