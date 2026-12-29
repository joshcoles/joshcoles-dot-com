import { requireAdmin } from '@/auth/session';

export default async function AdminHome() {
	await requireAdmin();

	return (
		<>
			<h1 className="mb-3 text-3xl font-bold text-cream">Site content</h1>
			<p className="max-w-prose text-sand">
				Pick a section to edit it. Changes show up on the site within a minute or two.
			</p>
		</>
	);
}
