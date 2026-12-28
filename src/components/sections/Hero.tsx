import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import ImageFrame from '@/components/ui/ImageFrame';
import { getSite } from '@/content/getSite';

export default async function Hero() {
	const { hero, person } = await getSite();

	return (
		<section id="top" className="pt-8 pb-9 md:pt-18 md:pb-14">
			<Container className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-14">
				<div className="flex min-w-0 flex-1 flex-col gap-4.5 md:gap-5.5">
					<p className="flex items-center gap-2.5 self-start rounded-full bg-accent px-3 py-1.5 text-[13px] font-bold text-canvas md:px-3.5 md:text-sm">
						<span aria-hidden="true" className="size-2.5 rounded-full bg-canvas" />
						<span className="md:hidden">{hero.availabilityShort}</span>
						<span className="hidden md:inline">{hero.availability}</span>
					</p>
					<h1 className="text-[34px] leading-[1.1] font-bold tracking-[-0.02em] text-balance text-cream md:text-[54px] md:leading-[1.08]">
						{hero.headline}
					</h1>
					<p className="max-w-[560px] text-base text-sand md:text-[19px]">{hero.intro}</p>
					<div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:flex-wrap sm:gap-3">
						<Button href={hero.primaryCta.href}>{hero.primaryCta.label}</Button>
						<Button href={hero.secondaryCta.href} variant="outline">
							{hero.secondaryCta.label} →
						</Button>
					</div>
				</div>

				<figure className="w-full lg:max-w-[440px] lg:flex-[0_1_440px]">
					<ImageFrame
						image={hero.image}
						priority
						sizes="(min-width: 1024px) 440px, 100vw"
						className="aspect-[5/4] rounded-[22px] md:aspect-[5/6] md:rounded-[28px] lg:aspect-auto lg:h-[520px]"
					/>
					<figcaption className="mt-2.5 hidden text-sm text-sand md:block">
						{person.location} · {person.timezone}
					</figcaption>
				</figure>
			</Container>
		</section>
	);
}
