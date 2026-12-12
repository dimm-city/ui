import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Caption from './Caption.svelte';

const note = createRawSnippet(() => ({ render: () => '<span>Draw a card each turn.</span>' }));

describe('Caption', () => {
	it('shows its label and note, and is not a live region', () => {
		const { container } = render(Caption, { children: note });
		expect(container.textContent).toContain('Rule');
		expect(container.textContent).toContain('Draw a card each turn.');
		expect(container.querySelector('[aria-live]')).toBeNull();
	});

	it('a click or Escape calls ondismiss', async () => {
		const ondismiss = vi.fn();
		render(Caption, { children: note, ondismiss, label: 'Hint' });
		await fireEvent.click(screen.getByText('Draw a card each turn.'));
		await fireEvent.keyDown(window, { key: 'Escape' });
		expect(ondismiss).toHaveBeenCalledTimes(2);
		expect(screen.getByText('Hint')).toBeTruthy();
	});

	it('shows nothing when closed, and Escape then does nothing', async () => {
		const ondismiss = vi.fn();
		const { container } = render(Caption, { children: note, ondismiss, open: false });
		expect(container.textContent?.trim()).toBe('');
		await fireEvent.keyDown(window, { key: 'Escape' });
		expect(ondismiss).not.toHaveBeenCalled();
	});
});
