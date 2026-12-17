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
		expect(callout.classList).toContain('dcg-callout--note');
		expect(container.querySelector('.dcg-callout__label')?.textContent).toBe('Note');
		expect(screen.getByText('Pick a Spec.')).toBeTruthy();
		expect(container.querySelector('.dcg-callout__title')).toBeNull();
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
		for (const kind of Object.keys(words) as CalloutKind[]) {
			const { container, unmount } = render(Callout, { children: html('<p>A</p>'), kind });
			expect(container.querySelector('.dcg-callout')?.classList).toContain(`dcg-callout--${kind}`);
			expect(container.querySelector('.dcg-callout__label')?.textContent).toBe(words[kind]);
			unmount();
		}
	});

	it('takes a label in place of the kind’s word', () => {
		const { container } = render(Callout, {
			children: html('<p>A</p>'),
			kind: 'warning',
			label: 'Careful'
		});
		expect(container.querySelector('.dcg-callout__label')?.textContent).toBe('Careful');
	});

	it('draws a title as a heading of the level it is given', () => {
		render(Callout, { children: html('<p>A</p>'), title: 'The Undercroft', level: 4 });
		expect(screen.getByRole('heading', { level: 4, name: 'The Undercroft' })).toBeTruthy();
	});

	it('titles at level 3 by default', () => {
		render(Callout, { children: html('<p>A</p>'), title: 'Trauma Patch' });
		expect(screen.getByRole('heading', { level: 3 })).toBeTruthy();
	});

	it('hides nothing from a reader: the shape layers are decoration', () => {
		const { container } = render(Callout, { children: html('<p>A</p>') });
		for (const layer of container.querySelectorAll('.dcg-sheet > span'))
			expect(layer.getAttribute('aria-hidden')).toBe('true');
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
