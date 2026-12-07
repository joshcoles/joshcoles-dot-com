// Kill switch for the legacy Create React App service worker, which was registered at this path.
// Browsers check this file for updates; this version clears the old caches, unregisters itself
// and reloads open tabs so returning visitors get the current site. Safe to delete once old
// visitors have cycled through (a year or so after launch).
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
	event.waitUntil(
		(async () => {
			const keys = await caches.keys();
			await Promise.all(keys.map(key => caches.delete(key)));
			await self.registration.unregister();
			const clients = await self.clients.matchAll({ type: 'window' });
			clients.forEach(client => client.navigate(client.url));
		})(),
	);
});
