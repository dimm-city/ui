import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import SpecialtyIntro from './SpecialtyIntro.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('SpecialtyIntro', () => {
	it('is a sheet with its name as a level 2 heading in the band, and its words', () => {
		const { container } = render(SpecialtyIntro, {
			title: 'Augmerc',
			children: html('<p>An Augmerc is muscle for hire.</p>')
		});
		expect(screen.getByRole('heading', { level: 2, name: 'Augmerc' })).toBeTruthy();
		expect(container.querySelector('[data-dc="specialty-intro"] [data-dc="sheet"]')).toBeTruthy();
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
		expect(container.querySelector('.dcg-intro__tagline')).toBeNull();
		unmount();
		const second = render(SpecialtyIntro, {
			title: 'Proxy',
			tagline: 'Faith, kept loud.',
			children: html('<p>Words</p>')
		});
		const body = second.container.querySelector('.dcg-intro__body')!;
		expect(body.firstElementChild?.textContent).toBe('Faith, kept loud.');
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
