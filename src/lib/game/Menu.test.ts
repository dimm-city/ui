import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import Menu from './Menu.svelte';

const items = [
	{ label: 'Save scene', onselect: vi.fn() },
	{ label: 'Clear the fog', disabled: true, onselect: vi.fn() },
	{ label: 'About', href: '/about' }
];

describe('Menu', () => {
	it('is a menu button: the trigger names the list it opens', () => {
		render(Menu, { label: 'More tools', items });
		const trigger = screen.getByRole('button', { name: 'More tools' });
		expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		const list = screen.getByRole('menu', { hidden: true });
		expect(list.getAttribute('aria-label')).toBe('More tools');
		expect(trigger.getAttribute('aria-controls')).toBe(list.id);
		expect(list.getAttribute('popover')).toBe('manual');
	});

	it('draws each item as a menuitem: a button, a link, a disabled one marked so', () => {
		render(Menu, { label: 'More tools', items });
		const all = screen.getAllByRole('menuitem', { hidden: true });
		expect(all.map((el) => [el.tagName, el.textContent?.trim()])).toEqual([
			['BUTTON', 'Save scene'],
			['BUTTON', 'Clear the fog'],
			['A', 'About']
		]);
		expect(all[1].getAttribute('aria-disabled')).toBe('true');
		expect(all[2].getAttribute('href')).toBe('/about');
		for (const el of all) expect(el.getAttribute('tabindex')).toBe('-1');
	});

	it('acts on a chosen item, never on a disabled one', async () => {
		render(Menu, { label: 'More tools', items });
		await fireEvent.click(screen.getByRole('button', { name: 'More tools' }));
		await fireEvent.click(screen.getByRole('menuitem', { name: 'Clear the fog', hidden: true }));
		expect(items[1].onselect).not.toHaveBeenCalled();
		await fireEvent.click(screen.getByRole('menuitem', { name: 'Save scene', hidden: true }));
		expect(items[0].onselect).toHaveBeenCalledOnce();
		expect(screen.getByRole('button', { name: 'More tools' }).getAttribute('aria-expanded')).toBe(
			'false'
		);
	});

	it('takes two items with the same label', () => {
		render(Menu, { label: 'More tools', items: [{ label: 'Save' }, { label: 'Save' }] });
		expect(screen.getAllByRole('menuitem', { hidden: true })).toHaveLength(2);
	});
});
