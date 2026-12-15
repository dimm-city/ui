import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Panel from './Panel.svelte';

const text = (html: string) => createRawSnippet(() => ({ render: () => html }));
const body = text('<p>Inside.</p>');

describe('Panel', () => {
	it('is a section named by its title, a heading of level 2', () => {
		const { container } = render(Panel, { title: 'Rows that open', children: body });
		const region = screen.getByRole('region', { name: 'Rows that open' });
		expect(region.tagName).toBe('SECTION');
		expect(region.getAttribute('data-dc')).toBe('panel');
		expect(screen.getByRole('heading', { level: 2, name: 'Rows that open' })).toBeTruthy();
		expect(container.querySelector('.dcg-panel__body')?.textContent).toBe('Inside.');
	});

	it('takes the heading level it is given', () => {
		render(Panel, { title: 'Augs', level: 3, children: body });
		expect(screen.getByRole('heading', { level: 3, name: 'Augs' })).toBeTruthy();
	});

	it('reads its index and title as two words, and shows its meta', () => {
		render(Panel, { title: 'Abilities', index: '09', meta: '3 of 25', children: body });
		expect(screen.getByRole('heading', { name: '09 Abilities' })).toBeTruthy();
		expect(screen.getByText('3 of 25').className).toContain('dcg-panel__meta');
	});

	it('is plain unless lit, and its body has padding unless flush', () => {
		const plain = render(Panel, { title: 'A', children: body }).container;
		expect(plain.querySelector('.dcg-panel--lit')).toBeNull();
		expect(plain.querySelector('.dcg-panel__body--flush')).toBeNull();
		const lit = render(Panel, { title: 'B', lit: true, flush: true, children: body }).container;
		expect(lit.querySelector('.dcg-panel')?.classList).toContain('dcg-panel--lit');
		expect(lit.querySelector('.dcg-panel__body')?.classList).toContain('dcg-panel__body--flush');
	});

	it('draws its head and foot snippets where given, and nothing for them otherwise', () => {
		const bare = render(Panel, { title: 'A', children: body }).container;
		expect(bare.querySelector('footer, .dcg-panel__tools')).toBeNull();
		render(Panel, {
			title: 'Entry',
			children: body,
			head: text('<button type="button">Close</button>'),
			foot: text('<a href="/all">All characters</a>')
		});
		expect(screen.getByRole('button', { name: 'Close' }).closest('header')).toBeTruthy();
		expect(screen.getByRole('link', { name: 'All characters' }).closest('footer')).toBeTruthy();
	});

	it('with labelledby, is named by the heading inside, and its title is a label', () => {
		render(Panel, {
			title: 'Location',
			labelledby: 'record-name',
			children: text('<h1 id="record-name">The Burrows</h1>')
		});
		expect(screen.getByRole('region', { name: 'The Burrows' })).toBeTruthy();
		expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['The Burrows']);
		expect(screen.getByText('Location').tagName).toBe('P');
	});

	it('passes data-* through and takes no class', () => {
		// @ts-expect-error the props are closed: the look comes from tokens
		render(Panel, { title: 'A', children: body, 'data-testid': 'mine', class: 'theirs' });
		const region = screen.getByRole('region');
		expect(region.getAttribute('data-testid')).toBe('mine');
		expect(region.className).not.toContain('theirs');
	});
});
