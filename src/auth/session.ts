import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { isAdmin } from './admins';
import { SESSION_COOKIE } from './cookie';
import { getServerAuth } from './firebaseAdmin';

export interface Admin {
	email: string;
}

const SESSION_DAYS = 5;
/** How recently someone must have signed in with Google to start a session. */
const MAX_SIGN_IN_AGE_SECONDS = 5 * 60;

/**
 * The signed-in admin, or null. Every check happens again on every request, including whether the
 * session was revoked and whether the account is still an admin. `cache` shares the answer between
 * components within one request.
 */
export const getAdmin = cache(async (): Promise<Admin | null> => {
	// Checking a session depends on the current time, so it must never be prerendered.
	await connection();
	const session = (await cookies()).get(SESSION_COOKIE)?.value;
	if (!session) return null;

	try {
		const claims = await getServerAuth().verifySessionCookie(session, true);
		return isAdmin(claims) && claims.email ? { email: claims.email } : null;
	} catch (error) {
		// Expired, revoked, forged, or Firebase can't be reached. Whatever the reason, nobody gets in.
		console.warn('Admin session rejected:', errorCode(error));
		return null;
	}
});

/**
 * Call this first in every admin page and Server Action. proxy.ts and the layout are not enough:
 * the proxy only looks for a cookie, layouts don't run again on every navigation, and a Server
 * Action can be called without loading any page.
 */
export async function requireAdmin(): Promise<Admin> {
	const admin = await getAdmin();
	if (!admin) redirect('/admin/sign-in');
	return admin;
}

/** Swaps a fresh Google sign-in for a session cookie. Returns false if the account isn't allowed. */
export async function startSession(idToken: string): Promise<boolean> {
	const auth = getServerAuth();
	const claims = await auth.verifyIdToken(idToken, true);
	if (!isAdmin(claims)) return false;
	// A stolen token that's been lying around can't be turned into a five-day session.
	if (Date.now() / 1000 - claims.auth_time > MAX_SIGN_IN_AGE_SECONDS) return false;

	const maxAge = SESSION_DAYS * 24 * 60 * 60;
	const session = await auth.createSessionCookie(idToken, { expiresIn: maxAge * 1000 });
	(await cookies()).set(SESSION_COOKIE, session, {
		maxAge,
		// Only sent to the admin, never readable by JavaScript, and not sent with requests that
		// other sites start in the background.
		path: '/admin',
		httpOnly: true,
		sameSite: 'lax',
		secure: process.env.NODE_ENV === 'production',
	});
	return true;
}

export async function endSession(): Promise<void> {
	(await cookies()).delete({ name: SESSION_COOKIE, path: '/admin' });
}

function errorCode(error: unknown): string {
	return error instanceof Error && 'code' in error ? String(error.code) : 'unknown error';
}
