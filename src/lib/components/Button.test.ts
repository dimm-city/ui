import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/svelte';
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

	it('belongs to the form `form` names, and to its own without it', () => {
		render(Button, { type: 'submit', form: 'bench-state', children: label('Publish') });
		expect(screen.getByRole('button', { name: 'Publish' }).getAttribute('form')).toBe(
			'bench-state'
		);
		render(Button, { children: label('Save') });
		expect(screen.getByRole('button', { name: 'Save' }).hasAttribute('form')).toBe(false);
	});

	it('a submit button sends its name and value, and a button without them sends none', () => {
		render(Button, {
			type: 'submit',
			name: 'action',
			value: 'suspend',
			children: label('Suspend')
		});
		const named = screen.getByRole('button', { name: 'Suspend' });
		expect(named.getAttribute('name')).toBe('action');
		expect(named.getAttribute('value')).toBe('suspend');
		render(Button, { type: 'submit', children: label('Save') });
		expect(screen.getByRole('button', { name: 'Save' }).hasAttribute('name')).toBe(false);
	});

	it('takes no form with an address: a link belongs to no form', () => {
		// @ts-expect-error a link takes no form
		render(Button, {
			href: '/play',
			form: 'bench-state',
			children: label('Play')
		});
		expect(screen.getByRole('link', { name: /Play/ })).toBeTruthy();
	});

	it('tone="danger" draws the answer that destroys; without it a button is as it was', () => {
		render(Button, { tone: 'danger', children: label('Delete') });
		expect(screen.getByRole('button', { name: 'Delete' }).classList).toContain('dc-button--danger');
		render(Button, { children: label('Keep') });
		expect(screen.getByRole('button', { name: 'Keep' }).className).not.toMatch(/danger/);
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

	describe('crossfade', () => {
		const motion = (reduce: boolean) =>
			vi.stubGlobal('matchMedia', (query: string) => ({
				matches: reduce && query.includes('reduce'),
				media: query,
				addEventListener() {},
				removeEventListener() {}
			}));
		// jsdom has no Web Animations: a stand-in that finishes after its duration, as Svelte's
		// transition waits for
		beforeEach(() => {
			Element.prototype.animate = function (_keyframes, options) {
				const animation = {
					cancel() {},
					playState: 'running',
					currentTime: 0
				} as unknown as Animation;
				setTimeout(
					() => animation.onfinish?.(new Event('finish') as AnimationPlaybackEvent),
					(options as KeyframeAnimationOptions).duration as number
				);
				return animation;
			};
		});
		afterEach(() => {
			vi.unstubAllGlobals();
			// @ts-expect-error removed again: jsdom has none
			delete Element.prototype.animate;
		});

		it('keeps the old label (hidden from the name) while the new one fades in, then drops it', async () => {
			motion(false);
			const { rerender } = render(Button, { crossfade: 'Roll', children: label('Roll') });
			await rerender({ crossfade: 'Read', children: label('Read') });
			const button = screen.getByRole('button', { name: 'Read' });
			const old = button.querySelector('.dc-button__swap[aria-hidden="true"]');
			expect(old?.textContent).toBe('Roll');
			expect(old?.getAttribute('aria-hidden')).toBe('true');
			expect(button.querySelector('.dc-button__swap--in:not([aria-hidden])')?.textContent).toBe(
				'Read'
			);
			await waitFor(() => expect(button.querySelectorAll('.dc-button__swap')).toHaveLength(1));
			expect(button.textContent?.trim()).toBe('Read');
		});

		it('reads the fade time from a minified build (.12s) as 120ms', async () => {
			motion(false);
			const real = window.getComputedStyle.bind(window);
			vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
				const style = real(el, pseudo);
				return new Proxy(style, {
					get: (t, k) =>
						k === 'getPropertyValue'
							? (name: string) => (name === '--dc-dur-state' ? '.12s' : t.getPropertyValue(name))
							: Reflect.get(t, k)
				});
			});
			const lengths: number[] = [];
			const animate = Element.prototype.animate;
			Element.prototype.animate = function (k, o) {
				lengths.push((o as KeyframeAnimationOptions).duration as number);
				return animate.call(this, k, o);
			};
			const { rerender } = render(Button, { crossfade: 'Roll', children: label('Roll') });
			await rerender({ crossfade: 'Read', children: label('Read') });
			await waitFor(() => expect(lengths).toContain(120));
			vi.restoreAllMocks();
		});

		it('swaps at once under reduced motion: no old label, no fade', async () => {
			motion(true);
			const { rerender } = render(Button, { crossfade: 'Roll', children: label('Roll') });
			await rerender({ crossfade: 'Read', children: label('Read') });
			const button = screen.getByRole('button', { name: 'Read' });
			await waitFor(() => expect(button.querySelectorAll('.dc-button__swap')).toHaveLength(1));
			expect(button.querySelector('.dc-button__swap[aria-hidden]')).toBeNull();
		});

		it('does not fade when it first shows, or when the label stays', async () => {
			motion(false);
			const { rerender } = render(Button, { crossfade: 'Roll', children: label('Roll') });
			const button = screen.getByRole('button', { name: 'Roll' });
			expect(button.querySelector('.dc-button__swap--in')).toBeNull();
			await rerender({ crossfade: 'Roll', children: label('Roll') });
			expect(button.querySelectorAll('.dc-button__swap')).toHaveLength(1);
		});

		it('without crossfade the label is not wrapped', () => {
			render(Button, { children: label('Roll') });
			expect(document.querySelector('.dc-button__swap')).toBeNull();
		});
	});
});
