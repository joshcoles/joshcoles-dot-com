import Link from 'next/link';
import { Suspense } from 'react';
import { signOut } from '@/auth/actions';
import { getAdmin } from '@/auth/session';
import SectionNav from './SectionNav';

async function SignedInAs() {
	const admin = await getAdmin();
	return admin && <span className="hidden text-sm text-sand sm:inline">{admin.email}</span>;
}

/**
 * The frame around every admin page. It holds nothing private and doesn't check who's asking: each
 * page does that itself with requireAdmin().
 */
export default function PanelLayout({ children }: LayoutProps<'/admin'>) {
	return (
		<>
			<header className="border-b-[1.5px] border-line bg-surface">
				<div className="flex items-center justify-between gap-4 px-5 py-3.5 md:px-8">
					<Link href="/admin" className="text-lg font-bold text-cream">
						Admin
					</Link>
					<div className="flex items-center gap-4">
						<Suspense>
							<SignedInAs />
						</Suspense>
						<Link
							href="/"
							className="text-[15px] font-medium text-cream underline underline-offset-4"
						>
							View site
						</Link>
						<form action={signOut}>
							<button
								type="submit"
								className="rounded-full border-[1.5px] border-cream px-4 py-2 text-sm font-bold text-cream hover:opacity-80"
							>
								Sign out
							</button>
						</form>
					</div>
				</div>
			</header>
			<div className="flex flex-1 flex-col lg:flex-row">
				<Suspense>
					<SectionNav />
				</Suspense>
				<main className="min-w-0 flex-1 px-5 py-8 md:px-8 lg:py-10">{children}</main>
			</div>
		</>
	);
}
