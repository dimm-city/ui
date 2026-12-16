import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Readout from './Readout.svelte';

const items = [
	{ term: 'Designation', value: 'she/her' },
	{ term: 'Species', value: 'Sporos', href: '/console/species/sporos' },
	{
		term: 'Allowance',
		value: createRawSnippet(() => ({ render: () => '<span>3 of 6</span>' }))
	}
];

describe('Readout', () => {
	it('is a definition list of its facts, each term with its value, in order', () => {
		const { container } = render(Readout, { items });
		expect(container.querySelector('[data-dc="readout"]')).toBeTruthy();
		const terms = screen.getAllByRole('term').map((t) => t.textContent);
		const values = screen.getAllByRole('definition').map((d) => d.textContent?.trim());
		expect(terms).toEqual(['Designation', 'Species', 'Allowance']);
		expect(values).toEqual(['she/her', 'Sporos', '3 of 6']);
		expect(container.querySelectorAll('[data-dc="readout"] dl > div')).toHaveLength(3);
	});

	it('makes a value with an href a link, a focus host; the others are no links', () => {
		render(Readout, { items });
		const links = screen.getAllByRole('link');
		expect(links).toHaveLength(1);
		const species = within(screen.getAllByRole('definition')[1]).getByRole('link', {
			name: 'Sporos'
		});
		expect(species.getAttribute('href')).toBe('/console/species/sporos');
		expect(species.hasAttribute('data-dc-focus')).toBe(true);
	});

	it('draws a term given twice twice, rather than fail', () => {
		render(Readout, {
			items: [
				{ term: 'Aug', value: 'Optic Lens' },
				{ term: 'Aug', value: 'Grip Plates' }
			]
		});
		expect(screen.getAllByRole('definition').map((d) => d.textContent?.trim())).toEqual([
			'Optic Lens',
			'Grip Plates'
		]);
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Readout, {
			items,
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const readout = container.querySelector('[data-dc="readout"]');
		expect(readout?.getAttribute('data-testid')).toBe('mine');
		expect(readout?.className).not.toContain('theirs');
	});
});
