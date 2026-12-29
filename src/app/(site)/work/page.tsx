import type { Metadata } from 'next';
import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import Eyebrow from '@/components/ui/Eyebrow';
import { getSite } from '@/content/getSite';
import { alt, contentType, size } from '@/app/opengraph-image';

/** "A, B and C". */
const companyList = new Intl.ListFormat('en-GB');

export async function generateMetadata(): Promise<Metadata> {
	const { person, work } = await getSite();
	const companies = [...new Set(work.roles.map(role => role.company))];
	const title = `Work history · ${person.name}`;
	const description = `${person.name}'s work history: frontend and full-stack roles at ${companyList.format(companies)}.`;

	return {
		title,
		description,
		// A page's openGraph replaces the layout's whole object (share image included), so the shared
		// fields are repeated here.
		openGraph: {
			title,
			description,
			url: '/work',
			siteName: person.name,
			locale: 'en_CA',
			type: 'website',
			images: [{ url: '/opengraph-image', ...size, type: contentType, alt }],
		},
	};
}

export default async function WorkPage() {
	const { work, person } = await getSite();

	return (
		<>
			<section className="pt-10 pb-8 md:pt-18 md:pb-12">
				<Container>
					<Eyebrow className="mb-2">Work</Eyebrow>
					<h1 className="mb-4 text-[34px] leading-[1.1] font-bold tracking-[-0.02em] text-cream md:text-[54px]">
						{work.heading}
					</h1>
					<p className="max-w-[640px] text-base text-sand md:text-[19px]">{work.intro}</p>
				</Container>
			</section>

			<section aria-label="Roles" className="pb-12 md:pb-22">
				<Container>
					<ol className="flex flex-col gap-4 md:gap-6">
						{work.roles.map(role => (
							<li
								key={`${role.company}-${role.title}`}
								className="rounded-[18px] border-[1.5px] border-line bg-surface p-5 md:rounded-[20px] md:p-8"
							>
								<div className="mb-3 flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-6">
									<h2 className="text-xl font-bold text-cream md:text-2xl">
										{role.title}, {role.company}
									</h2>
									<p className="shrink-0 text-sm text-sand md:text-[15px]">
										{role.dates} · {role.location}
									</p>
								</div>
								<p className="mb-4 text-[15px] text-cream md:text-base">
									{role.summary}
								</p>
								<ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] text-sand marker:text-label md:text-base">
									{role.highlights.map(highlight => (
										<li key={highlight}>{highlight}</li>
									))}
								</ul>
							</li>
						))}
					</ol>

					<div className="mt-8 md:mt-12">
						<h2 className="mb-3 text-lg font-bold text-cream md:text-xl">
							Earlier and alongside
						</h2>
						<ul className="flex flex-col gap-1.5 text-[15px] text-sand md:text-base">
							{work.earlier.map(item => (
								<li key={item}>{item}</li>
							))}
						</ul>
					</div>

					<div className="mt-10 flex flex-col gap-2.5 sm:flex-row sm:gap-3">
						<Button href="/#contact">Say hello</Button>
						{person.resumePdf && (
							<Button href={person.resumePdf} variant="outline" external>
								Download resume (PDF) ↗
							</Button>
						)}
					</div>
				</Container>
			</section>
		</>
	);
}
