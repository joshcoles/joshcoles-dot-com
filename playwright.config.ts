import { defineConfig } from '@playwright/test';
import { AUTH_EMULATOR } from './src/auth/config';
import { DATABASE_URL } from './e2e/support/database';

const PORT = 3100;
const inCI = Boolean(process.env.CI);

/**
 * Browser tests: `npm run test:e2e`. They run the site with `next dev`, because that's what signs in
 * against the Auth emulator, on a local database that's emptied and refilled before every test.
 */
export default defineConfig({
	testDir: 'e2e',
	globalSetup: './e2e/support/setup.ts',
	// They share one database, so one at a time.
	workers: 1,
	// The dev server compiles each page the first time it's opened.
	timeout: 60_000,
	expect: { timeout: 15_000 },
	forbidOnly: inCI,
	retries: inCI ? 1 : 0,
	reporter: inCI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
	use: {
		baseURL: `http://localhost:${PORT}`,
		// The Chrome that's already installed, on a PC and on GitHub's machines.
		channel: 'chrome',
		trace: 'retain-on-failure',
	},
	webServer: [
		{
			command: 'npx --yes firebase-tools@16 emulators:start --only auth',
			port: Number(AUTH_EMULATOR.split(':')[1]),
			timeout: 180_000,
			reuseExistingServer: !inCI,
		},
		{
			command: `npm run dev -- --port ${PORT}`,
			port: PORT,
			timeout: 60_000,
			// Wins over .env.local, so this never touches Neon.
			env: { DATABASE_URL },
		},
	],
});
