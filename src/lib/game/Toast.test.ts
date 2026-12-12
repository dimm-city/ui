import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import Toast from './Toast.svelte';

describe('Toast', () => {
	it('keeps both live regions mounted, and shows nothing without a message', () => {
		render(Toast);
		expect(screen.getByRole('status').textContent).toBe('');
		expect(screen.getByRole('alert').textContent).toBe('');
	});

	it('shows a status in the polite region, with no dismiss button', () => {
		render(Toast, { message: 'Save deleted' });
		expect(screen.getByRole('status').textContent).toContain('Save deleted');
		expect(screen.getByRole('alert').textContent).toBe('');
		expect(screen.queryByRole('button')).toBeNull();
	});

	it('shows an error in the alert region, and its button dismisses it', () => {
		const ondismiss = vi.fn();
		render(Toast, { message: 'The file could not be read', tone: 'error', ondismiss });
		expect(screen.getByRole('alert').textContent).toContain('The file could not be read');
		expect(screen.getByRole('status').textContent).toBe('');
		screen.getByRole('button', { name: 'Dismiss' }).click();
		expect(ondismiss).toHaveBeenCalledTimes(1);
	});

	it('names the dismiss button from its prop', () => {
		render(Toast, { message: 'x', tone: 'error', dismissLabel: 'Close' });
		expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
	});
});
