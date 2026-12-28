const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

/** Whether a connection string points at a Postgres on this machine, rather than Neon. */
export function isLocalDatabase(url: URL): boolean {
	return LOCAL_HOSTS.includes(url.hostname);
}

/**
 * A connection string that encrypts and checks the server's certificate. Neon's own URLs say
 * `require`, which pg treats the same way today but plans to loosen in version 9. A local Postgres
 * has no certificate, so its URL is left alone.
 */
export function secureUrl(connectionString: string): URL {
	const url = new URL(connectionString);
	if (!isLocalDatabase(url)) url.searchParams.set('sslmode', 'verify-full');
	return url;
}
