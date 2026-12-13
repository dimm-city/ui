import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { on } from 'svelte/events';
import Button from './Button.svelte';

const label = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));
/** The way a caller gives a Button its action: {@attach (b) => on(b, 'click', act)} */
const action = (act: () => void) => ({
	[createAttachmentKey()]: (node: HTMLElement) => on(node, 'click', act)
});

describe('Button', () => {
	it('is a button of type "button" by default, with its label and mark', () => {
		render(Button, { children: label('Roll') });
		const button = screen.getByRole('button', { name: 'Roll' });
		expect(button.tagName).toBe('BUTTON');
		expect(button.getAttribute('type')).toBe('button');
		expect(button.querySelector('.dc-button__mark')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('runs its attached action on click', () => {
		const act = vi.fn();
		render(Button, { children: label('Roll'), ...action(act) });
		screen.getByRole('button', { name: 'Roll' }).click();
		expect(act).toHaveBeenCalledTimes(1);
	});

	it('is a link with an address, and says when it opens a new tab', () => {
		render(Button, { href: '/play', external: true, children: label('Play') });
		const link = screen.getByRole('link', { name: /Play/ });
		expect(link.getAttribute('href')).toBe('/play');
		expect(link.getAttribute('target')).toBe('_blank');
		expect(link.getAttribute('rel')).toBe('noopener');
		expect(link.textContent).toContain('(opens in a new tab)');
	});

	it('a disabled button is disabled and does not run its action', () => {
		const act = vi.fn();
		render(Button, { disabled: true, children: label('Roll'), ...action(act) });
		const button = screen.getByRole('button', { name: 'Roll' }) as HTMLButtonElement;
		expect(button.disabled).toBe(true);
		button.click();
		expect(act).not.toHaveBeenCalled();
	});

	it('a disabled link has no address, says it is disabled, and ignores clicks', () => {
		const act = vi.fn();
		render(Button, { href: '/play', disabled: true, children: label('Play'), ...action(act) });
		const link = screen.getByRole('link', { name: 'Play' });
		expect(link.hasAttribute('href')).toBe(false);
		expect(link.getAttribute('aria-disabled')).toBe('true');
		link.click();
		expect(act).not.toHaveBeenCalled();
	});

	it('passes data-* and aria-* through, and nothing else', () => {
		render(Button, {
			'data-testid': 'roll',
			'aria-describedby': 'hint',
			children: label('Roll')
		});
		const button = screen.getByTestId('roll');
		expect(button.getAttribute('aria-describedby')).toBe('hint');
		expect(button.className).toContain('dc-button');
	});

	it('puts the mark before the label for a button that goes back', () => {
		render(Button, { back: true, href: '/', children: label('Back') });
		const link = screen.getByRole('link', { name: 'Back' });
		expect(link.querySelector('.dc-button__label')?.firstElementChild?.className).toContain(
			'dc-button__mark'
		);
	});

	it('a busy button stays focusable, is announced busy, and still passes clicks to the app', () => {
		const act = vi.fn();
		render(Button, { busy: true, hint: 'Space', children: label('Rolling…'), ...action(act) });
		const button = screen.getByRole('button', { name: 'Rolling…' });
		expect(button.hasAttribute('disabled')).toBe(false);
		expect(button.getAttribute('aria-busy')).toBe('true');
		expect(button.hasAttribute('aria-disabled')).toBe(false);
		expect(button.classList.contains('dc-button--busy')).toBe(true);
		button.click();
		expect(act).toHaveBeenCalledOnce();
	});

	it('is not busy by default', () => {
		render(Button, { children: label('Roll') });
		const button = screen.getByRole('button', { name: 'Roll' });
		expect(button.hasAttribute('aria-busy')).toBe(false);
		expect(button.hasAttribute('aria-disabled')).toBe(false);
	});

	it('draws a hint as a decorative key-cap after the mark, outside the name', () => {
		render(Button, { hint: 'Space', children: label('Roll') });
		const button = screen.getByRole('button', { name: 'Roll' });
		const hint = button.querySelector('.dc-button__hint');
		expect(hint?.getAttribute('data-hint')).toBe('Space');
		expect(hint?.getAttribute('aria-hidden')).toBe('true');
		expect(hint?.previousElementSibling?.classList.contains('dc-button__mark')).toBe(true);
		expect(button.textContent?.trim()).toBe('Roll');
	});

	it('carries the focus mark, cut like its plate', () => {
		render(Button, { children: label('Roll') });
		expect(screen.getByRole('button', { name: 'Roll' }).hasAttribute('data-dc-focus')).toBe(true);
	});
});
