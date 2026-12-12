import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import Toast from './Toast.svelte';

// jsdom never opens a popover, so the regions count as hidden: the queries say so. A message
// goes in one microtask after it arrives.
const settle = async () => {
	await new Promise((resolve) => setTimeout(resolve, 0));
	await tick();
};

describe('Toast', () => {
	it('keeps both live regions mounted, and shows nothing without a message', async () => {
		render(Toast);
		expect(screen.getByRole('status', { hidden: true }).textContent).toBe('');
		expect(screen.getByRole('alert', { hidden: true }).textContent).toBe('');
	});

	it('shows a status in the polite region, with no dismiss button', async () => {
		render(Toast, { message: 'Save deleted' });
		await settle();
		expect(screen.getByRole('status', { hidden: true }).textContent).toContain('Save deleted');
		expect(screen.getByRole('alert', { hidden: true }).textContent).toBe('');
		expect(screen.queryByRole('button', { hidden: true })).toBeNull();
	});

	it('shows an error in the alert region, and its button dismisses it', async () => {
		const ondismiss = vi.fn();
		render(Toast, { message: 'The file could not be read', tone: 'error', ondismiss });
		await settle();
		expect(screen.getByRole('alert', { hidden: true }).textContent).toContain(
			'The file could not be read'
		);
		expect(screen.getByRole('status', { hidden: true }).textContent).toBe('');
		screen.getByRole('button', { name: 'Dismiss', hidden: true }).click();
		expect(ondismiss).toHaveBeenCalledTimes(1);
	});

	it('names the dismiss button from its prop', async () => {
		render(Toast, { message: 'x', tone: 'error', dismissLabel: 'Close' });
		await settle();
		expect(screen.getByRole('button', { name: 'Close', hidden: true })).toBeTruthy();
	});
});
