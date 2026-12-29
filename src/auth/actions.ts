'use server';

import { redirect } from 'next/navigation';
import { endSession, startSession } from './session';

/** Finishes signing in. Returns a message if it didn't work; otherwise goes to the admin. */
export async function signIn(idToken: unknown): Promise<{ error: string }> {
	// Anyone can call a Server Action with anything, whatever TypeScript says.
	if (typeof idToken !== 'string') return { error: 'Something went wrong. Try again.' };

	let allowed: boolean;
	try {
		allowed = await startSession(idToken);
	} catch (error) {
		console.error('Admin sign-in failed:', error);
		return { error: 'Something went wrong. Try again.' };
	}
	if (!allowed) return { error: "That Google account can't use the admin." };

	// Outside the try, because redirect works by throwing.
	redirect('/admin');
}

export async function signOut(): Promise<void> {
	await endSession();
	redirect('/admin/sign-in');
}
