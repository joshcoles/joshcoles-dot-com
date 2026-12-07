/**
 * Works around a Next.js static-export bug on Windows (seen in 16.5.0).
 *
 * The exporter names each route's prefetch files with `segmentPath.replace(/\//g, '.')`, but on
 * Windows the segment path uses backslashes, so `work\__PAGE__` is written as a folder
 * (`out/work/__next.work/__PAGE__.txt`) instead of the dotted file the browser asks for
 * (`out/work/__next.work.__PAGE__.txt`). The result is a 404 in the console whenever a link to a
 * nested page is prefetched. This flattens those folders back into dotted filenames. On macOS and
 * Linux there is nothing to fix, so it does nothing.
 *
 * Runs automatically after `npm run build` (the `postbuild` script). Safe to delete once Next
 * fixes the bug: build on Windows and check that no `__next.*` folders appear in out/.
 */
import { readdir, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';

const outDir = join(import.meta.dirname, '..', 'out');

async function filesIn(dir, prefix = []) {
	const found = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		const path = [...prefix, entry.name];
		if (entry.isDirectory()) found.push(...(await filesIn(join(dir, entry.name), path)));
		else found.push(path);
	}
	return found;
}

async function fix(dir) {
	let fixed = 0;
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const full = join(dir, entry.name);
		if (entry.name.startsWith('__next.')) {
			for (const parts of await filesIn(full)) {
				await rename(join(full, ...parts), join(dir, [entry.name, ...parts].join('.')));
				fixed++;
			}
			await rm(full, { recursive: true });
		} else {
			fixed += await fix(full);
		}
	}
	return fixed;
}

if (await stat(outDir).catch(() => null)) {
	const fixed = await fix(outDir);
	if (fixed) console.log(`fix-export-segments: renamed ${fixed} prefetch file(s) in out/`);
}
