import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import List from './List.svelte';

const rows = createRawSnippet(() => ({ render: () => '<li>One</li>' }));

describe('List', () => {
	it('brief: its rows draw no line', () => {
		const { container } = render(List, { children: rows, brief: true });
		expect(container.querySelector('ul')?.classList.contains('dcg-list--brief')).toBe(true);
		render(List, { children: rows });
		expect(document.querySelectorAll('.dcg-list--brief')).toHaveLength(1);
	});

	it('is a list of its rows', () => {
		const { container } = render(List, { children: rows, label: 'Characters' });
		const list = screen.getByRole('list', { name: 'Characters' });
		expect(list.closest('[data-dc="list"]')).toBe(container.querySelector('[data-dc="list"]'));
		expect(screen.getAllByRole('listitem')).toHaveLength(1);
	});

	it('is one column unless given columns, a field wide or a line of text wide', () => {
		const one = render(List, { children: rows, label: 'A' }).container;
		expect(one.querySelector('ul')?.className).not.toMatch(/columns/);
		const field = render(List, { children: rows, label: 'B', columns: 'field' }).container;
		expect(field.querySelector('ul')?.classList).toContain('dcg-list--columns');
		const wide = render(List, { children: rows, label: 'C', columns: 'wide' }).container;
		expect(wide.querySelector('ul')?.classList).toContain('dcg-list--columns-wide');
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
