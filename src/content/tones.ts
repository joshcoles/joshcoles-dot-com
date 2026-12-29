import type { Tone } from './types.ts';

/** Every tone, matching the `tone` domain in the database. */
export const TONES = ['accent', 'ember', 'line', 'canvas'] as const satisfies readonly Tone[];

/** What the admin calls them. */
export const TONE_LABELS: Record<Tone, string> = {
	accent: 'Orange',
	ember: 'Dark red',
	line: 'Brown',
	canvas: 'Plain',
};
