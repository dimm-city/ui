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
	it('is an ordered list of five bands, each with its roll, its name and its words', () => {
		const { container } = render(Outcomes, { outcomes: [...ladder] });
		const bands = container.querySelectorAll('li');
		expect(bands).toHaveLength(5);
		const keys = [...bands].map((b) => b.querySelector('.dcg-outcomes__key')?.textContent?.trim());
		expect(keys.map((k) => k?.replace(/\s+/g, ' '))).toEqual([
			'20 Triumph',
			'11–19 Success',
			'6–10 Hard Choice',
			'2–5 Failure',
			'1 Catastrophe'
		]);
		expect(screen.getByText('It goes bad, and then worse.')).toBeTruthy();
	});

	it('gives each kind its own class', () => {
		const { container } = render(Outcomes, { outcomes: [...ladder] });
		for (const o of ladder) {
			expect(container.querySelector(`.dcg-outcomes__band--${o.kind}`)).toBeTruthy();
		}
	});

	it('takes a roll and a name of its own', () => {
		render(Outcomes, {
			outcomes: [{ kind: 'hit', roll: '4–6', label: 'Hit', text: 'It lands.' }]
		});
		expect(screen.getByText('4–6')).toBeTruthy();
		expect(screen.getByText('Hit')).toBeTruthy();
	});

	it('heads the list with a heading at its level, named by it', () => {
		render(Outcomes, { outcomes: [...ladder], title: 'Hacking', level: 4 });
		const heading = screen.getByRole('heading', { level: 4, name: 'Hacking' });
		expect(screen.getByRole('list').getAttribute('aria-labelledby')).toBe(heading.id);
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
