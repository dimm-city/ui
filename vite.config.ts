import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import { svelteTesting } from '@testing-library/svelte/vite';

export default defineConfig({
	// The library's own site (src/routes) is built as static files for the Azure Static Web App;
	// `svelte-package` reads src/lib and ignores the adapter.
	plugins: [
		sveltekit({
			adapter: adapter({ fallback: '404.html' }),
			prerender: {
				// Some demos link to pages of the Dimm City website, which are not in this site
				handleHttpError: ({ status, path, message }) => {
					if (status === 404) console.warn(`prerender: ${path} not found (left as a link)`);
					else throw new Error(message);
				},
				handleMissingId: 'warn'
			}
		})
	],
	test: {
		projects: [
			{
				// Components in a DOM (jsdom), as the browser runs them
				extends: true,
				plugins: [svelteTesting()],
				test: {
					name: 'client',
					environment: 'jsdom',
					include: ['src/**/*.test.ts'],
					exclude: ['src/**/*.ssr.test.ts'],
					setupFiles: ['test/jsdom-setup.ts']
				}
			},
			{
				// Server rendering (no window, no document), and the CSS and token tests
				extends: true,
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.ssr.test.ts', 'test/**/*.test.ts']
				}
			}
		]
	}
});
