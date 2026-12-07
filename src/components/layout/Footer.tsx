import Container from '@/components/ui/Container';
import { site } from '@/content/site';

export default function Footer() {
	return (
		<Container className="pb-12">
			<footer className="flex flex-wrap justify-between gap-3 border-t-[1.5px] border-line pt-6 text-sm text-sand">
				<span>
					© {new Date().getFullYear()} {site.person.name} · {site.person.location}
				</span>
				{site.footer.note && <span>{site.footer.note}</span>}
			</footer>
		</Container>
	);
}
