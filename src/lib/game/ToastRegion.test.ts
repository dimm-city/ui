import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { flushSync, tick } from 'svelte';
import ToastRegion from './ToastRegion.svelte';
import { ToastQueue, toastTimeout } from './toasts.svelte.js';

// jsdom never opens a popover, so the regions count as hidden: the queries say so. A toast is
// let in one microtask after it arrives.
const settle = async () => {
	await Promise.resolve();
	await tick();
	flushSync();
};

// jsdom has no popovers and keeps focus out of a closed one: the stack counts as open without it
const opened = () => document.querySelector('.dcg-toasts')!.removeAttribute('popover');

const texts = (role: 'status' | 'alert') =>
	[...screen.getByRole(role, { hidden: true }).querySelectorAll('.dcg-toast__text')].map(
		(node) => node.textContent
	);

describe('ToastQueue', () => {
	it('adds at the end, gives each toast an id and its tone’s timeout, and dismisses by id', () => {
		const toasts = new ToastQueue();
		const a = toasts.push('a');
		const b = toasts.push('b', { tone: 'warning' });
		const c = toasts.push('c', { tone: 'error', timeout: 0 });
		expect(toasts.items.map((t) => [t.message, t.tone, t.timeout])).toEqual([
			['a', 'status', toastTimeout.status],
			['b', 'warning', toastTimeout.warning],
			['c', 'error', 0]
		]);
		expect(new Set([a, b, c]).size).toBe(3);
		toasts.dismiss(b);
		expect(toasts.items.map((t) => t.message)).toEqual(['a', 'c']);
		toasts.clear();
		expect(toasts.items).toEqual([]);
	});

	it('gives an error at least 10 seconds by default', () => {
		expect(toastTimeout.error).toBeGreaterThanOrEqual(10000);
	});
});

describe('ToastRegion', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('keeps both live regions mounted, each announcing only what is added', () => {
		render(ToastRegion, { toasts: new ToastQueue() });
		const status = screen.getByRole('status', { hidden: true });
		const alert = screen.getByRole('alert', { hidden: true });
		expect(status.getAttribute('aria-live')).toBe('polite');
		// role=status and role=alert are atomic by default: every new toast would read them all
		expect(status.getAttribute('aria-atomic')).toBe('false');
		expect(alert.getAttribute('aria-atomic')).toBe('false');
		expect(status.textContent).toBe('');
		expect(alert.textContent).toBe('');
	});

	it('puts a status and a warning in the polite region, an error in the alert, in order', async () => {
		const toasts = new ToastQueue();
		render(ToastRegion, { toasts });
		toasts.push('one');
		toasts.push('two', { tone: 'error' });
		toasts.push('three', { tone: 'warning' });
		await settle();
		expect(texts('status')).toEqual(['one', 'Warning: three']);
		expect(texts('alert')).toEqual(['Error: two']);
	});

	it('shows at most `max`, oldest first; the rest wait and come in as the shown ones leave', async () => {
		const toasts = new ToastQueue();
		render(ToastRegion, { toasts, max: 2 });
		for (const m of ['a', 'b', 'c', 'd']) toasts.push(m, { timeout: 0 });
		await settle();
		expect(texts('status')).toEqual(['a', 'b']);
		toasts.dismiss(toasts.items[0].id);
		await settle();
		expect(texts('status')).toEqual(['b', 'c']);
	});

	it('times each toast from when it is shown', async () => {
		const toasts = new ToastQueue();
		render(ToastRegion, { toasts, max: 1 });
		toasts.push('first', { timeout: 1000 });
		toasts.push('second', { timeout: 1000 });
		await settle();
		vi.advanceTimersByTime(999);
		await settle();
		expect(texts('status')).toEqual(['first']);
		vi.advanceTimersByTime(1);
		await settle();
		expect(texts('status')).toEqual(['second']);
		// The second waited; its own second starts now
		vi.advanceTimersByTime(999);
		await settle();
		expect(texts('status')).toEqual(['second']);
		vi.advanceTimersByTime(1);
		await settle();
		expect(texts('status')).toEqual([]);
	});

	it('uses each tone’s default, and keeps a toast pushed with timeout 0', async () => {
		const toasts = new ToastQueue();
		render(ToastRegion, { toasts });
		toasts.push('s');
		toasts.push('w', { tone: 'warning' });
		toasts.push('kept', { timeout: 0 });
		await settle();
		vi.advanceTimersByTime(toastTimeout.status);
		await settle();
		expect(texts('status')).toEqual(['Warning: w', 'kept']);
		vi.advanceTimersByTime(toastTimeout.warning - toastTimeout.status);
		await settle();
		expect(texts('status')).toEqual(['kept']);
		vi.advanceTimersByTime(60_000);
		await settle();
		expect(texts('status')).toEqual(['kept']);
	});

	it('stops every timer while focus is in a toast, and goes on from where it stopped', async () => {
		const toasts = new ToastQueue();
		const outside = document.createElement('button');
		document.body.append(outside);
		outside.focus();
		render(ToastRegion, { toasts });
		opened();
		toasts.push('a', { timeout: 1000 });
		await settle();
		vi.advanceTimersByTime(600);
		screen.getByRole('button', { name: 'Dismiss' }).focus();
		expect(document.activeElement?.classList.contains('dcg-toast__dismiss')).toBe(true);
		vi.advanceTimersByTime(5000);
		await settle();
		expect(texts('status')).toEqual(['a']);
		outside.focus();
		vi.advanceTimersByTime(399);
		await settle();
		expect(texts('status')).toEqual(['a']);
		vi.advanceTimersByTime(1);
		await settle();
		expect(texts('status')).toEqual([]);
		outside.remove();
	});

	it('stops every timer while the pointer is over a toast', async () => {
		const toasts = new ToastQueue();
		render(ToastRegion, { toasts });
		toasts.push('a', { timeout: 1000 });
		await settle();
		const toast = document.querySelector('.dcg-toast')!;
		toast.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
		vi.advanceTimersByTime(5000);
		await settle();
		expect(texts('status')).toEqual(['a']);
		document.body.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
		vi.advanceTimersByTime(1000);
		await settle();
		expect(texts('status')).toEqual([]);
	});

	it('never takes focus when a toast comes in', async () => {
		const toasts = new ToastQueue();
		const outside = document.createElement('button');
		document.body.append(outside);
		outside.focus();
		render(ToastRegion, { toasts });
		toasts.push('a');
		toasts.push('b', { tone: 'error' });
		await settle();
		expect(document.activeElement).toBe(outside);
		outside.remove();
	});

	it('sends focus to the next toast’s button, then back where it came from', async () => {
		const toasts = new ToastQueue();
		const outside = document.createElement('button');
		document.body.append(outside);
		outside.focus();
		render(ToastRegion, { toasts, dismissLabel: 'Close' });
		opened();
		toasts.push('a', { timeout: 0 });
		toasts.push('b', { timeout: 0 });
		await settle();
		const [first] = screen.getAllByRole('button', { name: 'Close' });
		first.focus();
		expect(document.activeElement).toBe(first);
		first.click();
		await settle();
		expect(texts('status')).toEqual(['b']);
		const second = document.activeElement as HTMLElement;
		expect(second.closest('[data-dcg-toast-id]')?.textContent).toContain('b');
		second.click();
		await settle();
		expect(texts('status')).toEqual([]);
		expect(document.activeElement).toBe(outside);
		outside.remove();
	});
	it('draws an action as a button in the toast that answers it, then dismisses it, without taking focus', async () => {
		const toasts = new ToastQueue();
		const outside = document.createElement('button');
		document.body.append(outside);
		outside.focus();
		render(ToastRegion, { toasts });
		opened();
		const onaction = vi.fn();
		toasts.push('Ana left the session.', {
			timeout: 0,
			action: { label: 'Remove their token', onaction }
		});
		await settle();
		expect(document.activeElement).toBe(outside);
		const button = screen.getByRole('button', { name: 'Remove their token' });
		// A real button inside the live region, so its words are heard with the toast's
		expect(button.tagName).toBe('BUTTON');
		expect(screen.getByRole('status', { hidden: true }).contains(button)).toBe(true);
		button.focus();
		button.click();
		await settle();
		expect(onaction).toHaveBeenCalledOnce();
		expect(toasts.items).toEqual([]);
		expect(document.activeElement).toBe(outside);
		outside.remove();
	});

	it('keeps a toast with an action until it is answered or dismissed', async () => {
		const toasts = new ToastQueue();
		render(ToastRegion, { toasts });
		toasts.push('Ana left the session.', {
			action: { label: 'Remove their token', onaction() {} }
		});
		expect(toasts.items[0].timeout).toBe(0);
		await settle();
		vi.advanceTimersByTime(60_000);
		await settle();
		expect(texts('status')).toEqual(['Ana left the session.']);
	});
});
