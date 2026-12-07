'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { site } from '@/content/site';

/** Hostnames that count as the live site. Local dev and Firebase preview channels are skipped. */
const liveHosts = new Set([
	new URL(site.meta.url).hostname,
	`www.${new URL(site.meta.url).hostname}`,
]);

/**
 * Google Analytics 4 (the same property Firebase Analytics reports to), loaded with plain gtag.js
 * rather than the Firebase SDK to keep the bundle small. Only runs on the live domain.
 */
export default function Analytics() {
	const id = site.meta.analyticsId;
	const [isLive, setIsLive] = useState(false);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- hostname is only known in the browser.
		setIsLive(liveHosts.has(window.location.hostname));
	}, []);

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
