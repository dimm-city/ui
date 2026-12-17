import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import ChoiceCard, { type ChoiceKind } from './ChoiceCard.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('ChoiceCard', () => {
	it("is a card named by its heading, in the plugin's choice section", () => {
		const { container } = render(ChoiceCard, {
			kind: 'flaw',
			title: 'Addictive Personality',
			children: html('<p>You chase instant gratification.</p>')
		});
		const card = container.querySelector('[data-dc="choice-card"] > article.dc-card');
		const heading = screen.getByRole('heading', { level: 3 });
		expect(heading.className).toBe('dc-card-heading');
		expect(heading.textContent?.trim()).toBe('Addictive Personality');
		expect(card?.getAttribute('aria-labelledby')).toBe(heading.id);
		expect(card?.querySelector('.dc-card-body')?.textContent).toBe(
			'You chase instant gratification.'
		);
	});

	it("wears each kind as the plugin's section (its word is drawn by game/book.css)", () => {
		const sections: Record<ChoiceKind, string> = {
			flaw: 'dc-flaws',
			ideal: 'dc-ideals',
			dream: 'dc-dreams'
		};
		for (const kind of Object.keys(sections) as ChoiceKind[]) {
			const { container, unmount } = render(ChoiceCard, {
				kind,
				title: 'A',
				children: html('<p>A</p>')
			});
			expect(container.querySelector('[data-dc="choice-card"]')?.className).toBe(
				`section dc-section-panel dc-section-choose ${sections[kind]}`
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
