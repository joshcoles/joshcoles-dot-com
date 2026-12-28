import Container from '@/components/ui/Container';
import Eyebrow from '@/components/ui/Eyebrow';
import TextLink from '@/components/ui/TextLink';
import { getSite } from '@/content/getSite';

export default async function WorkStrip() {
	const { workStrip } = await getSite();

	return (
		<section id="work" aria-label="Employers" className="pb-10 md:pb-22">
			<Container>
				<div className="flex flex-col gap-2 rounded-[14px] border-[1.5px] border-line bg-surface p-5 md:flex-row md:flex-wrap md:items-center md:gap-x-8 md:gap-y-3.5 md:rounded-2xl md:px-7 md:py-5.5">
					<Eyebrow>{workStrip.label}</Eyebrow>
					<ul className="contents">
						{workStrip.employers.map(employer => (
							<li key={employer.name} className="text-[15px] text-sand md:text-base">
								<strong className="text-cream">{employer.name}</strong> ·{' '}
								{employer.years}
							</li>
						))}
					</ul>
					<TextLink
						link={workStrip.link}
						className="text-[15px] md:ml-auto md:self-auto md:text-base"
					/>
				</div>
			</Container>
		</section>
	);
}
