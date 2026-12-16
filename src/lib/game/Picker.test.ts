import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import Picker from './Picker.svelte';

describe('Picker', () => {
	it('a link to the way to the rest: its count, its name and a caret', () => {
		const { container } = render(Picker, { label: 'Abilities', count: '09 / 13', href: '#steps' });
		const link = screen.getByRole('link', { name: '09 / 13 Abilities' });
		expect(link.getAttribute('href')).toBe('#steps');
		expect(link.getAttribute('data-dc')).toBe('picker');
		expect(link.hasAttribute('data-dc-focus')).toBe(true);
		expect(container.querySelector('[data-dc-mark="chevron"]')?.getAttribute('aria-hidden')).toBe(
			'true'
		);
	});

	it('a button that opens a list: expanded, the list it controls, its name given', async () => {
		const onclick = vi.fn();
		render(Picker, {
			label: 'Abilities',
			count: '09 / 13',
			onclick,
			expanded: false,
			controls: 'steps',
			'aria-label': 'Step 9 of 13, Abilities: all steps'
		});
		const button = screen.getByRole('button', { name: 'Step 9 of 13, Abilities: all steps' });
		expect(button.getAttribute('type')).toBe('button');
		expect(button.getAttribute('aria-expanded')).toBe('false');
		expect(button.getAttribute('aria-controls')).toBe('steps');
		await fireEvent.click(button);
		expect(onclick).toHaveBeenCalledOnce();
	});
});
