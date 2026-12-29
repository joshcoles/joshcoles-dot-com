import 'server-only';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { AUTH_EMULATOR, firebaseConfig, usesEmulator } from './config';

/** Firebase Auth with server powers. On App Hosting it uses the backend's own service account. */
export function getServerAuth(): Auth {
	if (usesEmulator) {
		process.env.FIREBASE_AUTH_EMULATOR_HOST = AUTH_EMULATOR;
	} else if (process.env.FIREBASE_AUTH_EMULATOR_HOST) {
		// The SDK would trust unsigned tokens, so anyone could sign in as an admin.
		throw new Error('FIREBASE_AUTH_EMULATOR_HOST must never be set in production.');
	}

	const app = getApps()[0] ?? initializeApp({ projectId: firebaseConfig.projectId });
	return getAuth(app);
}
