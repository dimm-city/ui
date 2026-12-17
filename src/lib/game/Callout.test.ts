import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Callout, { type CalloutKind } from './Callout.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Callout', () => {
	it('is a note by default: a role="note" with its label word and its words', () => {
		const { container } = render(Callout, { children: html('<p>Pick a Spec.</p>') });
		const callout = screen.getByRole('note');
		expect(callout.getAttribute('data-dc')).toBe('callout');
		expect(callout.className).toBe('dc-alert dc-note');
		expect(container.querySelector('.dc-alert-label')?.textContent).toBe('Note');
		expect(screen.getByText('Pick a Spec.')).toBeTruthy();
		expect(container.querySelector('h1, h2, h3, h4, h5, h6')).toBeNull();
	});

	it('wears each kind as a class and tells it in a word', () => {
		const words: Record<CalloutKind, string> = {
			note: 'Note',
			warning: 'Warning',
			dm: 'Dream Master note',
			vibe: 'Vibe',
			origin: 'Origin',
			location: 'Location',
			visit: 'Visit',
			example: 'Example',
			'read-aloud': 'Read aloud'
		};
		// The plugin's own classes: `> [!WARNING]` is `dc-note warning`, `@dm-note` is `dc-dm-note`
		const classes: Record<CalloutKind, string> = {
			note: 'dc-alert dc-note',
			warning: 'dc-alert dc-note warning',
			dm: 'dc-alert dc-dm-note',
			vibe: 'dc-alert dc-vibe-callout',
			origin: 'dc-alert dc-origin-callout',
			location: 'dc-alert dc-location-callout',
			visit: 'dc-alert dc-visit-callout',
			example: 'dc-alert dc-example-callout',
			'read-aloud': 'dc-alert dc-read-aloud-callout'
		};
		for (const kind of Object.keys(words) as CalloutKind[]) {
			const { container, unmount } = render(Callout, { children: html('<p>A</p>'), kind });
			expect(container.querySelector('[data-dc="callout"]')?.className).toBe(classes[kind]);
			expect(container.querySelector('.dc-alert-label')?.textContent).toBe(words[kind]);
			unmount();
		}
	});

	it('takes a label in place of the kind’s word', () => {
		const { container } = render(Callout, {
			children: html('<p>A</p>'),
			kind: 'warning',
			label: 'Careful'
		});
		expect(container.querySelector('.dc-alert-label')?.textContent).toBe('Careful');
	});

	it('draws a title as a heading of the level it is given', () => {
		render(Callout, { children: html('<p>A</p>'), title: 'The Undercroft', level: 4 });
		expect(screen.getByRole('heading', { level: 4, name: 'The Undercroft' })).toBeTruthy();
	});

	it('titles at level 3 by default', () => {
		render(Callout, { children: html('<p>A</p>'), title: 'Trauma Patch' });
		expect(screen.getByRole('heading', { level: 3 })).toBeTruthy();
	});

	it('hides nothing from a reader: the shape is drawn by CSS, with no element of its own', () => {
		const { container } = render(Callout, { children: html('<p>A</p>') });
		const callout = container.querySelector('[data-dc="callout"]');
		expect([...(callout?.children ?? [])].map((el) => el.className || el.tagName)).toEqual([
			'dc-alert-label',
			'P'
		]);
	});

	it('passes data-* through and takes no class', () => {
		render(Callout, {
			children: html('<p>A</p>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const callout = screen.getByTestId('mine');
		expect(callout.getAttribute('data-dc')).toBe('callout');
		expect(callout.className).not.toContain('theirs');
	});
});
