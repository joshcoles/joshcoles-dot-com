/** The Google accounts that can use the admin. Lowercase. */
export const ADMIN_EMAILS = ['josh@joshcoles.com'];

/** The parts of a verified Firebase token that decide who gets in. */
interface Claims {
	email?: string;
	email_verified?: boolean;
	firebase: { sign_in_provider: string };
}

/**
 * Whether a token belongs to an admin. An email address alone isn't enough: with other sign-in
 * methods, someone could register an address they don't own. Google has checked who owns it.
 */
export function isAdmin(claims: Claims): boolean {
	return (
		claims.firebase.sign_in_provider === 'google.com' &&
		claims.email_verified === true &&
		claims.email !== undefined &&
		ADMIN_EMAILS.includes(claims.email.toLowerCase())
	);
}
