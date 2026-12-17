import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { readFileSync } from 'node:fs';
import EntryField from './EntryField.svelte';

const bookCss = readFileSync('src/lib/game/book.css', 'utf8');

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('EntryField', () => {
	it('is a plain note by default, its label chip before its words', () => {
		const { container } = render(EntryField, {
			label: 'Equipment',
			children: html('<span>Weighted chains.</span>')
		});
		const field = container.querySelector('[data-dc="entry-field"]');
		expect(field?.className).toBe('dc-field');
		expect(field?.querySelector('.dc-field-label')?.textContent?.trim()).toBe('Equipment');
		expect(screen.getByText('Weighted chains.')).toBeTruthy();
	});

	it("wears the plugin's variant for each kind; book.css draws the + and the minus", () => {
		for (const [kind, variant] of [
			['effect', 'dc-field-effects'],
			['side-effect', 'dc-field-side-effects'],
			['specs', 'dc-field-specs']
		] as const) {
			const { container, unmount } = render(EntryField, {
				label: 'A',
				kind,
				children: html('<span>a</span>')
			});
			expect(container.querySelector('[data-dc="entry-field"]')?.className).toBe(
				`dc-field ${variant}`
			);
			unmount();
		}
		expect(bookCss).toMatch(/\.dc-field-effects > \.dc-field-label::before \{[^}]*content: '\+ '/);
		expect(bookCss).toMatch(
			/\.dc-field-side-effects > \.dc-field-label::before \{[^}]*content: '\\2013 /
		);
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(EntryField, {
			label: 'Specs',
			children: html('<span>x</span>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const field = container.querySelector('[data-dc="entry-field"]');
		expect(field?.getAttribute('data-testid')).toBe('mine');
		expect(field?.className).not.toContain('theirs');
	});
});
