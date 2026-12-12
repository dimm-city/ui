import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Overlay from './Overlay.svelte';

const panel = createRawSnippet(() => ({
	render: () => '<div><button data-autofocus>Continue</button></div>'
}));

describe('Overlay', () => {
	it('is a named modal dialog, moved to <body>, at its place in the stacking order', () => {
		render(Overlay, { children: panel, label: 'The card', zIndex: 4900 });
		const layer = document.body.querySelector<HTMLElement>(':scope > .dcg-overlay');
		expect(layer?.getAttribute('role')).toBe('dialog');
		expect(layer?.getAttribute('aria-modal')).toBe('true');
		expect(layer?.getAttribute('aria-label')).toBe('The card');
		expect(layer?.style.zIndex).toBe('4900');
	});

	it('moves focus to its [data-autofocus] element', () => {
		render(Overlay, { children: panel });
		expect(document.activeElement?.textContent).toBe('Continue');
	});

	it('shows nothing when closed', () => {
		render(Overlay, { children: panel, open: false });
		expect(document.body.querySelector('.dcg-overlay')).toBeNull();
	});
});
