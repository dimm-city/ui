import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Section, { type SectionKind } from './Section.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

const kinds: SectionKind[] = [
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
		expect(section?.className).toBe('section dc-section-panel');
		const heading = screen.getByRole('heading', { name: 'Action Economy', level: 2 });
		expect(section?.getAttribute('aria-labelledby')).toBe(heading.id);
		expect(screen.getByText('One Move and one Action.')).toBeTruthy();
		expect(container.querySelector('.dc-section-label')).toBeNull();
	});

	it('wears each kind as the plugin writes it: a section, or a slate or shard block', () => {
		const classes: Record<SectionKind, string> = {
			panel: 'section dc-section-panel',
			reference: 'section dc-section-panel dc-section-reference',
			lore: 'section dc-section-panel dc-section-lore',
			dm: 'section dc-section-panel dc-section-dm',
			choose: 'section dc-section-panel dc-section-choose',
			challenge: 'section dc-section-panel dc-section-challenge',
			slate: 'dc-block dc-slate',
			shard: 'dc-block dc-shard'
		};
		for (const kind of kinds) {
			const { container, unmount } = render(Section, {
				title: 'A',
				kind,
				children: html('<p>A</p>')
			});
			expect(container.querySelector('[data-dc="section"]')?.className).toBe(classes[kind]);
			const heading = container.querySelector('h2');
			expect(heading?.className).toBe(kind === 'slate' || kind === 'shard' ? 'dc-block-title' : '');
			unmount();
		}
	});

	it('stamps the kicker word where a kind has one, and a label takes its place', () => {
		const words: Partial<Record<SectionKind, string>> = {
			slate: 'Binding',
			choose: 'Choose',
			dm: 'Dream Master'
		};
		for (const kind of kinds) {
			const { container, unmount } = render(Section, {
				title: 'A',
				kind,
				children: html('<p>A</p>')
			});
			expect(container.querySelector('.dc-section-label')?.textContent ?? undefined).toBe(
				words[kind]
			);
			unmount();
		}
		const { container } = render(Section, {
			title: 'A',
			kind: 'shard',
			label: 'Fiction',
			children: html('<p>A</p>')
		});
		expect(container.querySelector('.dc-section-label')?.textContent).toBe('Fiction');
	});

	it('takes the heading level it is given', () => {
		render(Section, { title: 'A', level: 4, children: html('<p>A</p>') });
		expect(screen.getByRole('heading', { level: 4 })).toBeTruthy();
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
