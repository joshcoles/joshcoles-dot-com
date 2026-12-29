import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getAdmin } from '@/auth/session';
import SignInButton from './SignInButton';

/** Someone already signed in goes straight to the admin. */
async function SkipIfSignedIn() {
	if (await getAdmin()) redirect('/admin');
	return null;
}

export default function SignInPage() {
	return (
		<main className="flex flex-1 items-center justify-center px-5 py-16">
			<div className="flex w-full max-w-sm flex-col gap-5 rounded-[20px] border-[1.5px] border-line bg-surface p-8">
				<h1 className="text-3xl font-bold text-cream">Admin</h1>
				<SignInButton />
			</div>
			<Suspense>
				<SkipIfSignedIn />
			</Suspense>
		</main>
	);
}
