import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import DiceThemePicker from './DiceThemePicker.svelte';
import { DiceThemePicker as Exported } from './index.js';

const themes = [
	{ key: 'default', name: 'White', preview: '/white.webp' },
	{ key: 'fire', name: 'Fire', preview: '/fire.webp' },
	{ key: 'plain', name: 'No picture' }
];

describe('DiceThemePicker', () => {
	it('is exported from the game entry', () => {
		expect(Exported).toBe(DiceThemePicker);
	});

	it('is a "Dice theme" group of radios named by the theme, with the chosen one checked', () => {
		render(DiceThemePicker, { themes, value: 'fire' });
		const group = screen.getByRole('group', { name: 'Dice theme' });
		expect(group.tagName).toBe('FIELDSET');
		const radios = screen.getAllByRole('radio') as HTMLInputElement[];
		expect(radios.map((r) => r.checked)).toEqual([false, true, false]);
		expect(screen.getByRole('radio', { name: 'Fire' })).toBeTruthy();
	});

	it('takes its legend from the app', () => {
		render(DiceThemePicker, { themes, legend: 'Dice' });
		expect(screen.getByRole('group', { name: 'Dice' })).toBeTruthy();
	});

	it('shows a decorative picture per theme, and a d20 outline where none is given', () => {
		const { container } = render(DiceThemePicker, { themes });
		const pictures = [...container.querySelectorAll('.dc-pick__preview')];
		expect(pictures.length).toBe(3);
		for (const p of pictures) expect(p.getAttribute('aria-hidden')).toBe('true');
		const images = [...container.querySelectorAll('img')];
		expect(images.map((i) => i.getAttribute('src'))).toEqual(['/white.webp', '/fire.webp']);
		for (const i of images) expect(i.getAttribute('alt')).toBe('');
		expect(pictures[2].querySelector('svg')).not.toBeNull();
		expect(pictures[2].querySelector('img')).toBeNull();
	});

	it('leaves the name to the label alone: a picture adds nothing to it', () => {
		render(DiceThemePicker, { themes });
		expect(screen.getByRole('radio', { name: 'No picture' })).toBeTruthy();
		expect(screen.getByRole('radio', { name: 'White' })).toBeTruthy();
	});

	it('calls onchange with the theme key, after the value has updated', async () => {
		const onchange = vi.fn();
		render(DiceThemePicker, { themes, value: 'default', onchange });
		await fireEvent.click(screen.getByRole('radio', { name: 'Fire' }));
		expect(onchange).toHaveBeenCalledExactlyOnceWith('fire');
		expect((screen.getByRole('radio', { name: 'Fire' }) as HTMLInputElement).checked).toBe(true);
		expect((screen.getByRole('radio', { name: 'White' }) as HTMLInputElement).checked).toBe(false);
	});
});
