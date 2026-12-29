import { notFound } from 'next/navigation';
import { requireAdmin } from '@/auth/session';
import { getPool } from '@/db/pool';
import { readSite } from '@/db/queries';
import { adminSections } from '../../sections';
import ContentView from './ContentView';

/** A section's content, read straight from the database rather than the public site's cache. */
export default async function SectionPage({ params }: PageProps<'/admin/[section]'>) {
	await requireAdmin();

	const { section: slug } = await params;
	const section = adminSections.find(candidate => candidate.slug === slug);
	if (!section) notFound();

	const site = await readSite(getPool());

	return (
		<>
			<h1 className="mb-6 text-3xl font-bold text-cream">{section.title}</h1>
			<ContentView value={site[section.key]} />
		</>
	);
}
