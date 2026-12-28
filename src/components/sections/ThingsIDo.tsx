import Container from '@/components/ui/Container';
import Eyebrow from '@/components/ui/Eyebrow';
import ImageFrame from '@/components/ui/ImageFrame';
import { Badge, Tag } from '@/components/ui/Pill';
import TextLink from '@/components/ui/TextLink';
import { getSite } from '@/content/getSite';

export default async function ThingsIDo() {
	const { thingsIDo } = await getSite();

	return (
		<section id="things" aria-labelledby="things-heading" className="py-12 md:py-22">
			<Container>
				<Eyebrow className="mb-1.5 md:mb-2">{thingsIDo.label}</Eyebrow>
				<h2
					id="things-heading"
					className="mb-3 text-[28px] leading-[1.15] font-bold text-cream md:text-[40px]"
				>
					{thingsIDo.heading}
				</h2>
				<p className="mb-6 max-w-[640px] text-base text-sand md:mb-10 md:text-[17px]">
					{thingsIDo.intro}
				</p>

				<ul className="grid gap-4 md:grid-cols-2 md:gap-6">
					{thingsIDo.activities.map(activity => (
						<li
							key={activity.id}
							id={activity.id}
							className="flex scroll-mt-6 flex-col overflow-hidden rounded-[18px] border-[1.5px] border-line bg-surface md:rounded-[20px]"
						>
							<ImageFrame
								image={activity.image}
								sizes="(min-width: 768px) 50vw, 100vw"
								className="h-44 border-x-0 border-t-0 md:h-55"
							/>
							<div className="flex flex-1 flex-col gap-3 p-5 md:gap-3.5 md:p-7">
								<h3 className="text-2xl font-bold text-cream md:text-[30px]">
									{activity.title}
								</h3>
								<p className="text-[15px] text-sand md:text-base">
									{activity.body}
								</p>
								{activity.tags && (
									<ul className="flex flex-wrap gap-2">
										{activity.tags.map(tag => (
											<li key={tag.label}>
												{tag.highlight ? (
													<Badge>{tag.label}</Badge>
												) : (
													<Tag>{tag.label}</Tag>
												)}
											</li>
										))}
									</ul>
								)}
								{activity.link && (
									<TextLink
										link={activity.link}
										className="mt-auto text-[15px] md:text-base"
									/>
								)}
							</div>
						</li>
					))}
				</ul>
			</Container>
		</section>
	);
}
