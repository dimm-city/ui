import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Skill from './Skill.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Skill', () => {
	it('is a tab with the name as a level 4 heading, over a body with the words', () => {
		const { container } = render(Skill, {
			title: 'Dirty Work',
			children: html('<p>Once per round, exploit a target in reach.</p>')
		});
		expect(screen.getByRole('heading', { level: 4, name: 'Dirty Work' })).toBeTruthy();
		const card = container.querySelector('[data-dc="skill"]');
		// The plugin's skill card: a tab over the body, the words in its inner
		expect(card?.className).toBe('dc-skill-card');
		expect(card?.querySelector(':scope > .dc-card-tab > .dc-tab-title')?.textContent).toBe(
			'Dirty Work'
		);
		expect(card?.querySelector(':scope > .dc-card-body > .dc-card-inner')?.textContent).toContain(
			'Once per round'
		);
		expect(card?.querySelector('.dc-tab-tier')).toBeNull();
		expect(card?.querySelector('.dc-flavor')).toBeNull();
		expect(card?.querySelector('.dc-kicker')).toBeNull();
	});

	it('takes the heading level it is given', () => {
		render(Skill, { title: 'Gut Sense', level: 2, children: html('<p>A</p>') });
		expect(screen.getByRole('heading', { level: 2, name: 'Gut Sense' })).toBeTruthy();
	});

	it('shows its tier, flavor and kicker where they are given', () => {
		const { container } = render(Skill, {
			title: 'Borrowed Mercy',
			tier: 'Tier 2',
			flavor: 'For a moment, suffering looks elsewhere.',
			kicker: 'Mercy is a loan.',
			children: html('<p>You invoke your devotion.</p>')
		});
		expect(container.querySelector('.dc-tab-tier')?.textContent).toBe('Tier 2');
		expect(container.querySelector('.dc-flavor')?.textContent).toBe(
			'For a moment, suffering looks elsewhere.'
		);
		expect(container.querySelector('.dc-kicker')?.textContent).toBe('Mercy is a loan.');
	});

	it('takes its specialty through data-* and keeps its closed props', () => {
		const { container } = render(Skill, {
			title: 'Feralmorph',
			children: html('<p>A</p>'),
			'data-dc-specialty': 'gutterdruid',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const card = container.querySelector('[data-dc="skill"]');
		expect(card?.getAttribute('data-dc-specialty')).toBe('gutterdruid');
		expect(card?.className).not.toContain('theirs');
	});
});
