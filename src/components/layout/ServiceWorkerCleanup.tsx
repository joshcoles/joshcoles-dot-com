'use client';

import { useEffect } from 'react';

/**
 * The legacy Create React App site registered a service worker that can keep serving the old
 * site to returning visitors. This removes any registration left on this origin. The site does
 * not use a service worker itself. public/service-worker.js covers visitors the old worker
 * would otherwise keep from ever loading this page.
 */
export default function ServiceWorkerCleanup() {
	useEffect(() => {
		if (!('serviceWorker' in navigator)) return;
		navigator.serviceWorker
			.getRegistrations()
			.then(registrations => registrations.forEach(registration => registration.unregister()))
			.catch(() => {});
	}, []);

	return null;
}
