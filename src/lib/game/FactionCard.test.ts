import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import FactionCard, { type FactionKind } from './FactionCard.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('FactionCard', () => {
	it('is a megacorp by default: a card named by its heading, with its badge word and its words', () => {
		const { container } = render(FactionCard, {
			title: 'Halcyon Reach Holdings',
			children: html('<p>They own the lights.</p>')
		});
		const card = container.querySelector('[data-dc="faction-card"]');
		expect(card?.classList).toContain('dcg-faction-card--megacorp');
		const heading = screen.getByRole('heading', { name: 'Halcyon Reach Holdings', level: 3 });
		expect(card?.getAttribute('aria-labelledby')).toBe(heading.id);
		expect(container.querySelector('.dcg-faction-card__kind')?.textContent).toBe('Megacorp');
		expect(screen.getByText('They own the lights.')).toBeTruthy();
	});

	it('says each kind in a word, as well as by its shape', () => {
		const words: Record<FactionKind, string> = {
			megacorp: 'Megacorp',
			cabal: 'Cabal',
			cult: 'Cult',
			enforcer: 'Enforcer'
		};
		for (const kind of Object.keys(words) as FactionKind[]) {
			const { container, unmount } = render(FactionCard, {
				title: 'A',
				kind,
				children: html('<p>A</p>')
			});
			expect(container.querySelector('.dcg-faction-card')?.classList).toContain(
				`dcg-faction-card--${kind}`
			);
			expect(container.querySelector('.dcg-faction-card__kind')?.textContent).toBe(words[kind]);
			expect(container.querySelector('.dcg-faction-card')?.getAttribute('style')).toContain(
				`--dcg-faction-${kind}-shape`
			);
			unmount();
		}
	});

	it('draws its tagline only when it has one, and takes the heading level it is given', () => {
		const { container, rerender } = render(FactionCard, {
			title: 'The Quiet Table',
			level: 4,
			children: html('<p>A</p>')
		});
		expect(container.querySelector('.dcg-faction-card__tagline')).toBeNull();
		expect(screen.getByRole('heading', { level: 4 })).toBeTruthy();
		rerender({ title: 'The Quiet Table', level: 4, tagline: 'Meets in a back booth.' });
		expect(container.querySelector('.dcg-faction-card__tagline')?.textContent).toBe(
			'Meets in a back booth.'
		);
	});

	it('hides its band from assistive technology', () => {
		const { container } = render(FactionCard, { title: 'A', children: html('<p>A</p>') });
		expect(container.querySelector('.dcg-faction-card__band')?.getAttribute('aria-hidden')).toBe(
			'true'
		);
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(FactionCard, {
			title: 'A',
			children: html('<p>A</p>'),
			'data-dc-specialty': 'augmerc',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const card = container.querySelector('[data-dc="faction-card"]');
		expect(card?.getAttribute('data-dc-specialty')).toBe('augmerc');
		expect(card?.className).not.toContain('theirs');
	});
});
