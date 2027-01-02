import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import Grip from './Grip.svelte';

describe('Grip', () => {
	it('pressed, opens the moves as a menu and sends the place chosen', async () => {
		const onmove = vi.fn();
		render(Grip, { label: 'Move The toll', at: 2, count: 5, onmove });
		await fireEvent.click(screen.getByRole('button', { name: 'Move The toll' }));
		await fireEvent.click(screen.getByRole('menuitem', { name: 'Move up', hidden: true }));
		expect(onmove).toHaveBeenLastCalledWith(1, true);
		await fireEvent.click(screen.getByRole('button', { name: 'Move The toll' }));
		await fireEvent.click(screen.getByRole('menuitem', { name: 'Move to bottom', hidden: true }));
		expect(onmove).toHaveBeenLastCalledWith(4, true);
	});

	it('a move that leads nowhere stays in the menu, disabled', async () => {
		const onmove = vi.fn();
		render(Grip, { label: 'Move The Flooded Stair', at: 0, count: 5, onmove });
		const items = screen.getAllByRole('menuitem', { hidden: true });
		expect(items.map((el) => el.getAttribute('aria-disabled'))).toEqual([
			'true',
			'true',
			null,
			null
		]);
		await fireEvent.click(items[0]);
		expect(onmove).not.toHaveBeenCalled();
	});
});
