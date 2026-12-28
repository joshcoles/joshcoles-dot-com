import Container from '@/components/ui/Container';
import Eyebrow from '@/components/ui/Eyebrow';
import { Badge } from '@/components/ui/Pill';
import TextLink from '@/components/ui/TextLink';
import { getSite } from '@/content/getSite';

export default async function RightNow() {
	const { rightNow } = await getSite();

	return (
		<section id="now" aria-labelledby="now-heading" className="bg-surface py-12 md:py-22">
			<Container>
				<div className="mb-5 flex flex-col gap-1 md:mb-10 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-x-6 md:gap-y-3">
					<div>
						<Eyebrow className="mb-1.5 md:mb-2">{rightNow.label}</Eyebrow>
						<h2
							id="now-heading"
							className="text-[28px] leading-[1.15] font-bold text-cream md:text-[40px]"
						>
							{rightNow.heading}
						</h2>
					</div>
					<p className="text-[13px] text-sand md:text-sm">{rightNow.updated}</p>
				</div>

				<ul className="grid gap-3.5 md:grid-cols-3 md:gap-6">
					{rightNow.cards.map(card => (
						<li
							key={card.title}
							className="flex flex-col gap-2 rounded-[14px] border-[1.5px] border-line bg-canvas p-5 md:gap-3.5 md:rounded-2xl md:p-7"
						>
							<Badge tone={card.tone}>{card.tag}</Badge>
							<h3 className="text-xl font-bold text-cream md:text-2xl">
								{card.title}
							</h3>
							<p className="text-[15px] text-sand md:text-base">{card.body}</p>
							{card.link && (
								<TextLink
									link={card.link}
									className="mt-auto text-[15px] md:text-base"
								/>
							)}
						</li>
					))}
				</ul>
			</Container>
		</section>
	);
}
