import Image from 'next/image';
import type { ImageSlot, Tone } from '@/content/types';

const placeholderTones: Record<Tone, string> = {
	ember: 'bg-ember border-accent text-cream',
	line: 'bg-line border-cream text-cream',
	accent: 'bg-accent border-canvas text-canvas font-bold',
	canvas: 'bg-canvas border-accent text-cream',
};

/**
 * Shows the photo when `image.src` is set, otherwise a dashed placeholder describing the shot
 * the design calls for. The parent controls size and rounding through `className`.
 */
export default function ImageFrame({
	image,
	className = '',
	sizes = '100vw',
	priority = false,
}: {
	image: ImageSlot;
	className?: string;
	sizes?: string;
	priority?: boolean;
}) {
	if (image.src) {
		return (
			<div className={`relative overflow-hidden ${className}`}>
				<Image
					src={image.src}
					alt={image.alt}
					fill
					sizes={sizes}
					priority={priority}
					className="object-cover"
					style={image.position ? { objectPosition: image.position } : undefined}
				/>
			</div>
		);
	}

	return (
		<div
			role="img"
			aria-label={`Photo coming soon: ${image.alt}`}
			className={`flex items-center justify-center border-[1.5px] border-dashed p-4 text-center text-sm font-medium md:text-[15px] ${placeholderTones[image.tone]} ${className}`}
		>
			<span aria-hidden="true">IMG · {image.brief}</span>
		</div>
	);
}
