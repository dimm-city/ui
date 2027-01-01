import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import source from './RowGroup.svelte?raw';
import RowGroup from './RowGroup.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));
const rows = html(
	'<li><label><input type="checkbox" name="ability" value="1" /> Dead or Alive</label></li>'
);

describe('RowGroup', () => {
	it('is a fieldset whose legend is its head: the name, then the count', () => {
		const { container } = render(RowGroup, {
			title: 'Professional Courtesy',
			count: html('<span>2 of 5</span>'),
			children: rows
		});
		const group = screen.getByRole('group', { name: 'Professional Courtesy 2 of 5' });
		expect(group.tagName).toBe('FIELDSET');
		expect(group.getAttribute('data-dc')).toBe('row-group');
		expect(container.querySelector('legend .dcg-rowgroup__name')?.textContent).toBe(
			'Professional Courtesy'
		);
		// The rows are a List's
		expect(group.querySelector('ul [type="checkbox"]')).toBeTruthy();
	});

	it('read only, its head is a heading of the level, over a plain group', () => {
		const { container } = render(RowGroup, { title: 'Killer', level: 3, children: rows });
		expect(screen.getByRole('heading', { level: 3, name: 'Killer' })).toBeTruthy();
		expect(container.querySelector('fieldset, legend')).toBeNull();
		expect(container.querySelector('.dcg-rowgroup__count')).toBeNull();
	});

	it('an action stands beside the heading, never inside it', () => {
		const { container } = render(RowGroup, {
			title: 'Ada Voss',
			level: 3,
			action: html('<a href="#remove">Remove Dreamer</a>'),
			children: rows
		});
		expect(screen.getByRole('heading', { level: 3, name: 'Ada Voss' })).toBeTruthy();
		const action = container.querySelector('[data-dc="row-group-action"]');
		expect(action?.textContent).toBe('Remove Dreamer');
		expect(action?.closest('h3')).toBeNull();
	});

	it('a kicker stands over the name, on its own line, and is heard before it', () => {
		const { container } = render(RowGroup, {
			title: 'Professional Courtesy',
			kicker: 'Wirephreak',
			level: 3,
			count: html('<span>3 of 5</span>'),
			children: rows
		});
		expect(
			screen.getByRole('heading', { level: 3, name: 'Wirephreak Professional Courtesy 3 of 5' })
		).toBeTruthy();
		expect(container.querySelector('.dcg-rowgroup__kicker')?.textContent).toBe('Wirephreak');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(RowGroup, {
			title: 'A',
			children: rows,
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const group = container.querySelector('[data-dc="row-group"]');
		expect(group?.getAttribute('data-testid')).toBe('mine');
		expect(group?.className).not.toContain('theirs');
	});

	it("takes a specialty's band for its head, and keeps the panel's band with none", () => {
		const { container } = render(RowGroup, {
			title: 'Killer',
			level: 3,
			children: rows,
			'data-dc-specialty': 'augmerc'
		});
		expect(
			container.querySelector('[data-dc="row-group"]')?.getAttribute('data-dc-specialty')
		).toBe('augmerc');
		// The head reads the specialty's band and its type, each with the old colour as fallback
		expect(source).toContain('background: var(--dcg-spec-band, var(--dcg-surface-panel-raised))');
		expect(source).toContain('color: var(--dcg-spec-on-band, var(--dc-text-strong))');
	});
});
