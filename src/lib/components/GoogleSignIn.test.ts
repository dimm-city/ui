import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { on } from 'svelte/events';
import GoogleSignIn from './GoogleSignIn.svelte';

const action = (act: () => void) => ({
	[createAttachmentKey()]: (node: HTMLElement) => on(node, 'click', act)
});

describe('GoogleSignIn', () => {
	it('is a button of type "button", named "Sign in with Google", with the G hidden from readers', () => {
		render(GoogleSignIn);
		const button = screen.getByRole('button', { name: 'Sign in with Google' });
		expect(button.tagName).toBe('BUTTON');
		expect(button.getAttribute('type')).toBe('button');
		const g = button.querySelector('svg');
		expect(g?.getAttribute('aria-hidden')).toBe('true');
		// Google's current G, from its sign-in assets: a gradient in its colours, none of the old flat ones
		expect(g!.querySelector('mask')).toBeTruthy();
		expect(g!.innerHTML).toContain('#3186FF');
		expect(g!.innerHTML).not.toContain('#FFC107');
	});

	it("gives each button's G ids of its own, so several buttons share none", () => {
		const { container } = render(GoogleSignIn);
		render(GoogleSignIn, { target: container.appendChild(document.createElement('div')) });
		const ids = [...container.querySelectorAll('[id]')].map((e) => e.id);
		expect(ids.length).toBeGreaterThan(6);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it('runs its attached action on click', () => {
		const act = vi.fn();
		render(GoogleSignIn, action(act));
		screen.getByRole('button').click();
		expect(act).toHaveBeenCalledTimes(1);
	});

	it('submits its form as type="submit"', () => {
		render(GoogleSignIn, { type: 'submit' });
		expect(screen.getByRole('button').getAttribute('type')).toBe('submit');
	});

	it('is a link with an address', () => {
		render(GoogleSignIn, { href: '/auth/google' });
		expect(screen.getByRole('link', { name: 'Sign in with Google' }).getAttribute('href')).toBe(
			'/auth/google'
		);
	});

	it("takes another of Google's wordings, or a translation", () => {
		render(GoogleSignIn, { label: 'Continue with Google' });
		expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
	});

	it('marks its scheme, light by default', () => {
		const { unmount } = render(GoogleSignIn);
		expect(screen.getByRole('button').classList.contains('dc-gsignin--light')).toBe(true);
		unmount();
		render(GoogleSignIn, { scheme: 'dark' });
		expect(screen.getByRole('button').classList.contains('dc-gsignin--dark')).toBe(true);
	});

	it('a disabled button is disabled and does not run its action', () => {
		const act = vi.fn();
		render(GoogleSignIn, { disabled: true, ...action(act) });
		const button = screen.getByRole('button') as HTMLButtonElement;
		expect(button.disabled).toBe(true);
		button.click();
		expect(act).not.toHaveBeenCalled();
	});

	it('a disabled link has no address, says it is disabled, and ignores clicks', () => {
		const act = vi.fn();
		render(GoogleSignIn, { href: '/auth/google', disabled: true, ...action(act) });
		const link = screen.getByRole('link');
		expect(link.hasAttribute('href')).toBe(false);
		expect(link.getAttribute('aria-disabled')).toBe('true');
		link.click();
		expect(act).not.toHaveBeenCalled();
	});

	it('passes data-* and aria-* through', () => {
		render(GoogleSignIn, { 'data-testid': 'g', 'aria-describedby': 'why' });
		const b = screen.getByTestId('g');
		expect(b.getAttribute('aria-describedby')).toBe('why');
	});
});
