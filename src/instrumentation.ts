/** Next runs this once when a server starts, and waits for it before taking requests. */
export async function register() {
	// Not in `next dev`, which doesn't keep pages around, or while building.
	if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NODE_ENV !== 'production') return;
	if (process.env.NEXT_PHASE === 'phase-production-build') return;

	const { watchContentChanges } = await import('./db/contentChanges');
	await watchContentChanges();
}
