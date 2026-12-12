import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { Loading, Toast } from './index.js';

// Rendered on the server: no window, no document
describe('server rendering of the game components', () => {
	it('renders Loading', () => {
		expect(render(Loading).body).toContain('role="status"');
	});

	it('renders Toast with a message', () => {
		const { body } = render(Toast, { props: { message: 'Saved' } });
		expect(body).toContain('role="alert"');
		expect(body).toContain('Saved');
	});
});
