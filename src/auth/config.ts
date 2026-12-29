/**
 * The Firebase web app's settings. Public by design: they identify the project and grant nothing.
 * Access is decided on the server (session.ts).
 */
export const firebaseConfig = {
	apiKey: 'AIzaSyB-4P06QufSahjA9DeL8i7dkgHkOMPZ_pw',
	authDomain: 'portfolio-site-5672a.firebaseapp.com',
	projectId: 'portfolio-site-5672a',
	appId: '1:243100634534:web:4cd00e40fedbc15e79d367',
};

/** Where `npm run auth` runs the Auth emulator. The port is also in firebase.json. */
export const AUTH_EMULATOR = '127.0.0.1:9099';

/**
 * `npm run dev` signs in against the emulator, so local work needs no credentials. A production
 * build never does: the emulator accepts unsigned tokens, which anyone could write.
 */
export const usesEmulator = process.env.NODE_ENV === 'development';
