import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Pips from './Pips.svelte';

const words = (t: string) => createRawSnippet(() => ({ render: () => `<span>${t}</span>` }));
const states = (root: Element) =>
	[...root.querySelectorAll('.dcg-pips > i')].map((pip) =>
		['is-on', 'is-first', 'is-over'].filter((c) => pip.classList.contains(c)).join(' ')
	);

describe('Pips', () => {
	it('a pip for each of max, the first value of them lit, beside the count in words', () => {
		const { container } = render(Pips, { value: 2, max: 4, children: words('2 of 4 spent') });
		const count = container.querySelector('[data-dc="pips"]');
		expect(count?.classList).toContain('dcg-count');
		expect(count?.querySelector('.dcg-pips')?.getAttribute('aria-hidden')).toBe('true');
		expect(states(container)).toEqual(['is-on', 'is-on', '', '']);
		expect(screen.getByText('2 of 4 spent')).toBeTruthy();
	});

	it('past the budget: each pip over it, the first after a gap; warning in its tone', () => {
		const { container } = render(Pips, { value: 5, max: 3, tone: 'warning' });
		expect(states(container)).toEqual(['is-on', 'is-on', 'is-on', 'is-first is-over', 'is-over']);
		expect(container.querySelector('.dcg-pips')?.classList).toContain('dcg-pips--warning');
	});

	it('first: a gap before each group', () => {
		const { container } = render(Pips, { value: 1, max: 4, first: [2] });
		expect(states(container)).toEqual(['is-on', '', 'is-first', '']);
		// Without words it is the piece itself
		expect(container.querySelector('.dcg-pips')?.getAttribute('data-dc')).toBe('pips');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Pips, {
			value: 1,
			max: 2,
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const pips = container.querySelector('[data-dc="pips"]');
		expect(pips?.getAttribute('data-testid')).toBe('mine');
		expect(pips?.className).not.toContain('theirs');
	});
});
