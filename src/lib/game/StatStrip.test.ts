import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import StatStrip from './StatStrip.svelte';

const stats = [
	{ label: 'HP', value: 2 },
	{ label: 'Damage', value: 1 },
	{ label: 'Size', value: 'Medium' }
];

describe('StatStrip', () => {
	it('is a definition list with each label over its value, in order', () => {
		const { container } = render(StatStrip, { stats });
		expect(container.querySelector('dl[data-dc="stat-strip"]')).toBeTruthy();
		expect(screen.getAllByRole('term').map((t) => t.textContent)).toEqual(['HP', 'Damage', 'Size']);
		expect(screen.getAllByRole('definition').map((d) => d.textContent)).toEqual([
			'2',
			'1',
			'Medium'
		]);
		expect(container.querySelectorAll('.dcg-stat-strip__cell')).toHaveLength(3);
	});

	it('draws nothing but its frame for no stats', () => {
		const { container } = render(StatStrip, { stats: [] });
		expect(container.querySelectorAll('.dcg-stat-strip__cell')).toHaveLength(0);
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
