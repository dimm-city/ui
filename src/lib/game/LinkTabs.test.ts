import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/svelte';
import LinkTabs from './LinkTabs.svelte';

describe('LinkTabs', () => {
	it('shows an item’s meta after its state’s mark, and in its name: a done step’s count', () => {
		const { container } = render(LinkTabs, {
			label: 'Parts',
			upright: true,
			items: [
				{ href: '#a', label: 'Abilities', index: '09', state: 'done', meta: '3 learned' },
				{ href: '#b', label: 'Sharing', index: '13', meta: 'Shared' }
			]
		});
		const metas = [...container.querySelectorAll('.dcg-linktab__meta')];
		expect(metas.map((meta) => meta.textContent)).toEqual(['3 learned', 'Shared']);
		expect(metas[0].previousElementSibling?.classList.contains('dcg-linktab__unseen')).toBe(true);
		expect(screen.getByRole('link', { name: '09 Abilities Filled in 3 learned' })).toBeTruthy();
	});

	it('a nav of links, never tabs, the current one aria-current="page"', () => {
		const { container } = render(LinkTabs, {
			label: 'Whose',
			current: '/c?mine=true',
			items: [
				{ href: '/c?mine=true', label: 'Yours' },
				{ href: '/c', label: 'All', 'data-sveltekit-reload': '' }
			]
		});
		const nav = screen.getByRole('navigation', { name: 'Whose' });
		expect(nav.getAttribute('data-dc')).toBe('link-tabs');
		expect(container.querySelector('[role="tab"]')).toBeNull();
		expect(screen.getByRole('link', { name: 'Yours' }).getAttribute('aria-current')).toBe('page');
		const all = screen.getByRole('link', { name: 'All' });
		expect(all.hasAttribute('aria-current')).toBe(false);
		expect(all.hasAttribute('data-sveltekit-reload')).toBe(true);
		expect(all.hasAttribute('data-dc-focus')).toBe(true);
	});

	it('upright: numbered steps with their states in marks and words, under their groups', () => {
		render(LinkTabs, {
			label: 'Parts',
			upright: true,
			current: '#b',
			items: [
				{ href: '#a', label: 'Name', index: '01', state: 'done', group: 'Who' },
				{
					href: '#b',
					label: 'Path',
					index: '02',
					state: 'error',
					stateLabel: 'To fix 1',
					group: 'Who'
				},
				{ href: '#c', label: 'Augs', index: '03', state: 'changed', group: 'Gear' },
				{
					href: '#d',
					label: 'Items',
					index: '04',
					state: 'warning',
					stateLabel: 'Check 2',
					group: 'Gear'
				}
			]
		});
		expect(screen.getByRole('link', { name: '01 Name Filled in' })).toBeTruthy();
		const path = screen.getByRole('link', { name: '02 Path To fix 1' });
		expect(path.getAttribute('aria-current')).toBe('step');
		expect(path.classList).toContain('dcg-linktab--error');
		expect(screen.getByRole('link', { name: '03 Augs Changed, not saved' })).toBeTruthy();
		const gear = screen.getByRole('list', { name: 'Gear' });
		expect(within(gear).getAllByRole('link')).toHaveLength(2);
		expect(screen.getByRole('list', { name: 'Who' }).classList).toContain('dcg-linktabs--upright');
		// The group's name is the list's, heard once: its line is hidden from a screen reader
		expect(screen.getByText('Gear').getAttribute('aria-hidden')).toBe('true');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(LinkTabs, {
			label: 'A',
			items: [{ href: '#', label: 'B' }],
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const nav = container.querySelector('[data-dc="link-tabs"]');
		expect(nav?.getAttribute('data-testid')).toBe('mine');
		expect(nav?.className).not.toContain('theirs');
	});
});
