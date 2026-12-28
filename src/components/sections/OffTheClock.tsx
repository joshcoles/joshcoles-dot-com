import Container from '@/components/ui/Container';
import Eyebrow from '@/components/ui/Eyebrow';
import ImageFrame from '@/components/ui/ImageFrame';
import { Tag } from '@/components/ui/Pill';
import { getSite } from '@/content/getSite';

export default async function OffTheClock() {
	const { offTheClock } = await getSite();
	const [main, ...small] = offTheClock.images;

	return (
		<section
			id="offclock"
			aria-labelledby="offclock-heading"
			className="bg-surface py-12 md:py-22"
		>
			<Container className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-14">
				<div className="flex min-w-0 flex-1 flex-col gap-4 md:gap-5">
					<Eyebrow>{offTheClock.label}</Eyebrow>
					<h2
						id="offclock-heading"
						className="text-[28px] leading-[1.15] font-bold text-cream md:text-[40px]"
					>
						{offTheClock.heading}
					</h2>
					<p className="text-base text-sand md:text-[17px]">{offTheClock.body}</p>
					<ul className="flex flex-wrap gap-2">
						{offTheClock.interests.map(interest => (
							<li key={interest}>
								<Tag size="md">{interest}</Tag>
							</li>
						))}
					</ul>
					<p className="text-sm text-sand md:text-[15px]">
						<strong className="text-cream">Education:</strong>{' '}
						{offTheClock.education.join(' · ')}
					</p>
					<p className="text-sm text-sand md:text-[15px]">
						<strong className="text-cream">Languages:</strong>{' '}
						{offTheClock.languages.join(' · ')}
					</p>
				</div>

				<div className="grid min-w-0 flex-1 grid-cols-2 gap-3 md:gap-4">
					<ImageFrame
						image={main}
						sizes="(min-width: 1024px) 50vw, 100vw"
						className="col-span-2 h-56 rounded-[18px] md:h-75 md:rounded-[20px]"
					/>
					{small.map(image => (
						<ImageFrame
							key={image.alt}
							image={image}
							sizes="(min-width: 1024px) 25vw, 50vw"
							className="h-36 rounded-[14px] md:h-50 md:rounded-2xl"
						/>
					))}
				</div>
			</Container>
		</section>
	);
}
