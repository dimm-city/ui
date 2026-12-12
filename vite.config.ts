import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import { svelteTesting } from '@testing-library/svelte/vite';

export default defineConfig({
	plugins: [sveltekit()],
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
