import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Section, { type SectionRegister } from './Section.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

const registers: SectionRegister[] = [
	'panel',
	'reference',
	'lore',
	'dm',
	'choose',
	'challenge',
	'slate',
	'shard'
];

describe('Section', () => {
	it('is a panel by default: a section named by its level 2 heading, with its words', () => {
		const { container } = render(Section, {
			title: 'Action Economy',
			children: html('<p>One Move and one Action.</p>')
		});
		const section = container.querySelector('[data-dc="section"]');
		expect(section?.tagName).toBe('SECTION');
		expect(section?.classList).toContain('dcg-section--panel');
		const heading = screen.getByRole('heading', { name: 'Action Economy', level: 2 });
		expect(section?.getAttribute('aria-labelledby')).toBe(heading.id);
		expect(screen.getByText('One Move and one Action.')).toBeTruthy();
		expect(container.querySelector('.dcg-section__label')).toBeNull();
	});

	it('draws each register with its own silhouette', () => {
		for (const register of registers) {
			const { container, unmount } = render(Section, {
				title: 'A',
				register,
				children: html('<p>A</p>')
			});
			const section = container.querySelector('.dcg-section');
			expect(section?.classList).toContain(`dcg-section--${register}`);
			expect(section?.getAttribute('style')).toContain(`--dcg-section-${register}-shape`);
			unmount();
		}
	});

	it('stamps the kicker word where a register has one, and a label takes its place', () => {
		const words: Partial<Record<SectionRegister, string>> = {
			slate: 'Binding',
			choose: 'Choose',
			dm: 'Dream Master'
		};
		for (const register of registers) {
			const { container, unmount } = render(Section, {
				title: 'A',
				register,
				children: html('<p>A</p>')
			});
			expect(container.querySelector('.dcg-section__label')?.textContent ?? undefined).toBe(
				words[register]
			);
			unmount();
		}
		const { container } = render(Section, {
			title: 'A',
			register: 'shard',
			label: 'Fiction',
			children: html('<p>A</p>')
		});
		expect(container.querySelector('.dcg-section__label')?.textContent).toBe('Fiction');
	});

	it('takes the heading level it is given', () => {
		render(Section, { title: 'A', level: 4, children: html('<p>A</p>') });
		expect(screen.getByRole('heading', { level: 4 })).toBeTruthy();
	});

	it('hides its rail from assistive technology', () => {
		const { container } = render(Section, { title: 'A', children: html('<p>A</p>') });
		expect(container.querySelector('.dcg-section__rail')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Section, {
			title: 'A',
			children: html('<p>A</p>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const section = container.querySelector('[data-dc="section"]');
		expect(section?.getAttribute('data-testid')).toBe('mine');
		expect(section?.className).not.toContain('theirs');
	});
});
