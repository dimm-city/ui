import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Plate from './Plate.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Plate', () => {
	it('names the panel round it by its own heading (`id`), with no second copy of the name', () => {
		const panel = document.body.appendChild(document.createElement('section'));
		panel.setAttribute('aria-labelledby', 'sheet-name');
		render(Plate, { target: panel, props: { name: 'Mox Ashgrin', id: 'sheet-name' } });
		expect(screen.getByRole('region', { name: 'Mox Ashgrin' })).toBe(panel);
		expect(screen.getByRole('heading', { level: 1, name: 'Mox Ashgrin' }).id).toBe('sheet-name');
		expect(panel.textContent?.match(/Mox Ashgrin/g)).toHaveLength(1);
		panel.remove();
	});

	it('panel: the plate is one lit region named by its name heading, with no other title, and what follows it inside', () => {
		const { container } = render(Plate, {
			name: 'Mox Ashgrin',
			kicker: "Rook Mallow's character",
			panel: true,
			children: createRawSnippet(() => ({ render: () => '<p>Delete</p>' }))
		});
		const region = screen.getByRole('region', { name: "Rook Mallow's character Mox Ashgrin" });
		expect(screen.getAllByRole('region')).toHaveLength(1);
		expect(region.hasAttribute('data-dc-lit')).toBe(true);
		expect(region.querySelector('.dcg-panel__head')).toBeNull();
		expect(region.textContent?.match(/Mox Ashgrin/g)).toHaveLength(1);
		expect(region.lastElementChild?.textContent).toContain('Delete');
		expect(container.querySelectorAll('[data-dc="plate"]')).toHaveLength(1);
	});

	it('panel with an id: the heading keeps it, and names the region', () => {
		render(Plate, { name: 'Mox Ashgrin', id: 'sheet-name', panel: true });
		const region = screen.getByRole('region');
		expect(region.getAttribute('aria-labelledby')).toBe('sheet-name');
		expect(screen.getByRole('heading', { level: 1 }).id).toBe('sheet-name');
	});

	it('the picture, the name as the screen heading with whose it is, a line, chips, actions', () => {
		const { container } = render(Plate, {
			name: 'Mox Ashgrin',
			kicker: "Rook Mallow's character",
			picture: { src: '/p/full.webp', alt: 'A grey rabbit in a cyan visor' },
			line: 'Sporos · Wirephreak',
			chips: [{ label: 'Yours' }, { label: 'Shared', tone: 'info' }],
			actions: html('<a href="/edit">Edit</a>')
		});
		expect(container.querySelector('[data-dc="plate"]')).toBeTruthy();
		expect(
			screen.getByRole('heading', { level: 1, name: "Rook Mallow's character Mox Ashgrin" })
		).toBeTruthy();
		expect(screen.getByRole('img', { name: 'A grey rabbit in a cyan visor' })).toBeTruthy();
		expect(container.querySelector('.dcg-plate__line')?.textContent).toBe('Sporos · Wirephreak');
		expect(screen.getAllByRole('listitem').map((li) => li.textContent?.trim())).toEqual([
			'Yours',
			'Shared'
		]);
		expect(container.querySelector('.dcg-plate__actions a')?.getAttribute('href')).toBe('/edit');
	});

	it("operator: words in the chips' place, never Yours; no picture, the glyph", () => {
		const { container } = render(Plate, {
			name: 'Mox Ashgrin',
			level: 2,
			chips: [{ label: 'Yours' }],
			operator: 'Seen as an operator'
		});
		expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
		expect(container.textContent).not.toContain('Yours');
		expect(container.querySelector('.dcg-plate__operator')?.textContent).toBe(
			'Seen as an operator'
		);
		expect(container.querySelector('.dcg-portrait--empty')).toBeTruthy();
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Plate, {
			name: 'A',
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const plate = container.querySelector('[data-dc="plate"]');
		expect(plate?.getAttribute('data-testid')).toBe('mine');
		expect(plate?.className).not.toContain('theirs');
	});
});
