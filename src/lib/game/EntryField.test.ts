import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import EntryField from './EntryField.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('EntryField', () => {
	it('is a plain note by default, its label chip before its words', () => {
		const { container } = render(EntryField, {
			label: 'Equipment',
			children: html('<span>Weighted chains.</span>')
		});
		const field = container.querySelector('[data-dc="entry-field"]');
		expect(field?.classList).toContain('dcg-entry-field--note');
		expect(field?.querySelector('.dcg-entry-field__label')?.textContent?.trim()).toBe('Equipment');
		expect(screen.getByText('Weighted chains.')).toBeTruthy();
	});

	it('marks a benefit with a plus and a cost with a minus, in marks hidden from readers', () => {
		const effect = render(EntryField, {
			label: 'Effects',
			kind: 'effect',
			children: html('<span>a</span>')
		});
		expect(effect.container.querySelector('[aria-hidden="true"]')?.textContent).toBe('+');
		const cost = render(EntryField, {
			label: 'Side effects',
			kind: 'side-effect',
			children: html('<span>b</span>')
		});
		expect(cost.container.querySelector('[aria-hidden="true"]')?.textContent).toBe('\u2013');
	});

	it('draws the specs strip as its own kind', () => {
		const { container } = render(EntryField, {
			label: 'Specs',
			kind: 'specs',
			children: html('<span>IL: 3.</span>')
		});
		expect(container.querySelector('.dcg-entry-field')?.classList).toContain(
			'dcg-entry-field--specs'
		);
		expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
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
