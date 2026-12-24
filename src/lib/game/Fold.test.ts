import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Fold from './Fold.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Fold level', () => {
	it('level 3 makes the title an h3 of its exact text inside the summary, the look as it was', () => {
		const { container } = render(Fold, {
			title: 'Blood Surge',
			level: 3,
			children: html('<p>x</p>')
		});
		const heading = container.querySelector('summary h3');
		expect(heading?.textContent).toBe('Blood Surge');
		expect(heading?.classList.contains('dcg-fold__title')).toBe(true);
		expect(heading?.hasAttribute('data-dc-title')).toBe(true);
		expect(screen.getByRole('heading', { level: 3, name: 'Blood Surge' })).toBeTruthy();
	});

	it('without level the title is the span it was', () => {
		const { container } = render(Fold, { title: 'Filters', children: html('<p>x</p>') });
		const title = container.querySelector('.dcg-fold__title');
		expect(title?.tagName).toBe('SPAN');
		expect(container.querySelector('h2, h3, h4, h5, h6')).toBeNull();
	});
});

describe('Fold', () => {
	it('is a details whose summary is a row: its title and meta, a glyph for each way', async () => {
		const { container } = render(Fold, {
			title: 'Filters',
			meta: 'None in force',
			children: html('<p>The fields</p>')
		});
		const fold = container.querySelector('details');
		expect(fold?.getAttribute('data-dc')).toBe('fold');
		expect(fold?.open).toBe(false);
		const summary = fold?.querySelector('summary');
		expect(summary?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Filters None in force');
		expect(summary?.hasAttribute('data-dc-focus')).toBe(true);
		const trail = summary?.querySelector('[aria-hidden="true"]');
		expect(trail?.querySelector('.dcg-fold__when-shut')).toBeTruthy();
		expect(trail?.querySelector('.dcg-fold__when-open')).toBeTruthy();
		// It opens without a script of its own
		await fireEvent.click(screen.getByText('Filters'));
		expect(fold?.open).toBe(true);
	});

	it('open at first; flush runs its body to the edges; a lead at the start', () => {
		const { container } = render(Fold, {
			title: 'Wirephreak',
			open: true,
			flush: true,
			lead: html('<svg data-glyph></svg>'),
			children: html('<ul><li>A</li></ul>')
		});
		expect(container.querySelector('details')?.open).toBe(true);
		expect(container.querySelector('.dcg-fold__body')?.classList).toContain(
			'dcg-fold__body--flush'
		);
		expect(container.querySelector('summary [data-glyph]')).toBeTruthy();
	});

	it("empty: the row is an empty slot, its glyph in the number's place, still the summary", () => {
		const { container } = render(Fold, {
			title: '8 slots with nothing in the catalog',
			meta: '05 to 12',
			empty: true,
			lead: html('<svg aria-hidden="true"></svg>'),
			children: html('<p>Notes</p>')
		});
		const fold = container.querySelector('details')!;
		expect(fold.classList.contains('dcg-fold--empty')).toBe(true);
		expect(fold.querySelector('summary')?.textContent).toContain(
			'8 slots with nothing in the catalog'
		);
		expect(fold.querySelector('summary .dcg-fold__lead svg')).toBeTruthy();
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Fold, {
			title: 'A',
			children: html('<p>B</p>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const fold = container.querySelector('[data-dc="fold"]');
		expect(fold?.getAttribute('data-testid')).toBe('mine');
		expect(fold?.className).not.toContain('theirs');
	});
});

describe('Fold open', () => {
	it('binds open: a press reaches the app, and the app opens a fold the reader shut', async () => {
		let open = true;
		const props = {
			title: 'Items',
			children: html('<p>x</p>'),
			get open() {
				return open;
			},
			set open(next: boolean) {
				open = next;
			}
		};
		const { container, rerender } = render(Fold, props);
		const fold = container.querySelector('details')!;
		expect(fold.open).toBe(true);
		// The reader shuts it: the browser toggles the details and fires toggle
		fold.open = false;
		await fireEvent(fold, new Event('toggle'));
		expect(open).toBe(false);
		// The app opens it again by setting open, with no false-then-true dance
		await rerender({ open: true });
		expect(fold.open).toBe(true);
	});
});
