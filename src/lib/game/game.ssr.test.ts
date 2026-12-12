import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { createRawSnippet } from 'svelte';
import { Caption, ConfirmDialog, Dialog, Loading, Overlay, Toast } from './index.js';

const text = (t: string) => createRawSnippet(() => ({ render: () => `<span>${t}</span>` }));

// Rendered on the server: no window, no document
describe('server rendering of the game components', () => {
	it('renders Loading', () => {
		expect(render(Loading).body).toContain('role="status"');
	});

	it('renders Toast as its two live regions; a message goes in on the client', () => {
		const { body } = render(Toast, { props: { message: 'Saved' } });
		expect(body).toContain('role="status"');
		expect(body).toContain('role="alert"');
		expect(body).not.toContain('Saved');
	});

	it('renders Dialog as a closed native dialog, with nothing inside until it opens', () => {
		const { body } = render(Dialog, { props: { title: 'Rules', children: text('x') } });
		expect(body).toMatch(/<dialog[^>]*aria-labelledby=/);
		expect(body).not.toContain('Rules');
	});

	it('renders ConfirmDialog, Overlay and Caption', () => {
		expect(
			render(ConfirmDialog, {
				props: { title: 'Delete?', message: 'Gone', onconfirm() {}, oncancel() {} }
			}).body
		).toContain('<dialog');
		expect(render(Overlay, { props: { open: false, children: text('x') } }).body).not.toContain(
			'role="dialog"'
		);
		expect(render(Caption, { props: { children: text('Draw') } }).body).toContain('Draw');
	});
});
