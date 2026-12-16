import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Panel from './Panel.svelte';

const text = (html: string) => createRawSnippet(() => ({ render: () => html }));
const body = text('<p>Inside.</p>');

describe('Panel', () => {
	it('draws `above` as a band of its head over the title’s, and is busy only when told', async () => {
		const { container, rerender } = render(Panel, {
			title: 'Abilities',
			index: '09',
			above: text('<span>Loadout · 12 of 13 filled in</span>'),
			children: body
		});
		const region = screen.getByRole('region', { name: '09 Abilities' });
		const [band, head] = [...region.children];
		expect(band.classList.contains('dcg-panel__above')).toBe(true);
		expect(band.textContent).toBe('Loadout · 12 of 13 filled in');
		expect(head.tagName).toBe('HEADER');
		expect(region.hasAttribute('aria-busy')).toBe(false);
		await rerender({ busy: true });
		expect(container.querySelector('section')?.getAttribute('aria-busy')).toBe('true');
	});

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

	it('says it is lit with data-dc-lit, for a caller to find it by: present only when lit', () => {
		const plain = render(Panel, { title: 'A', children: body }).container;
		expect(plain.querySelector('[data-dc="panel"]')?.hasAttribute('data-dc-lit')).toBe(false);
		const lit = render(Panel, { title: 'B', lit: true, children: body }).container;
		expect(lit.querySelector('[data-dc="panel"]')?.getAttribute('data-dc-lit')).toBe('');
	});

	it('is plain unless lit, and its body has padding unless flush', () => {
		const plain = render(Panel, { title: 'A', children: body }).container;
		expect(plain.querySelector('.dcg-panel--lit')).toBeNull();
		expect(plain.querySelector('.dcg-panel__body--flush')).toBeNull();
		const lit = render(Panel, { title: 'B', lit: true, flush: true, children: body }).container;
		expect(lit.querySelector('.dcg-panel')?.classList).toContain('dcg-panel--lit');
		expect(lit.querySelector('.dcg-panel__body')?.classList).toContain('dcg-panel__body--flush');
	});

	it('draws its tools, action and foot snippets where given, and nothing for them otherwise', () => {
		const bare = render(Panel, { title: 'A', children: body }).container;
		expect(bare.querySelector('footer, .dcg-panel__tools, .dcg-panel__action')).toBeNull();
		const { container } = render(Panel, {
			title: 'Entry',
			meta: '2 entries',
			children: body,
			tools: text('<a href="/ops">Edit in Ops</a>'),
			action: text('<button type="button">New entry</button>'),
			foot: text('<a href="/all">All characters</a>')
		});
		const head = container.querySelector('header');
		expect(screen.getByRole('link', { name: 'Edit in Ops' }).parentElement?.className).toContain(
			'dcg-panel__tools'
		);
		expect(screen.getByRole('button', { name: 'New entry' }).parentElement?.className).toContain(
			'dcg-panel__action'
		);
		// Title, tools, meta, action: the tools stand right after the title, the action at the end
		const names = (el?: Element | null) =>
			[...(el?.children ?? [])].map((child) => child.className.split(' ')[0]);
		expect(names(head)).toEqual(['dcg-panel__lead', 'dcg-panel__action']);
		expect(names(head?.querySelector('.dcg-panel__lead'))).toEqual([
			'dcg-panel__title',
			'dcg-panel__tools',
			'dcg-panel__meta'
		]);
		expect(screen.getByRole('link', { name: 'All characters' }).closest('footer')).toBeTruthy();
	});

	it('draws the tools place for an empty snippet, so a link that arrives later moves nothing', () => {
		const { container } = render(Panel, {
			title: 'On record',
			children: body,
			tools: text('<!---->')
		});
		expect(container.querySelector('.dcg-panel__tools')).toBeTruthy();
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

	it('with labelledby and no title, draws no title of its own: the heading inside is its only name', () => {
		const { container } = render(Panel, {
			labelledby: 'record-name',
			lit: true,
			children: text('<h1 id="record-name">The Burrows</h1>')
		});
		const region = screen.getByRole('region', { name: 'The Burrows' });
		expect(region.textContent?.trim()).toBe('The Burrows');
		expect(container.querySelector('.dcg-panel__head')).toBeNull();
	});

	it('with no title, still draws a head for its meta, tools or action', () => {
		const { container } = render(Panel, {
			labelledby: 'record-name',
			meta: '9 places',
			children: text('<h1 id="record-name">The Burrows</h1>')
		});
		expect(container.querySelector('.dcg-panel__title')).toBeNull();
		expect(container.querySelector('.dcg-panel__meta')?.textContent).toBe('9 places');
	});

	it('takes no title only with labelledby: else it would have no name', () => {
		// @ts-expect-error a panel without labelledby is named by its title
		render(Panel, { children: body });
		expect(screen.getByRole('region')).toBeTruthy();
	});

	it('region={false}: no landmark, still titled by its heading', () => {
		const { container } = render(Panel, { title: 'Ghost Step', region: false, children: body });
		expect(screen.queryByRole('region')).toBeNull();
		expect(screen.getByRole('heading', { level: 2, name: 'Ghost Step' })).toBeTruthy();
		const panel = container.querySelector('[data-dc="panel"]');
		expect(panel?.hasAttribute('aria-labelledby')).toBe(false);
		expect(panel?.hasAttribute('aria-label')).toBe(false);
	});

	it('id: its own element has it, and its name still comes from its title', () => {
		const { container } = render(Panel, { id: 'abilities', title: 'Abilities', children: body });
		const region = screen.getByRole('region', { name: 'Abilities' });
		expect(region.id).toBe('abilities');
		expect(container.querySelector('#abilities')).toBe(region);
		const quiet = render(Panel, {
			id: 'chains',
			title: 'Chains',
			region: false,
			children: body
		}).container.querySelector('[data-dc="panel"]');
		expect(quiet?.id).toBe('chains');
		expect(screen.getByRole('heading', { name: 'Chains' }).id).not.toBe('chains');
	});

	it('has no id of its own without one', () => {
		const { container } = render(Panel, { title: 'Ghost Step', children: body });
		expect(container.querySelector('[data-dc="panel"]')?.hasAttribute('id')).toBe(false);
	});

	it('is a region by default', () => {
		render(Panel, { title: 'Ghost Step', children: body });
		expect(screen.getByRole('region', { name: 'Ghost Step' })).toBeTruthy();
	});

	it('metaLive: its meta is a polite status, the same node as its words change', async () => {
		const { container, rerender } = render(Panel, {
			title: 'Characters',
			meta: '9 characters',
			metaLive: true,
			children: body
		});
		const status = screen.getByRole('status');
		expect(status.textContent).toBe('9 characters');
		await rerender({ title: 'Characters', meta: '3 characters', metaLive: true, children: body });
		expect(screen.getByRole('status')).toBe(status);
		expect(status.textContent).toBe('3 characters');
		await rerender({ title: 'Characters', meta: '', metaLive: true, children: body });
		expect(container.querySelector('.dcg-panel__meta')).toBe(status);
		await rerender({ title: 'Characters', meta: '1 character', metaLive: true, children: body });
		expect(screen.getByRole('status')).toBe(status);
	});

	it('without metaLive its meta is no status', () => {
		render(Panel, { title: 'Characters', meta: '9 characters', children: body });
		expect(screen.queryByRole('status')).toBeNull();
	});

	it('passes data-* through and takes no class', () => {
		// @ts-expect-error the props are closed: the look comes from tokens
		render(Panel, { title: 'A', children: body, 'data-testid': 'mine', class: 'theirs' });
		const region = screen.getByRole('region');
		expect(region.getAttribute('data-testid')).toBe('mine');
		expect(region.className).not.toContain('theirs');
	});
});
