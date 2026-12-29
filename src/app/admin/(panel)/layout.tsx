import { Suspense } from 'react';
import { getAdmin } from '@/auth/session';
import { GuardedLink, SignOutButton } from '@/components/admin/unsavedChanges';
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
					<GuardedLink href="/admin" className="text-lg font-bold text-cream">
						Admin
					</GuardedLink>
					<div className="flex items-center gap-4">
						<Suspense>
							<SignedInAs />
						</Suspense>
						<GuardedLink
							href="/"
							className="text-[15px] font-medium text-cream underline underline-offset-4"
						>
							View site
						</GuardedLink>
						<SignOutButton />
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
