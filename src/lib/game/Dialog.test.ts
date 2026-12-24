import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import Dialog from './Dialog.svelte';

// jsdom has no modal dialogs: open it as a plain one
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
	this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
	this.removeAttribute('open');
};

const body = createRawSnippet(() => ({ render: () => '<p>Sure?</p>' }));

afterEach(() => {
	delete (HTMLElement.prototype as { animate?: unknown }).animate;
	vi.restoreAllMocks();
});

describe('Dialog', () => {
	it('is removed during its fade-out without an error', async () => {
		// A fade that ends only when the test says so
		let finish!: () => void;
		const finished = new Promise<void>((resolve) => (finish = resolve));
		(HTMLElement.prototype as { animate?: unknown }).animate = () => ({
			finished,
			cancel() {}
		});
		const unhandled = vi.fn();
		process.on('unhandledRejection', unhandled);

		const onclose = vi.fn();
		const { unmount } = render(Dialog, { open: true, title: 'Sure?', onclose, children: body });
		await tick();
		const dialog = document.querySelector('dialog')!;
		expect(dialog.open).toBe(true);

		// Escape starts the fade; the parent then removes the dialog before it ends
		dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
		unmount();
		finish();
		await new Promise((resolve) => setTimeout(resolve, 0));

		process.off('unhandledRejection', unhandled);
		expect(unhandled).not.toHaveBeenCalled();
	});

	it('closes the native dialog after the fade when it stays', async () => {
		const { rerender } = render(Dialog, { open: true, title: 'Sure?', children: body });
		await tick();
		const dialog = document.querySelector('dialog')!;
		expect(dialog.open).toBe(true);
		await rerender({ open: false });
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(dialog.open).toBe(false);
	});

	it('names its close button "Close", without the title', async () => {
		render(Dialog, { open: true, title: 'Leave Session', children: body });
		await tick();
		const close = document.querySelector('.dcg-dialog__close')!;
		expect(close.getAttribute('aria-label')).toBe('Close');
	});

	it('puts the focus on the dialog itself, or on the control marked data-dcg-autofocus', async () => {
		const { unmount } = render(Dialog, { open: true, title: 'Rules', children: body });
		await tick();
		expect(document.activeElement).toBe(document.querySelector('dialog'));
		unmount();
		const marked = createRawSnippet(() => ({
			render: () =>
				'<p><button type="button">First</button><button data-dcg-autofocus>Safe</button></p>'
		}));
		render(Dialog, { open: true, title: 'Rules', children: marked });
		await tick();
		expect(document.activeElement?.textContent).toBe('Safe');
	});
});
