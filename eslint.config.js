import js from '@eslint/js';
import ts from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default ts.config(
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs.recommended,
	prettier,
	...svelte.configs.prettier,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } }
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts'],
		languageOptions: { parserOptions: { parser: ts.parser } }
	},
	{
		// Library code runs in any Svelte app, not only SvelteKit: no SvelteKit-only modules
		files: ['src/lib/**'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: ['$app/*', '$env/*', '$service-worker'],
							message: 'No SvelteKit-only modules in the library'
						},
						{
							group: ['@sveltejs/kit', '@sveltejs/kit/*'],
							message: 'No SvelteKit imports in the library'
						}
					]
				}
			]
		}
	},
	{
		// The copies of the website's reference pages and their fixtures stay as the website has
		// them, for the pixel comparison: their example links are plain addresses
		files: ['src/routes/reference/**'],
		rules: { 'svelte/no-navigation-without-resolve': 'off' }
	},
	{
		ignores: [
			'dist/',
			'build/',
			'.svelte-kit/',
			'test-results/',
			'playwright-report/',
			'.tmp/',
			'node_modules/'
		]
	}
);
