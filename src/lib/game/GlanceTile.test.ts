import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import GlanceTile from './GlanceTile.svelte';

describe('GlanceTile', () => {
	it('shows its label and its value', () => {
		const { container } = render(GlanceTile, { label: 'HP', value: 14 });
		expect(container.querySelector('[data-dc="glance-tile"]')).toBeTruthy();
		expect(screen.getByRole('term').textContent).toBe('HP');
		expect(screen.getByRole('definition').textContent).toBe('14');
	});

	it("is the plugin's at-a-glance card, its value in the figures' face", () => {
		const { container } = render(GlanceTile, { label: 'Armour', value: 'Light' });
		const tile = container.querySelector('[data-dc="glance-tile"]');
		expect(tile?.tagName).toBe('DL');
		expect(tile?.className).toBe('dc-at-a-glance-card');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(GlanceTile, {
			label: 'HP',
			value: 1,
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const tile = container.querySelector('[data-dc="glance-tile"]');
		expect(tile?.getAttribute('data-testid')).toBe('mine');
		expect(tile?.className).not.toContain('theirs');
	});
});
