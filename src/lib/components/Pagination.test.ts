import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import Pagination from './Pagination.svelte';

const href = (page: number) => `/people?page=${page}`;

describe('Pagination', () => {
	it('is a nav that says where the reader is, with links to the pages before and after', () => {
		render(Pagination, { page: 2, pages: 7, href });
		const nav = screen.getByRole('navigation', { name: 'Pages' });
		expect(nav.getAttribute('data-dc')).toBe('pagination');
		expect(screen.getByRole('link', { name: 'Previous' }).getAttribute('href')).toBe(
			'/people?page=1'
		);
		expect(screen.getByRole('link', { name: 'Next' }).getAttribute('href')).toBe('/people?page=3');
		expect(nav.textContent).toContain('Page 2 of 7');
		// The status, then Previous, then Next: the order they are read and drawn in
		expect(nav.firstElementChild?.textContent).toBe('Page 2 of 7');
		expect(screen.getAllByRole('link').map((link) => link.textContent?.trim())).toEqual([
			'Previous',
			'Next'
		]);
	});

	it('keeps the link at an end of the list, disabled and without an address', () => {
		render(Pagination, { page: 1, pages: 3, href });
		const previous = screen.getByRole('link', { name: 'Previous' });
		expect(previous.getAttribute('aria-disabled')).toBe('true');
		expect(previous.hasAttribute('href')).toBe(false);
		expect(screen.getByRole('link', { name: 'Next' }).getAttribute('href')).toBe('/people?page=2');
	});

	it('disables Next on the last page', () => {
		render(Pagination, { page: 3, pages: 3, href });
		const next = screen.getByRole('link', { name: 'Next' });
		expect(next.getAttribute('aria-disabled')).toBe('true');
		expect(next.hasAttribute('href')).toBe(false);
		expect(screen.getByRole('link', { name: 'Previous' }).getAttribute('href')).toBe(
			'/people?page=2'
		);
	});

	it.each([0, 1])('draws nothing for a list of %i pages', (pages) => {
		const { container } = render(Pagination, { page: 1, pages, href });
		expect(container.querySelector('[data-dc="pagination"]')).toBeNull();
		expect(screen.queryByRole('navigation')).toBeNull();
	});

	it.each([
		[0, 'Page 1 of 4', '/people?page=2'],
		[-3, 'Page 1 of 4', '/people?page=2'],
		[2.9, 'Page 2 of 4', '/people?page=3'],
		[99, 'Page 4 of 4', undefined]
	])('reads the page %s as the nearest page of the list', (page, status, next) => {
		render(Pagination, { page, pages: 4, href });
		expect(screen.getByRole('navigation').textContent).toContain(status);
		expect(screen.getByRole('link', { name: 'Next' }).getAttribute('href') ?? undefined).toBe(next);
	});

	it('takes its words as props, and passes aria-* and data-* to the nav', () => {
		render(Pagination, {
			page: 2,
			pages: 5,
			href,
			label: 'Pages of people',
			previous: 'Earlier',
			next: 'Later',
			status: (page: number, pages: number) => `${page} / ${pages}`,
			'data-testid': 'people-pages',
			'aria-describedby': 'people-count'
		});
		const nav = screen.getByRole('navigation', { name: 'Pages of people' });
		expect(nav.getAttribute('data-testid')).toBe('people-pages');
		expect(nav.getAttribute('aria-describedby')).toBe('people-count');
		expect(screen.getByRole('link', { name: 'Earlier' })).toBeTruthy();
		expect(screen.getByRole('link', { name: 'Later' })).toBeTruthy();
		expect(nav.textContent).toContain('2 / 5');
	});

	it('takes no class: its type has none, and its own class stands', () => {
		// @ts-expect-error the props are closed: the look comes from tokens
		render(Pagination, { page: 2, pages: 5, href, class: 'mine' });
		expect(screen.getByRole('navigation').className).not.toContain('mine');
	});
});

describe('Pagination, compact', () => {
	it('is the status between two arrows, each a link named by its words', () => {
		render(Pagination, { page: 2, pages: 7, href, compact: true });
		const nav = screen.getByRole('navigation', { name: 'Pages' });
		expect(nav.getAttribute('data-dc')).toBe('pagination');
		const links = screen.getAllByRole('link');
		expect(links.map((link) => link.textContent?.trim())).toEqual(['Previous', 'Next']);
		expect(links.map((link) => link.getAttribute('href'))).toEqual([
			'/people?page=1',
			'/people?page=3'
		]);
		for (const link of links) expect(link.hasAttribute('data-dc-focus')).toBe(true);
		// Drawn in reading order: Previous, where the reader is, Next
		expect(nav.textContent?.replace(/\s+/g, ' ').trim()).toBe('Previous Page 2 / 7 Next');
	});

	it('draws no control that leads nowhere: at an end the arrow is a mark alone', () => {
		const { container } = render(Pagination, { page: 1, pages: 3, href, compact: true });
		expect(screen.getAllByRole('link').map((link) => link.textContent?.trim())).toEqual(['Next']);
		expect(container.querySelectorAll('[aria-disabled]').length).toBe(0);
		expect(container.querySelectorAll('.dc-pagination__mark').length).toBe(2);
		expect(screen.getByRole('navigation').textContent).toContain('Page 1 / 3');
	});

	it("says an end's quiet arrow in words for a screen reader, its own or the given ones", () => {
		const { container } = render(Pagination, { page: 1, pages: 3, href, compact: true });
		const none = container.querySelector('.dc-pagination__arrow--none');
		expect(none?.tagName).toBe('SPAN');
		expect(none?.textContent?.trim()).toBe('No page before this one');
		render(Pagination, {
			page: 3,
			pages: 3,
			href,
			compact: true,
			noNext: 'No part after this one'
		});
		expect(screen.getByText('No part after this one').closest('a')).toBeNull();
	});

	it('at the last page only Previous is a link', () => {
		render(Pagination, { page: 3, pages: 3, href, compact: true });
		expect(screen.getAllByRole('link').map((link) => link.textContent?.trim())).toEqual([
			'Previous'
		]);
	});

	it('takes its words as props, and draws nothing for one page', () => {
		render(Pagination, {
			page: 2,
			pages: 5,
			href,
			compact: true,
			previous: 'Earlier',
			next: 'Later',
			status: (page: number, pages: number) => `${page} of ${pages}`
		});
		expect(screen.getByRole('link', { name: 'Earlier' })).toBeTruthy();
		expect(screen.getByRole('link', { name: 'Later' })).toBeTruthy();
		expect(screen.getByRole('navigation').textContent).toContain('2 of 5');
		const one = render(Pagination, { page: 1, pages: 1, href, compact: true });
		expect(one.container.querySelector('nav')).toBeNull();
	});
});
