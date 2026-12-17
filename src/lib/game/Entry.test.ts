import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { readFileSync } from 'node:fs';
import Entry, { type EntryKind } from './Entry.svelte';

/** game/book.css, which draws the kind's badge from `--_kind` as the plugin does */
const bookCss = readFileSync('src/lib/game/book.css', 'utf8');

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
		expect(entry?.className).toBe('dc-card dc-entry dc-gear');
		expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('Throwaway Blaster');
		expect(screen.getByText('Reach to Near only.')).toBeTruthy();
	});

	it.each(kinds)("%s wears the plugin's class, and book.css says its kind", (kind, word) => {
		const { container } = render(Entry, { title: 'A', kind, children: html('<p>x</p>') });
		expect(container.querySelector('[data-dc="entry"]')?.className).toBe(
			`dc-card dc-entry dc-${kind}`
		);
		const css = word.replace('\u00b7', '\\00B7 ');
		expect(bookCss).toContain(`--_kind: '${css}'`);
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
		expect(container.querySelector('[data-dc="entry"]')?.getAttribute('data-kind-label')).toBe(
			'Tonic'
		);
		expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Slowglass');
		expect(screen.getByText('A pale syrup sold in thimbles.')).toBeTruthy();
		expect(screen.getByText('5 scrip a thimble').classList).toContain('dc-entry-cost');
	});

	it('leaves out the tagline and the cost when it has none', () => {
		const { container } = render(Entry, { title: 'A', children: html('<p>x</p>') });
		expect(container.querySelector('blockquote')).toBeNull();
		expect(container.querySelector('.dc-entry-cost')).toBeNull();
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
