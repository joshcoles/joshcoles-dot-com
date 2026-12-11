import { cacheLife } from 'next/cache';
import Container from '@/components/ui/Container';
import { site } from '@/content/site';

/**
 * Reading the current time stops a page from being prerendered, so the year is cached. A day-long
 * cache means the footer catches up within a day of New Year.
 */
async function currentYear() {
	'use cache';
	cacheLife('days');
	return new Date().getFullYear();
}

export default async function Footer() {
	const year = await currentYear();

	return (
		<Container className="pb-12">
			<footer className="flex flex-wrap justify-between gap-3 border-t-[1.5px] border-line pt-6 text-sm text-sand">
				<span>
					© {year} {site.person.name} · {site.person.location}
				</span>
				{site.footer.note && <span>{site.footer.note}</span>}
			</footer>
		</Container>
	);
}
