import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import ApChip, { apLabel, type ApKind } from './ApChip.svelte';

describe('ApChip', () => {
	it('is an image named from its cost, standard by default, its drawn text hidden', () => {
		const { container } = render(ApChip, { cost: 2 });
		const chip = container.querySelector('[data-dc="ap-chip"]');
		expect(chip?.getAttribute('role')).toBe('img');
		expect(chip?.getAttribute('aria-label')).toBe('2 AP');
		expect(chip?.classList).toContain('dcg-ap--standard');
		expect(chip?.querySelector('.dcg-ap__text')?.getAttribute('aria-hidden')).toBe('true');
		expect(chip?.querySelector('.dcg-ap__text')?.textContent).toBe('2 AP');
	});

	it('names each kind in words', () => {
		expect(apLabel(0, 'free')).toBe('Free');
		expect(apLabel('X', 'variable')).toBe('X AP, variable');
		expect(apLabel(1, 'reduced')).toBe('1 AP, reduced');
		expect(apLabel(3, 'increased')).toBe('3 AP, increased');
		expect(apLabel(2, 'special')).toBe('2 AP, special');
	});

	it('takes the name it is given', () => {
		const { container } = render(ApChip, {
			cost: 'X',
			kind: 'variable',
			label: 'Any number of AP'
		});
		expect(container.querySelector('[data-dc="ap-chip"]')?.getAttribute('aria-label')).toBe(
			'Any number of AP'
		);
	});

	it('draws a mark for free, reduced and increased, and none for the others', () => {
		const kinds: ApKind[] = ['standard', 'free', 'variable', 'reduced', 'increased', 'special'];
		const marked = kinds.filter((kind) => {
			const { container, unmount } = render(ApChip, { cost: 1, kind });
			expect(container.querySelector('.dcg-ap')?.classList).toContain(`dcg-ap--${kind}`);
			const has = !!container.querySelector('.dcg-ap__mark[aria-hidden="true"]');
			unmount();
			return has;
		});
		expect(marked).toEqual(['free', 'reduced', 'increased']);
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(ApChip, {
			cost: 2,
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const chip = container.querySelector('[data-dc="ap-chip"]');
		expect(chip?.getAttribute('data-testid')).toBe('mine');
		expect(chip?.className).not.toContain('theirs');
	});
});
