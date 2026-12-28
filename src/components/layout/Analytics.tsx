'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';

/**
 * Google Analytics 4 (the same property Firebase Analytics reports to), loaded with plain gtag.js
 * rather than the Firebase SDK to keep the bundle small. Only runs on the live domain (`siteUrl`,
 * with or without www), so local dev and other addresses are skipped.
 */
export default function Analytics({ id, siteUrl }: { id?: string; siteUrl: string }) {
	const [isLive, setIsLive] = useState(false);

	useEffect(() => {
		const { hostname } = new URL(siteUrl);
		// eslint-disable-next-line react-hooks/set-state-in-effect -- hostname is only known in the browser.
		setIsLive([hostname, `www.${hostname}`].includes(window.location.hostname));
	}, [siteUrl]);

	if (!id || !isLive) return null;

	return (
		<>
			<Script
				src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
				strategy="afterInteractive"
			/>
			<Script id="gtag-init" strategy="afterInteractive">
				{`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${id}');`}
			</Script>
		</>
	);
}
