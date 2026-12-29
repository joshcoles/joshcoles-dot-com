import { notFound } from 'next/navigation';
import { getSection, sectionKeys } from '@/admin/sections';
import { requireAdmin } from '@/auth/session';
import { getPool } from '@/db/pool';
import { readSection } from '@/db/sections';
import SectionEditor from './SectionEditor';

/** A section's form, read straight from the database rather than the public site's cache. */
export default async function SectionPage({ params }: PageProps<'/admin/[section]'>) {
	await requireAdmin();

	const { section: slug } = await params;
	const key = sectionKeys.find(candidate => getSection(candidate).slug === slug);
	if (!key) notFound();

	return (
		<>
			<h1 className="mb-6 text-3xl font-bold text-cream">{getSection(key).title}</h1>
			<SectionEditor key={key} section={key} initial={await readSection(getPool(), key)} />
		</>
	);
}
