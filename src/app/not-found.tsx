import type { Metadata } from 'next';
import SiteShell from '@/components/layout/SiteShell';
import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import Eyebrow from '@/components/ui/Eyebrow';
import { getSite } from '@/content/getSite';

export async function generateMetadata(): Promise<Metadata> {
	const { person } = await getSite();
	return { title: `Page not found · ${person.name}` };
}

/** Shown for any unknown path. */
export default async function NotFound() {
	const { notFound } = await getSite();
	const [primary, ...rest] = notFound.links;

	return (
		<SiteShell>
			<section className="py-16 md:py-28">
				<Container>
					<Eyebrow className="mb-2">{notFound.label}</Eyebrow>
					<h1 className="mb-4 text-[40px] leading-[1.05] font-bold tracking-[-0.02em] text-cream md:text-[64px]">
						{notFound.heading}
					</h1>
					<p className="mb-8 max-w-[560px] text-base text-sand md:text-[19px]">
						{notFound.body}
					</p>
					<div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
						<Button href={primary.href}>{primary.label}</Button>
						{rest.map(link => (
							<Button key={link.href} href={link.href} variant="outline">
								{link.label}
							</Button>
						))}
					</div>
				</Container>
			</section>
		</SiteShell>
	);
}
