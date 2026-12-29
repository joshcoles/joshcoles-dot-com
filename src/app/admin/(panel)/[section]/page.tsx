import { notFound } from 'next/navigation';
import { isTextSection } from '@/admin/textSections';
import { requireAdmin } from '@/auth/session';
import { getPool } from '@/db/pool';
import { readSite } from '@/db/queries';
import { readTextSection } from '@/db/textSections';
import { adminSections } from '../../sections';
import ContentView from './ContentView';
import TextSectionEditor from './TextSectionEditor';

/**
 * A section's form, or its content if it doesn't have one yet. Read straight from the database rather
 * than the public site's cache.
 */
export default async function SectionPage({ params }: PageProps<'/admin/[section]'>) {
	await requireAdmin();

	const { section: slug } = await params;
	const section = adminSections.find(candidate => candidate.slug === slug);
	if (!section) notFound();

	return (
		<>
			<h1 className="mb-6 text-3xl font-bold text-cream">{section.title}</h1>
			{isTextSection(section.key) ? (
				<TextSectionEditor
					key={section.key}
					section={section.key}
					initial={await readTextSection(getPool(), section.key)}
				/>
			) : (
				<>
					<p className="mb-6 text-sand">This section doesn&rsquo;t have a form yet.</p>
					<ContentView value={(await readSite(getPool()))[section.key]} />
				</>
			)}
		</>
	);
}
