import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { on } from 'svelte/events';
import QuietLink, { type QuietLinkProps } from './QuietLink.svelte';

const words = (t: string) => createRawSnippet(() => ({ render: () => `<span>${t}</span>` }));

describe('QuietLink', () => {
	it('with an href is a link, a focus host', () => {
		render(QuietLink, { href: '/characters', children: words('All characters') });
		const link = screen.getByRole('link', { name: 'All characters' });
		expect(link.getAttribute('href')).toBe('/characters');
		expect(link.getAttribute('data-dc')).toBe('quiet-link');
		expect(link.hasAttribute('data-dc-focus')).toBe(true);
	});

	it('without one is a submit button with the name and value it sends', () => {
		render(QuietLink, { name: 'action', value: 'publish', children: words('Publish') });
		const button = screen.getByRole('button', { name: 'Publish' });
		expect(button.getAttribute('type')).toBe('submit');
		expect(button.getAttribute('name')).toBe('action');
		expect(button.getAttribute('value')).toBe('publish');
	});

	it('a button belongs to the form `form` names, and to its own without it', () => {
		render(QuietLink, {
			form: 'bench-state',
			name: 'action',
			value: 'publish',
			children: words('Publish')
		});
		expect(screen.getByRole('button', { name: 'Publish' }).getAttribute('form')).toBe(
			'bench-state'
		);
		render(QuietLink, { type: 'button', children: words('Cancel') });
		expect(screen.getByRole('button', { name: 'Cancel' }).hasAttribute('form')).toBe(false);
	});

	it('a link takes no form: a type error, and nothing drawn', () => {
		// @ts-expect-error a link belongs to no form
		render(QuietLink, { href: '/characters', form: 'bench-state', children: words('All') });
		expect(screen.getByRole('link', { name: 'All' }).hasAttribute('form')).toBe(false);
	});

	it('danger: the octagon before its word, hidden from a screen reader', () => {
		render(QuietLink, {
			tone: 'danger',
			name: 'action',
			value: 'delete',
			children: words('Delete')
		});
		const button = screen.getByRole('button', { name: 'Delete' });
		expect(button.classList).toContain('dcg-quiet-link--danger');
		expect(button.firstElementChild?.tagName.toLowerCase()).toBe('svg');
		expect(button.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
	});

	it('out: the out mark, and its words for a screen reader', () => {
		render(QuietLink, {
			href: '/districts/market',
			out: true,
			outLabel: 'on the website',
			'data-sveltekit-reload': '',
			children: words('Market District')
		});
		const link = screen.getByRole('link', { name: 'Market District on the website' });
		expect(link.hasAttribute('data-sveltekit-reload')).toBe(true);
		expect(link.querySelector('.dcg-quiet-link__out')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('glyph: before the words, outside them, so a Panel can show it alone', () => {
		render(QuietLink, {
			href: '/ops/locations',
			glyph: createRawSnippet(() => ({ render: () => '<svg aria-hidden="true"></svg>' })),
			children: words('Edit in Ops')
		});
		const link = screen.getByRole('link', { name: 'Edit in Ops' });
		// In a part of its own, hidden from a screen reader, which a Panel can find
		const glyph = link.firstElementChild;
		expect(glyph?.classList).toContain('dcg-quiet-link__glyph');
		expect(glyph?.getAttribute('aria-hidden')).toBe('true');
		expect(glyph?.firstElementChild?.tagName.toLowerCase()).toBe('svg');
		expect(link.querySelector('.dcg-quiet-link__words')?.textContent).toBe('Edit in Ops');
		expect(link.querySelector('.dcg-quiet-link__words svg')).toBeNull();
	});

	it('without a glyph draws no place for one', () => {
		render(QuietLink, { href: '#', children: words('Cancel') });
		expect(screen.getByRole('link').querySelector('.dcg-quiet-link__glyph')).toBeNull();
	});

	it('passes aria-* through and takes no class', () => {
		render(QuietLink, {
			href: '#',
			'aria-describedby': 'why',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs',
			children: words('Edit in Ops')
		});
		const link = screen.getByRole('link');
		expect(link.getAttribute('aria-describedby')).toBe('why');
		expect(link.className).not.toContain('theirs');
	});

	it("takes an attachment, as Button does: the caller's action", () => {
		const act = vi.fn();
		// The props say what an attachment takes: the element it is drawn as
		const attach: QuietLinkProps[symbol] = (node) => on(node, 'click', act);
		const props: QuietLinkProps = {
			children: words('Cancel'),
			[createAttachmentKey()]: attach
		};
		render(QuietLink, props);
		screen.getByRole('button').click();
		expect(act).toHaveBeenCalledTimes(1);
	});

	it('takes the props of a link or of a button, not both', () => {
		// @ts-expect-error a link sends no name: that is a button's
		render(QuietLink, { href: '#', name: 'action', children: words('Publish') });
		expect(screen.getByRole('link')).toBeTruthy();
	});
});
