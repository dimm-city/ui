import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import SpecialtyCard from './SpecialtyCard.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('SpecialtyCard', () => {
	it('is a sheet with its name as a level 3 heading in the band, and its summary', () => {
		const { container } = render(SpecialtyCard, {
			title: 'Augmerc',
			children: html('<p>Heavily armed and wired for war.</p>')
		});
		expect(screen.getByRole('heading', { level: 3, name: 'Augmerc' })).toBeTruthy();
		expect(container.querySelector('[data-dc="specialty-card"] [data-dc="sheet"]')).toBeTruthy();
		expect(screen.getByText('Heavily armed and wired for war.')).toBeTruthy();
	});

	it('takes the heading level it is given', () => {
		render(SpecialtyCard, { title: 'Proxy', level: 4, children: html('<p>A</p>') });
		expect(screen.getByRole('heading', { level: 4, name: 'Proxy' })).toBeTruthy();
	});

	it('shows its tagline and its portrait only when it has them', () => {
		const { container, unmount } = render(SpecialtyCard, {
			title: 'Proxy',
			children: html('<p>A</p>')
		});
		expect(container.querySelector('.dcg-speccard__tagline, .dcg-speccard__portrait')).toBeNull();
		unmount();
		const second = render(SpecialtyCard, {
			title: 'Proxy',
			tagline: 'Faith Broker',
			portrait: html('<img src="x.png" alt="A proxy in a long coat" />'),
			children: html('<p>A</p>')
		});
		expect(second.container.querySelector('.dcg-speccard__tagline')?.textContent).toBe(
			'Faith Broker'
		);
		expect(screen.getByAltText('A proxy in a long coat')).toBeTruthy();
	});

	it('passes data-* attributes through and keeps its props closed', () => {
		const { container } = render(SpecialtyCard, {
			title: 'A',
			children: html('<p>A</p>'),
			'data-dc-specialty': 'dualist'
		});
		expect(
			container.querySelector('[data-dc="specialty-card"]')?.getAttribute('data-dc-specialty')
		).toBe('dualist');
		// @ts-expect-error a card takes no class
		render(SpecialtyCard, { title: 'A', children: html('<p>A</p>'), class: 'x' });
		// @ts-expect-error a card takes no style
		render(SpecialtyCard, { title: 'A', children: html('<p>A</p>'), style: 'color: red' });
	});
});
