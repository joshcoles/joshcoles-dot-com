import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
	...nextVitals,
	...nextTs,
	{
		rules: {
			// Allow `const { image, ...rest } = hero` when the point is to leave `image` out.
			'@typescript-eslint/no-unused-vars': ['warn', { ignoreRestSiblings: true }],
		},
	},
	// Override default ignores of eslint-config-next.
	globalIgnores([
		// Default ignores of eslint-config-next:
		'.next/**',
		'out/**',
		'build/**',
		'next-env.d.ts',
		// Old site kept for reference until v3 merges.
	]),
]);

export default eslintConfig;
