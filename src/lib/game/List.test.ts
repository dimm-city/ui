import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import List from './List.svelte';

const rows = createRawSnippet(() => ({ render: () => '<li>One</li>' }));

describe('List', () => {
	it('is a list of its rows', () => {
		const { container } = render(List, { children: rows, label: 'Characters' });
		const list = screen.getByRole('list', { name: 'Characters' });
		expect(list.closest('[data-dc="list"]')).toBe(container.querySelector('[data-dc="list"]'));
		expect(screen.getAllByRole('listitem')).toHaveLength(1);
		expect(container.querySelector('fieldset')).toBeNull();
	});

	it('with a legend is a group named by it, with its count', () => {
		render(List, { children: rows, legend: 'Professional Courtesy', count: '3 of 5 learned' });
		const group = screen.getByRole('group', { name: 'Professional Courtesy 3 of 5 learned' });
		expect(group.tagName).toBe('FIELDSET');
		expect(group.querySelector('ul li')).toBeTruthy();
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(List, {
			children: rows,
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const list = container.querySelector('[data-dc="list"]');
		expect(list?.getAttribute('data-testid')).toBe('mine');
		expect(list?.className).not.toContain('theirs');
	});
});
