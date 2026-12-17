import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import SpecialtyIntro from './SpecialtyIntro.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('SpecialtyIntro', () => {
	it("is the plugin's dc-specialty-intro, its name a level 2 heading, and its words", () => {
		const { container } = render(SpecialtyIntro, {
			title: 'Augmerc',
			children: html('<p>An Augmerc is muscle for hire.</p>')
		});
		expect(screen.getByRole('heading', { level: 2, name: 'Augmerc' })).toBeTruthy();
		expect(container.querySelector('[data-dc="specialty-intro"]')?.className).toBe(
			'dc-specialty-intro'
		);
		expect(screen.getByText('An Augmerc is muscle for hire.')).toBeTruthy();
	});

	it('takes the heading level it is given', () => {
		render(SpecialtyIntro, { title: 'Proxy', level: 3, children: html('<p>A</p>') });
		expect(screen.getByRole('heading', { level: 3, name: 'Proxy' })).toBeTruthy();
	});

	it('shows its tagline only when it has one, before the words', () => {
		const { container, unmount } = render(SpecialtyIntro, {
			title: 'Proxy',
			children: html('<p>Words</p>')
		});
		expect(container.querySelector('blockquote')).toBeNull();
		unmount();
		const second = render(SpecialtyIntro, {
			title: 'Proxy',
			tagline: 'Faith, kept loud.',
			children: html('<p>Words</p>')
		});
		const root = second.container.querySelector('[data-dc="specialty-intro"]')!;
		expect([...root.children].map((el) => el.tagName)).toEqual(['H2', 'BLOCKQUOTE', 'P']);
		expect(root.querySelector('blockquote')?.textContent).toBe('Faith, kept loud.');
	});

	it('passes data-* attributes through and keeps its props closed', () => {
		const { container } = render(SpecialtyIntro, {
			title: 'A',
			children: html('<p>A</p>'),
			'data-dc-specialty': 'proxy'
		});
		expect(
			container.querySelector('[data-dc="specialty-intro"]')?.getAttribute('data-dc-specialty')
		).toBe('proxy');
		// @ts-expect-error an intro takes no class
		render(SpecialtyIntro, { title: 'A', children: html('<p>A</p>'), class: 'x' });
		// @ts-expect-error an intro takes no style
		render(SpecialtyIntro, { title: 'A', children: html('<p>A</p>'), style: 'color: red' });
	});
});
