import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Definition from './Definition.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Definition', () => {
	it('is a term and its meaning in a dl, plain by default', () => {
		const { container } = render(Definition, {
			term: 'Tick / Tic',
			children: html('<span>A heartbeat.</span>')
		});
		const root = container.querySelector('[data-dc="definition"]');
		expect(root?.classList).toContain('dcg-definition--plain');
		expect(root?.querySelector('dl > dt')?.textContent).toBe('Tick / Tic');
		expect(root?.querySelector('dl > dd')?.textContent).toBe('A heartbeat.');
		expect(root?.querySelector('.dcg-sheet')).toBeNull();
	});

	it('draws lucid and surreal on a sheet, each with its own class', () => {
		for (const kind of ['lucid', 'surreal'] as const) {
			const { container, unmount } = render(Definition, {
				term: kind,
				kind,
				children: html('<span>Roll 2d20.</span>')
			});
			expect(container.querySelector('.dcg-definition')?.classList).toContain(
				`dcg-definition--${kind}`
			);
			expect(container.querySelector('.dcg-sheet')).toBeTruthy();
			expect(container.querySelectorAll('dt')).toHaveLength(1);
			expect(screen.getByText('Roll 2d20.')).toBeTruthy();
			unmount();
		}
	});

	it('doubles the lucid sheet for its inner hairline', () => {
		const { container } = render(Definition, {
			term: 'Lucid',
			kind: 'lucid',
			children: html('<span>A</span>')
		});
		expect(container.querySelectorAll('.dcg-sheet')).toHaveLength(2);
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Definition, {
			term: 'A',
			children: html('<span>B</span>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const root = container.querySelector('[data-dc="definition"]');
		expect(root?.getAttribute('data-testid')).toBe('mine');
		expect(root?.className).not.toContain('theirs');
	});
});
