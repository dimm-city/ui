import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Entry, { type EntryKind } from './Entry.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));
const kinds: [EntryKind, string][] = [
	['gear', 'Gear'],
	['augment', 'Augment'],
	['treasure', 'Treasure'],
	['vehicle', 'Vehicle'],
	['drug', 'Rx \u00b7 Drug'],
	['program', 'Program']
];

describe('Entry', () => {
	it('is gear by default, a level 4 heading over its words', () => {
		const { container } = render(Entry, {
			title: 'Throwaway Blaster',
			children: html('<p>Reach to Near only.</p>')
		});
		const entry = container.querySelector('[data-dc="entry"]');
		expect(entry?.classList).toContain('dcg-entry--gear');
		expect(container.querySelector('.dcg-entry__kind')?.textContent).toBe('Gear');
		expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('Throwaway Blaster');
		expect(screen.getByText('Reach to Near only.')).toBeTruthy();
		expect(container.querySelector('.dcg-entry__eyelet')).toBeTruthy();
	});

	it.each(kinds)('%s says its kind in a badge', (kind, word) => {
		const { container } = render(Entry, { title: 'A', kind, children: html('<p>x</p>') });
		expect(container.querySelector('.dcg-entry')?.classList).toContain(`dcg-entry--${kind}`);
		expect(container.querySelector('.dcg-entry__kind')?.textContent).toBe(word);
	});

	it('draws the vehicle seam only on a vehicle and the eyelet only on gear', () => {
		const vehicle = render(Entry, { title: 'A', kind: 'vehicle', children: html('<p>x</p>') });
		expect(vehicle.container.querySelector('.dcg-entry__seam')).toBeTruthy();
		expect(vehicle.container.querySelector('.dcg-entry__eyelet')).toBeNull();
	});

	it('takes a label, a level, a tagline and a cost', () => {
		const { container } = render(Entry, {
			title: 'Slowglass',
			kind: 'drug',
			label: 'Tonic',
			level: 3,
			tagline: 'A pale syrup sold in thimbles.',
			cost: '5 scrip a thimble',
			children: html('<p>x</p>')
		});
		expect(container.querySelector('.dcg-entry__kind')?.textContent).toBe('Tonic');
		expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Slowglass');
		expect(screen.getByText('A pale syrup sold in thimbles.')).toBeTruthy();
		expect(screen.getByText('5 scrip a thimble').classList).toContain('dcg-entry__cost');
	});

	it('leaves out the tagline and the cost when it has none', () => {
		const { container } = render(Entry, { title: 'A', children: html('<p>x</p>') });
		expect(container.querySelector('.dcg-entry__tagline')).toBeNull();
		expect(container.querySelector('.dcg-entry__cost')).toBeNull();
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Entry, {
			title: 'A',
			children: html('<p>x</p>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const entry = container.querySelector('[data-dc="entry"]');
		expect(entry?.getAttribute('data-testid')).toBe('mine');
		expect(entry?.className).not.toContain('theirs');
	});
});
