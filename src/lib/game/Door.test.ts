import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Door from './Door.svelte';
import Doors from './Doors.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));
/** The name a screen reader hears, its stops each followed by one space */
const heard = (words: string) => (name: string) =>
	name.replace(/\s*([,:.])\s*/g, '$1 ').trim() === words;

describe('Door', () => {
	it('a link in a list item: its title, each line of its counts apart, what it says', () => {
		const { container } = render(Door, {
			href: '/op/locations',
			title: 'Locations',
			meta: ['42 rows', '3 drafts'],
			says: 'Places in a world.',
			children: html('<svg data-glyph></svg>')
		});
		const door = screen.getByRole('link', {
			name: heard('Locations: 42 rows, 3 drafts. Places in a world.')
		});
		expect(door.closest('li')).toBeTruthy();
		expect(door.getAttribute('data-dc')).toBe('door');
		expect(door.hasAttribute('data-dc-focus')).toBe(true);
		expect(container.querySelectorAll('.dcg-door__meta > span')).toHaveLength(2);
		expect(container.querySelector('.dcg-door__glyph')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('a count alone is one line', () => {
		render(Door, { href: '#', title: 'Gear', meta: '12 rows' });
		expect(screen.getByRole('link', { name: heard('Gear: 12 rows') })).toBeTruthy();
	});

	it('passes data-* through and takes no class', () => {
		render(Door, {
			href: '#',
			title: 'A',
			'data-sveltekit-reload': '',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const door = screen.getByRole('link');
		expect(door.hasAttribute('data-sveltekit-reload')).toBe(true);
		expect(door.className).not.toContain('theirs');
	});
});

describe('Doors', () => {
	it('a list of doors; with a label, a group under a heading that names the list', () => {
		render(Doors, { label: 'World', level: 2, children: html('<li><a href="#">Places</a></li>') });
		expect(screen.getByRole('heading', { level: 2, name: 'World' })).toBeTruthy();
		expect(screen.getByRole('list', { name: 'World' }).classList).toContain('dcg-doors');
	});

	it('without a label, the list alone; data-* through and no class', () => {
		const { container } = render(Doors, {
			children: html('<li>A</li>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const doors = container.querySelector('ul[data-dc="doors"]');
		expect(doors?.getAttribute('data-testid')).toBe('mine');
		expect(doors?.className).not.toContain('theirs');
		expect(container.querySelector('h3')).toBeNull();
	});
});
