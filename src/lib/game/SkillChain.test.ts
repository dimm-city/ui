import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import SkillChain from './SkillChain.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('SkillChain', () => {
	it('is a shell with a heading of level 3 for its title, and the code before it', () => {
		const { container } = render(SkillChain, { title: 'Example Path', code: 'AM-1' });
		const heading = screen.getByRole('heading', { level: 3 });
		expect(heading.textContent).toContain('AM-1');
		expect(heading.textContent).toContain('Example Path');
		expect(heading.className).toBe('dc-spray');
		expect(heading.querySelector('.dc-path-sticker')?.textContent).toBe('AM-1');
		expect(container.querySelector('.dc-learning-path.dc-path-block > .dc-path-shell > h3')).toBe(
			heading
		);
	});

	it('takes the heading level it is given', () => {
		render(SkillChain, { title: 'Example Path', level: 2 });
		expect(screen.getByRole('heading', { level: 2, name: 'Example Path' })).toBeTruthy();
	});

	it('draws its steps as a numbered ordered list, in order', () => {
		render(SkillChain, { title: 'Path', steps: ['Gut Sense', 'Quick Fix', 'Stealth Camp Shroud'] });
		const items = screen.getAllByRole('listitem');
		expect(items.map((li) => li.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
			'1 Gut Sense',
			'2 Quick Fix',
			'3 Stealth Camp Shroud'
		]);
		expect(items[0].closest('ol')).toBeTruthy();
	});

	it('draws no list without steps, and no intro without one', () => {
		const { container } = render(SkillChain, { title: 'Path' });
		expect(container.querySelector('ol, .dc-intro')).toBeNull();
	});

	it('shows its intro, the chain and its children on the shell, then the skills under it', () => {
		const { container } = render(SkillChain, {
			// `intro` is also a Svelte option's name, so the props go under `props`
			props: {
				title: 'Path',
				intro: 'Fair fights are for nice mercs who lose.',
				steps: ['Dirty Work'],
				children: html("<p>The path's own text</p>"),
				skills: html('<div class="dc-skill-card">The skill cards</div>')
			}
		});
		expect(screen.getByText('Fair fights are for nice mercs who lose.')).toBeTruthy();
		const root = container.querySelector('[data-dc="skill-chain"]')!;
		const shell = [...root.querySelector('.dc-path-shell')!.children].map(
			(el) => el.className || el.tagName
		);
		expect(shell).toEqual(['dc-spray', 'dc-intro', 'dc-stickers', 'P']);
		// As the plugin sets them: the skill cards stand under the shell, not on it
		expect([...root.children].map((el) => el.className)).toEqual([
			'dc-path-shell',
			'dc-skill-card'
		]);
	});

	it('passes data-* attributes through and keeps its props closed', () => {
		const { container } = render(SkillChain, {
			title: 'Path',
			'data-dc-specialty': 'augmerc',
			'data-test': 'one'
		});
		const root = container.querySelector('[data-dc="skill-chain"]');
		expect(root?.getAttribute('data-dc-specialty')).toBe('augmerc');
		expect(root?.getAttribute('data-test')).toBe('one');
		// @ts-expect-error a chain takes no class
		render(SkillChain, { title: 'A', class: 'x' });
		// @ts-expect-error a chain takes no style
		render(SkillChain, { title: 'A', style: 'color: red' });
	});
});
