import { getApps, initializeApp } from 'firebase/app';
import {
	type Auth,
	browserPopupRedirectResolver,
	connectAuthEmulator,
	GoogleAuthProvider,
	initializeAuth,
	inMemoryPersistence,
	signInWithPopup,
	signOut,
} from 'firebase/auth';
import { AUTH_EMULATOR, firebaseConfig, usesEmulator } from './config';

let auth: Auth | undefined;

function getBrowserAuth(): Auth {
	if (auth) return auth;
	auth = initializeAuth(getApps()[0] ?? initializeApp(firebaseConfig), {
		// Nothing is kept in the browser: the server's cookie is the session.
		persistence: inMemoryPersistence,
		popupRedirectResolver: browserPopupRedirectResolver,
	});
	if (usesEmulator) connectAuthEmulator(auth, `http://${AUTH_EMULATOR}`);
	return auth;
}

/**
 * Loads Google's script ahead of time. Safari only allows a new window right after a tap, so waiting
 * for the script at that point would get the window blocked.
 */
export function prepareGoogleSignIn(): void {
	getBrowserAuth();
}

/** Opens Google's sign-in window and returns a short-lived token proving who signed in. */
export async function getGoogleIdToken(): Promise<string> {
	const browserAuth = getBrowserAuth();
	const provider = new GoogleAuthProvider();
	// Always ask which account, rather than silently reusing the wrong one.
	provider.setCustomParameters({ prompt: 'select_account' });

	const { user } = await signInWithPopup(browserAuth, provider);
	const idToken = await user.getIdToken();
	await signOut(browserAuth);
	return idToken;
}
