import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cacheLife } from 'next/cache';
import { ImageResponse } from 'next/og';

/**
 * The card shown when a link to the site is shared (LinkedIn, Slack, iMessage...). Rendered once
 * at build time and used by every page. Its words are written here rather than read from the
 * database, because `alt` has to be a constant and should match what the card says.
 */
const name = 'Josh Coles';
const tagline = 'Software developer and disc golf course co-owner in Charlottetown, PEI.';
export const alt = `${name}: ${tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const fontDir = join(process.cwd(), 'node_modules/@fontsource/dm-sans/files');

/**
 * Cached so the card is prerendered at build time. Uncached file reads would make it render on
 * every request, on a server that doesn't ship the fonts (a dev dependency) or assets/.
 */
async function loadAssets() {
	'use cache';
	cacheLife('max');

	const [regular, bold, photo] = await Promise.all([
		readFile(join(fontDir, 'dm-sans-latin-400-normal.woff')),
		readFile(join(fontDir, 'dm-sans-latin-700-normal.woff')),
		readFile(join(process.cwd(), 'assets/og-photo.jpg')),
	]);
	return {
		regular: new Uint8Array(regular).buffer,
		bold: new Uint8Array(bold).buffer,
		photoSrc: `data:image/jpeg;base64,${photo.toString('base64')}`,
	};
}

export default async function Image() {
	const { regular, bold, photoSrc } = await loadAssets();

	return new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				background: '#210f04',
				fontFamily: 'DM Sans',
			}}
		>
			<div
				style={{
					flex: 1,
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'center',
					padding: '0 64px',
				}}
			>
				<div
					style={{
						display: 'flex',
						color: '#e39a45',
						fontSize: 26,
						fontWeight: 700,
						letterSpacing: 2,
						textTransform: 'uppercase',
						marginBottom: 20,
					}}
				>
					joshcoles.com
				</div>
				<div
					style={{
						display: 'flex',
						color: '#f5e9da',
						fontSize: 84,
						fontWeight: 700,
						lineHeight: 1.05,
						letterSpacing: -2,
						marginBottom: 28,
					}}
				>
					{name}
				</div>
				<div style={{ display: 'flex', color: '#d9c3a8', fontSize: 31, lineHeight: 1.3 }}>
					{tagline}
				</div>
			</div>
			{/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img. */}
			<img src={photoSrc} alt="" width={460} height={630} style={{ objectFit: 'cover' }} />
		</div>,
		{
			...size,
			fonts: [
				{ name: 'DM Sans', data: regular, weight: 400, style: 'normal' },
				{ name: 'DM Sans', data: bold, weight: 700, style: 'normal' },
			],
		},
	);
}
