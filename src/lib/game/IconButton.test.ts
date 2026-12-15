import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { on } from 'svelte/events';
import IconButton, { type IconButtonProps } from './IconButton.svelte';

const glyph = createRawSnippet(() => ({ render: () => '<svg data-glyph></svg>' }));

describe('IconButton', () => {
	it('is a button named by its label, its glyph hidden', () => {
		const { container } = render(IconButton, { label: 'Close', children: glyph });
		const button = screen.getByRole('button', { name: 'Close' });
		expect(button.getAttribute('type')).toBe('button');
		expect(button.getAttribute('data-dc')).toBe('icon-button');
		expect(button.hasAttribute('data-dc-focus')).toBe(true);
		expect(
			container.querySelector('[data-glyph]')?.parentElement?.getAttribute('aria-hidden')
		).toBe('true');
	});

	it('with an href is a link named by its label', () => {
		render(IconButton, { label: 'Next page', href: '?page=2', children: glyph });
		expect(screen.getByRole('link', { name: 'Next page' }).getAttribute('href')).toBe('?page=2');
	});

	it('takes a submit type', () => {
		render(IconButton, { label: 'Search', type: 'submit', children: glyph });
		expect(screen.getByRole('button', { name: 'Search' }).getAttribute('type')).toBe('submit');
	});

	it('none: no control, the label as words for a screen reader alone', () => {
		// Even given an address, none draws no control
		// @ts-expect-error what leads nowhere takes no href: the props are one kind or the other
		const { container } = render(IconButton, {
			label: 'No page before this one',
			href: '?page=0',
			none: true,
			children: glyph
		});
		expect(screen.queryByRole('link')).toBeNull();
		expect(screen.queryByRole('button')).toBeNull();
		const quiet = container.querySelector('[data-dc="icon-button"]');
		expect(quiet?.tagName).toBe('SPAN');
		expect(quiet?.hasAttribute('aria-label')).toBe(false);
		expect(quiet?.hasAttribute('data-dc-focus')).toBe(false);
		expect(quiet?.textContent?.trim()).toBe('No page before this one');
	});

	it('passes data-* and aria-* through and takes no class', () => {
		render(IconButton, {
			label: 'Menu',
			children: glyph,
			'aria-expanded': 'false',
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const button = screen.getByRole('button', { name: 'Menu' });
		expect(button.getAttribute('aria-expanded')).toBe('false');
		expect(button.getAttribute('data-testid')).toBe('mine');
		expect(button.className).not.toContain('theirs');
	});

	it("takes an attachment, as Button does: the caller's action", () => {
		const act = vi.fn();
		// The props say what an attachment takes: the element it is drawn as
		const attach: IconButtonProps[symbol] = (node) => on(node, 'click', act);
		const props: IconButtonProps = {
			label: 'Close',
			children: glyph,
			[createAttachmentKey()]: attach
		};
		render(IconButton, props);
		screen.getByRole('button').click();
		expect(act).toHaveBeenCalledTimes(1);
	});
});
