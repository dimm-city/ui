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
		expect(heading.querySelector('.dcg-chain__code')?.textContent).toBe('AM-1');
		expect(container.querySelector('[data-dc="skill-chain"] [data-dc="sheet"]')).toBeTruthy();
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
		expect(container.querySelector('ol, .dcg-chain__intro')).toBeNull();
	});

	it('shows its intro line and its children under the chain', () => {
		const { container } = render(SkillChain, {
			// `intro` is also a Svelte option's name, so the props go under `props`
			props: {
				title: 'Path',
				intro: 'Fair fights are for nice mercs who lose.',
				steps: ['Dirty Work'],
				children: html('<p>The skill cards</p>')
			}
		});
		expect(screen.getByText('Fair fights are for nice mercs who lose.')).toBeTruthy();
		const order = [...container.querySelectorAll('.dcg-chain__intro, ol, .dcg-chain__skills')].map(
			(el) => el.tagName + (el.className.includes('skills') ? 'S' : '')
		);
		expect(order).toEqual(['P', 'OL', 'DIVS']);
		expect(screen.getByText('The skill cards')).toBeTruthy();
	});

	it("takes its shape and line from the specialty, with the sheet's own as fallback", () => {
		const { container } = render(SkillChain, { title: 'Path' });
		const style = container.querySelector<HTMLElement>('.dcg-sheet')!.style;
		expect(style.getPropertyValue('--dcg-sheet-shape')).toBe('var(--dcg-spec-shell-shape, none)');
		expect(style.getPropertyValue('--dcg-sheet-line-color')).toBe(
			'var(--dcg-spec-line, var(--dcg-sheet-line))'
		);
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
