import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import Name from './Name.svelte';

describe('Name', () => {
	it('is a heading of level 2 named by the name', () => {
		render(Name, { name: 'Mox Ashgrin' });
		const heading = screen.getByRole('heading', { level: 2, name: 'Mox Ashgrin' });
		expect(heading.getAttribute('data-dc')).toBe('name');
	});

	it('takes the level and id it is given', () => {
		render(Name, { name: 'The Burrows', level: 1, id: 'record-name' });
		expect(screen.getByRole('heading', { level: 1, name: 'The Burrows' }).id).toBe('record-name');
	});

	it('writes its kicker inside the heading, a word apart from the name', () => {
		render(Name, { name: 'Mox Ashgrin', kicker: 'Edit' });
		const heading = screen.getByRole('heading', { name: 'Edit Mox Ashgrin' });
		expect(heading.querySelector('.dcg-kicker')?.textContent).toBe('Edit');
	});

	it('can take the focus, and is no Tab stop', () => {
		render(Name, { name: 'Mox Ashgrin' });
		const heading = screen.getByRole('heading');
		expect(heading.getAttribute('tabindex')).toBe('-1');
		heading.focus();
		expect(document.activeElement).toBe(heading);
	});

	it('passes data-* through and takes no class', () => {
		// @ts-expect-error the props are closed: the look comes from tokens
		render(Name, { name: 'A', 'data-testid': 'mine', class: 'theirs' });
		const heading = screen.getByRole('heading');
		expect(heading.getAttribute('data-testid')).toBe('mine');
		expect(heading.className).not.toContain('theirs');
	});
});
