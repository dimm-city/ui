import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import ApChip, { apLabel, type ApKind } from './ApChip.svelte';

describe('ApChip', () => {
	it('is an image named from its cost, standard by default, its drawn text hidden', () => {
		const { container } = render(ApChip, { cost: 2 });
		const chip = container.querySelector('[data-dc="ap-chip"]');
		expect(chip?.getAttribute('role')).toBe('img');
		expect(chip?.getAttribute('aria-label')).toBe('2 AP');
		// The plugin's chip: `span.dc-ap`, a standard cost with no kind class
		expect(chip?.className).toBe('dc-ap');
		expect(chip?.textContent?.trim()).toBe('2 AP');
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

	it("wears its kind as the plugin's class, and a standard cost none", () => {
		const kinds: ApKind[] = ['standard', 'free', 'variable', 'reduced', 'increased', 'special'];
		for (const kind of kinds) {
			const { container, unmount } = render(ApChip, { cost: 1, kind });
			const classes = [...(container.querySelector('.dc-ap')?.classList ?? [])];
			expect(classes).toEqual(kind === 'standard' ? ['dc-ap'] : ['dc-ap', kind]);
			unmount();
		}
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
