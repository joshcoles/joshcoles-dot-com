import type { BrowserContext } from '@playwright/test';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { AUTH_EMULATOR, firebaseConfig } from '../../src/auth/config';
import { SESSION_COOKIE } from '../../src/auth/cookie';

/**
 * Signs in as anyone, the way the server would after Google's window closes. The window itself isn't
 * tested, because it needs Google's own script.
 */
export async function signInAs(context: BrowserContext, email: string) {
	process.env.FIREBASE_AUTH_EMULATOR_HOST = AUTH_EMULATOR;

	// The emulator takes any made-up Google account.
	const account = { sub: email, email, email_verified: true };
	const response = await fetch(
		`http://${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=test`,
		{
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				postBody: `providerId=google.com&id_token=${encodeURIComponent(JSON.stringify(account))}`,
				requestUri: 'http://localhost',
				returnSecureToken: true,
			}),
		},
	);
	if (!response.ok) throw new Error(`The Auth emulator refused: ${await response.text()}`);
	const { idToken } = (await response.json()) as { idToken: string };

	const app = getApps()[0] ?? initializeApp({ projectId: firebaseConfig.projectId });
	const session = await getAuth(app).createSessionCookie(idToken, { expiresIn: 60 * 60 * 1000 });
	await context.addCookies([
		{
			name: SESSION_COOKIE,
			value: session,
			domain: 'localhost',
			path: '/admin',
			httpOnly: true,
			sameSite: 'Lax',
		},
	]);
}
