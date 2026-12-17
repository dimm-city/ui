import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import ChoiceCard, { type ChoiceKind } from './ChoiceCard.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('ChoiceCard', () => {
	it('is a card named by its heading, with the kind said in a word before the title', () => {
		const { container } = render(ChoiceCard, {
			kind: 'flaw',
			title: 'Addictive Personality',
			children: html('<p>You chase instant gratification.</p>')
		});
		const card = container.querySelector('[data-dc="choice-card"]');
		const heading = screen.getByRole('heading', { level: 3 });
		expect(heading.textContent?.replace(/\s+/g, ' ').trim()).toBe('Flaw Addictive Personality');
		expect(card?.getAttribute('aria-labelledby')).toBe(heading.id);
		expect(screen.getByText('You chase instant gratification.')).toBeTruthy();
	});

	it('draws each kind with its own silhouette and word', () => {
		const words: Record<ChoiceKind, string> = { flaw: 'Flaw', ideal: 'Ideal', dream: 'Dream' };
		for (const kind of Object.keys(words) as ChoiceKind[]) {
			const { container, unmount } = render(ChoiceCard, {
				kind,
				title: 'A',
				children: html('<p>A</p>')
			});
			const card = container.querySelector('.dcg-choice-card');
			expect(card?.classList).toContain(`dcg-choice-card--${kind}`);
			expect(card?.getAttribute('style')).toContain(`--dcg-choice-${kind}-shape`);
			expect(container.querySelector('.dcg-choice-card__kind')?.textContent).toBe(words[kind]);
			// Only a dream has the double edge
			expect(container.querySelectorAll('.dcg-choice-card__ring')).toHaveLength(
				kind === 'dream' ? 2 : 0
			);
			unmount();
		}
	});

	it('takes the heading level it is given', () => {
		render(ChoiceCard, {
			kind: 'ideal',
			title: 'Honor',
			level: 5,
			children: html('<p>A</p>')
		});
		expect(screen.getByRole('heading', { level: 5 })).toBeTruthy();
	});

	it('hides its decoration from assistive technology', () => {
		const { container } = render(ChoiceCard, {
			kind: 'dream',
			title: 'A',
			children: html('<p>A</p>')
		});
		const decor = container.querySelectorAll('.dcg-choice-card__band, .dcg-choice-card__ring');
		expect(decor.length).toBeGreaterThan(0);
		for (const d of decor) expect(d.getAttribute('aria-hidden')).toBe('true');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(ChoiceCard, {
			kind: 'flaw',
			title: 'A',
			children: html('<p>A</p>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const card = container.querySelector('[data-dc="choice-card"]');
		expect(card?.getAttribute('data-testid')).toBe('mine');
		expect(card?.className).not.toContain('theirs');
	});
});
