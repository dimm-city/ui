import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Ability from './Ability.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Ability', () => {
	it('is the chip, then the words', () => {
		const { container } = render(Ability, {
			cost: 1,
			children: html('<span>Snag their balance.</span>')
		});
		const row = container.querySelector('[data-dc="ability"]');
		expect(row?.firstElementChild?.getAttribute('data-dc')).toBe('ap-chip');
		expect(row?.firstElementChild?.getAttribute('aria-label')).toBe('1 AP');
		expect(screen.getByText('Snag their balance.')).toBeTruthy();
	});

	it('gives the chip its kind and its name', () => {
		const { container } = render(Ability, {
			cost: 0,
			kind: 'free',
			label: 'No cost',
			children: html('<span>Slip in a strike.</span>')
		});
		const chip = container.querySelector('[data-dc="ap-chip"]');
		expect(chip?.classList).toContain('dcg-ap--free');
		expect(chip?.getAttribute('aria-label')).toBe('No cost');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Ability, {
			cost: 2,
			children: html('<span>A</span>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const row = container.querySelector('[data-dc="ability"]');
		expect(row?.getAttribute('data-testid')).toBe('mine');
		expect(row?.className).not.toContain('theirs');
	});
});
