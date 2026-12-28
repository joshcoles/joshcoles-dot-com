import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import TextLink from '@/components/ui/TextLink';
import { getSite } from '@/content/getSite';

export default async function Contact() {
	const { contact, person } = await getSite();

	return (
		<section
			id="contact"
			aria-labelledby="contact-heading"
			className="pt-12 pb-10 md:pt-22 md:pb-14"
		>
			<Container>
				<div className="flex flex-col gap-5 rounded-[22px] bg-ember px-6 py-10 md:rounded-[28px] md:px-12 md:py-14">
					<h2
						id="contact-heading"
						className="text-[32px] leading-[1.1] font-bold text-cream md:text-[44px]"
					>
						{contact.heading}
					</h2>
					<p className="max-w-[600px] text-base text-linen md:text-lg">{contact.body}</p>
					<div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
						<Button href={`mailto:${person.email}`}>{person.email}</Button>
						<Button href={person.linkedin} variant="outline" external>
							LinkedIn ↗
						</Button>
					</div>
					{person.resumePdf && (
						<TextLink
							link={{
								label: 'Download resume (PDF)',
								href: person.resumePdf,
								external: true,
							}}
						/>
					)}
				</div>
			</Container>
		</section>
	);
}
