import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import Slot from './Slot.svelte';

const options = [
	{ value: '', label: 'Nothing' },
	{ value: '7', label: 'Optic Lens', meta: '1 EP · 2 Mod Slots' },
	{ value: '9', label: 'Grip Plates', meta: '2 EP' }
];

describe('Slot', () => {
	it('read: an entry of a list, its label, value and facts heard apart', () => {
		const { container } = render(Slot, {
			index: '01',
			label: 'Left eye',
			value: 'Optic Lens',
			meta: 'From the Codex'
		});
		const slot = container.querySelector('li[data-dc="slot"]');
		expect(slot?.classList).toContain('dcg-slot--filled');
		expect(slot?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
			'01 Left eye: Optic Lens ,From the Codex'
		);
		expect(slot?.querySelector('.dcg-slot__index')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('read and empty: dashed, and says so', () => {
		const { container } = render(Slot, { label: 'Right arm', emptyLabel: 'Nothing here' });
		expect(container.querySelector('[data-dc="slot"]')?.classList).toContain('dcg-slot--empty');
		expect(container.querySelector('.dcg-slot__value')?.textContent).toBe('Nothing here');
	});

	it("an option's text is its label and its facts, so a screen reader hears them; the line under the select is a repeat it skips", () => {
		const { container } = render(Slot, { label: 'Left eye', value: '7', options });
		const select = screen.getByRole('combobox', { name: 'Left eye' }) as HTMLSelectElement;
		expect(select.selectedOptions[0].textContent).toBe('Optic Lens · 1 EP · 2 Mod Slots');
		expect(container.querySelector('.dcg-slot__meta')?.getAttribute('aria-hidden')).toBe('true');
	});

	it("with options: a select named by its label, the chosen option's facts again under it", async () => {
		const seen: string[] = [];
		const { container } = render(Slot, {
			label: 'Left eye',
			name: 'aug-left-eye',
			value: '7',
			options,
			onchange: (value: string) => seen.push(value)
		});
		const select = screen.getByRole('combobox', { name: 'Left eye' }) as HTMLSelectElement;
		expect(select.name).toBe('aug-left-eye');
		expect(select.value).toBe('7');
		expect(container.querySelector('label[data-dc="slot"]')?.getAttribute('data-dc-focus')).toBe(
			'within'
		);
		expect(container.querySelector('.dcg-slot__meta')?.textContent).toBe('1 EP · 2 Mod Slots');
		select.value = '9';
		await fireEvent.change(select);
		expect(seen).toEqual(['9']);
		expect(container.querySelector('.dcg-slot__meta')?.textContent).toBe('2 EP');
		select.value = '';
		await fireEvent.change(select);
		expect(container.querySelector('.dcg-slot__meta')).toBeNull();
		expect(container.querySelector('[data-dc="slot"]')?.classList).toContain('dcg-slot--empty');
	});

	it('refused: the words describe the select, which is invalid', () => {
		render(Slot, { label: 'Left eye', options, error: 'Not an eye aug.' });
		const select = screen.getByRole('combobox', { name: 'Left eye' });
		expect(select.getAttribute('aria-invalid')).toBe('true');
		const describedBy = select.getAttribute('aria-describedby') ?? '';
		expect(document.getElementById(describedBy)?.textContent?.trim()).toBe('Not an eye aug.');
	});

	it('takes the props of a read slot or of a control, never a mix', () => {
		// @ts-expect-error a control says nothing for empty: its select does
		render(Slot, {
			label: 'Left eye',
			options: [{ value: '', label: 'Nothing' }],
			emptyLabel: 'Empty'
		});
		expect(screen.getByRole('combobox', { name: 'Left eye' })).toBeTruthy();
	});

	it('wide, data-* through, and no class', () => {
		const { container } = render(Slot, {
			label: 'Neurolink',
			wide: true,
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const slot = container.querySelector('[data-dc="slot"]');
		expect(slot?.classList).toContain('dcg-slot--wide');
		expect(slot?.getAttribute('data-testid')).toBe('mine');
		expect(slot?.className).not.toContain('theirs');
	});
});
