import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import StatStrip from './StatStrip.svelte';

const stats = [
	{ label: 'HP', value: 2 },
	{ label: 'Damage', value: 1 },
	{ label: 'Size', value: 'Medium' }
];

describe('StatStrip', () => {
	it("is the plugin's stat strip: a table, each label heading its value, in order", () => {
		const { container } = render(StatStrip, { stats });
		expect(container.querySelector('table.dc-stat-strip[data-dc="stat-strip"]')).toBeTruthy();
		expect(screen.getAllByRole('columnheader').map((t) => t.textContent)).toEqual([
			'HP',
			'Damage',
			'Size'
		]);
		expect(screen.getAllByRole('cell').map((d) => d.textContent)).toEqual(['2', '1', 'Medium']);
		// A figure is set in the figures' face; a word is not
		expect(screen.getAllByRole('cell').map((d) => d.className)).toEqual([
			'dc-stat-num',
			'dc-stat-num',
			''
		]);
	});

	it('draws nothing for no stats', () => {
		const { container } = render(StatStrip, { stats: [] });
		expect(container.querySelector('table')).toBeNull();
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(StatStrip, {
			stats,
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const strip = container.querySelector('[data-dc="stat-strip"]');
		expect(strip?.getAttribute('data-testid')).toBe('mine');
		expect(strip?.className).not.toContain('theirs');
	});
});
