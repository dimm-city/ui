import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import Outcomes from './Outcomes.svelte';

const ladder = [
	{ kind: 'crit', text: 'You do it, and the moment breaks your way.' },
	{ kind: 'hit', text: 'You do it. Clean.' },
	{ kind: 'mixed', text: 'You succeed, but it costs you.' },
	{ kind: 'miss', text: "You don't get what you wanted." },
	{ kind: 'fail', text: 'It goes bad, and then worse.' }
] as const;

describe('Outcomes', () => {
	it("is five bands in the plugin's rows, each with its name, its roll and its words", () => {
		const { container } = render(Outcomes, { outcomes: [...ladder] });
		const bands = container.querySelectorAll('.dc-outcomes > .dc-outcome-row');
		expect(bands).toHaveLength(5);
		// The name comes first in the source, as the plugin writes it; CSS sets the roll above it
		const keys = [...bands].map((b) => b.querySelector('.dc-outcome-key')?.textContent?.trim());
		expect(keys.map((k) => k?.replace(/\s+/g, ' '))).toEqual([
			'Triumph 20',
			'Success 11–19',
			'Hard Choice 6–10',
			'Failure 2–5',
			'Catastrophe 1'
		]);
		expect(screen.getByText('It goes bad, and then worse.')).toBeTruthy();
	});

	it("gives each kind the plugin's class, on the row and its key", () => {
		const { container } = render(Outcomes, { outcomes: [...ladder] });
		for (const o of ladder) {
			expect(container.querySelector(`.dc-outcome-row.${o.kind} > .tier-${o.kind}`)).toBeTruthy();
		}
	});

	it('takes a roll and a name of its own', () => {
		render(Outcomes, {
			outcomes: [{ kind: 'hit', roll: '4–6', label: 'Hit', text: 'It lands.' }]
		});
		expect(screen.getByText('4–6')).toBeTruthy();
		expect(screen.getByText('Hit')).toBeTruthy();
	});

	it('heads the bands with a heading at its level, which names the group', () => {
		render(Outcomes, { outcomes: [...ladder], title: 'Hacking', level: 4 });
		const heading = screen.getByRole('heading', { level: 4, name: 'Hacking' });
		expect(heading.className).toBe('dc-outcomes-label');
		expect(screen.getByRole('group', { name: 'Hacking' })).toBeTruthy();
	});

	it('is headed "Outcomes" at level 3 by default', () => {
		render(Outcomes, { outcomes: [...ladder] });
		expect(screen.getByRole('heading', { level: 3, name: 'Outcomes' })).toBeTruthy();
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Outcomes, {
			outcomes: [...ladder],
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const root = container.querySelector('[data-dc="outcomes"]');
		expect(root?.getAttribute('data-testid')).toBe('mine');
		expect(root?.className).not.toContain('theirs');
	});
});
