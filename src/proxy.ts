import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/auth/cookie';

/**
 * Sends visitors without a session cookie to the sign-in page before anything renders. This is a
 * convenience, not the lock: it doesn't check that the cookie is real. requireAdmin() does.
 */
export function proxy(request: NextRequest) {
	// Server Actions check the session themselves, and can explain what's wrong without losing a form.
	if (request.method === 'POST') return NextResponse.next();

	const isSignInPage = request.nextUrl.pathname === '/admin/sign-in';
	if (isSignInPage || request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

	return NextResponse.redirect(new URL('/admin/sign-in', request.nextUrl));
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
