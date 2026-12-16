import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import Combobox from './Combobox.svelte';

const species = ['Sporos', 'Gorpuloni', 'Sporos, monkey kind', 'Howler'];

/** The combobox's input, once the page's scripts have run */
const field = () => screen.getByRole('combobox', { name: 'Species' }) as HTMLInputElement;
const shown = () => screen.queryAllByRole('option').map((option) => option.textContent?.trim());
const statusLine = (input: HTMLInputElement) =>
	document.getElementById(input.getAttribute('aria-controls')!.replace(/-list$/, '-status'));
/** A person typing: the field has the focus, then the input comes */
const type = (input: HTMLInputElement, text: string) => {
	input.focus();
	return fireEvent.input(input, { target: { value: text } });
};
const press = (input: HTMLInputElement, key: string) => fireEvent.keyDown(input, { key });

describe('Combobox', () => {
	it('opens nothing for an input a script sends to a field without the focus (a restored copy)', async () => {
		render(Combobox, { label: 'Species', options: species });
		const input = field();
		await fireEvent.input(input, { target: { value: 'Spor' } });
		expect(input.value).toBe('Spor');
		expect(input.getAttribute('aria-expanded')).toBe('false');
		expect(screen.queryByRole('listbox')).toBeNull();
		await type(input, 'Spo');
		expect(input.getAttribute('aria-expanded')).toBe('true');
	});

	it('is a labelled combobox that controls a listbox, closed until the visitor types', () => {
		render(Combobox, { label: 'Species', name: 'species', options: species });
		const input = field();
		expect(input.getAttribute('name')).toBe('species');
		expect(input.getAttribute('aria-autocomplete')).toBe('list');
		expect(input.getAttribute('aria-expanded')).toBe('false');
		const list = document.getElementById(input.getAttribute('aria-controls')!);
		expect(list?.getAttribute('role')).toBe('listbox');
		expect(screen.queryByRole('listbox')).toBeNull();
	});

	it('offers the options whose key holds the typed text’s key', async () => {
		render(Combobox, { label: 'Species', options: species });
		const input = field();
		await type(input, '  SPOR ');
		expect(input.getAttribute('aria-expanded')).toBe('true');
		expect(shown()).toEqual(['Sporos', 'Sporos, monkey kind']);
		await type(input, 'kind');
		expect(shown()).toEqual(['Sporos, monkey kind']);
		await type(input, 'nothing like it');
		expect(shown()).toEqual([]);
		expect(input.getAttribute('aria-expanded')).toBe('false');
	});

	it('reads keys with keyOf', async () => {
		const keyOf = vi.fn((text: string) => text.replace(/\s+/g, '').toLowerCase());
		render(Combobox, { label: 'Species', options: species, keyOf });
		await type(field(), 'S p o r');
		expect(shown()).toEqual(['Sporos', 'Sporos, monkey kind']);
		expect(keyOf).toHaveBeenCalledWith('S p o r');
	});

	it('moves down and up with the arrows, marking the highlighted option', async () => {
		render(Combobox, { label: 'Species', options: species });
		const input = field();
		await press(input, 'ArrowDown');
		const highlighted = () => document.getElementById(input.getAttribute('aria-activedescendant')!);
		expect(highlighted()?.textContent?.trim()).toBe('Sporos');
		expect(highlighted()?.getAttribute('aria-selected')).toBe('true');
		await press(input, 'ArrowDown');
		await press(input, 'ArrowDown');
		expect(highlighted()?.textContent?.trim()).toBe('Sporos, monkey kind');
		await press(input, 'ArrowUp');
		expect(highlighted()?.textContent?.trim()).toBe('Gorpuloni');
		expect(screen.getAllByRole('option', { selected: true })).toHaveLength(1);
	});

	it('opens the list on Alt+Down with nothing highlighted', async () => {
		render(Combobox, { label: 'Species', options: species });
		const input = field();
		const sent = await fireEvent.keyDown(input, { key: 'ArrowDown', altKey: true });
		expect(sent).toBe(false);
		expect(input.getAttribute('aria-expanded')).toBe('true');
		expect(shown()).toEqual(species);
		expect(input.hasAttribute('aria-activedescendant')).toBe(false);
		expect(screen.queryAllByRole('option', { selected: true })).toEqual([]);
	});

	it('takes the highlighted option on Enter, without sending the form', async () => {
		render(Combobox, { label: 'Species', options: species });
		const input = field();
		await type(input, 'gor');
		await press(input, 'ArrowDown');
		const sent = await press(input, 'Enter');
		expect(sent).toBe(false);
		expect(input.value).toBe('Gorpuloni');
		expect(input.getAttribute('aria-expanded')).toBe('false');
		expect(input.hasAttribute('aria-activedescendant')).toBe(false);
	});

	it('keeps the typed text on Enter with nothing highlighted, and lets the form be sent', async () => {
		render(Combobox, { label: 'Species', options: species });
		const input = field();
		await type(input, 'spor');
		expect(shown()).toHaveLength(2);
		const sent = await press(input, 'Enter');
		expect(sent).toBe(true);
		expect(input.value).toBe('spor');
	});

	it('closes the list on Escape and when the field is left, keeping the text', async () => {
		render(Combobox, { label: 'Species', options: species });
		const input = field();
		await type(input, 'spor');
		await press(input, 'ArrowDown');
		await press(input, 'Escape');
		expect(input.getAttribute('aria-expanded')).toBe('false');
		expect(input.value).toBe('spor');
		await press(input, 'ArrowDown');
		expect(input.getAttribute('aria-expanded')).toBe('true');
		await fireEvent.blur(input);
		expect(input.getAttribute('aria-expanded')).toBe('false');
	});

	it('takes an option that is clicked', async () => {
		render(Combobox, { label: 'Species', options: species });
		const input = field();
		await type(input, 'how');
		await fireEvent.click(screen.getByRole('option', { name: 'Howler' }));
		expect(input.value).toBe('Howler');
		expect(input.getAttribute('aria-expanded')).toBe('false');
	});

	it('says under the field whether the value is from the list or the visitor’s own', async () => {
		render(Combobox, { label: 'Species', options: species, value: 'sporos ' });
		const input = field();
		const line = statusLine(input)!;
		expect(line.getAttribute('aria-live')).toBe('polite');
		expect(input.getAttribute('aria-describedby')).toContain(line.id);
		expect(line.textContent).toBe('From the list.');
		await type(input, 'Sporo');
		expect(line.textContent).toBe('Your own words.');
		await type(input, '   ');
		expect(line.textContent).toBe('');
	});

	it('takes a hint and an error, and passes the field’s attributes on', () => {
		render(Combobox, {
			label: 'Species',
			options: species,
			value: 'Howler',
			hint: 'One of the list, or your own.',
			error: 'Too long.',
			maxlength: 100,
			required: true,
			id: 'species'
		});
		const input = field();
		expect(input.id).toBe('species');
		expect(input.maxLength).toBe(100);
		expect(input.required).toBe(true);
		expect(input.getAttribute('aria-invalid')).toBe('true');
		expect(statusLine(input)?.textContent).toBe('From the list.');
		expect(screen.getByRole('alert').textContent).toBe('Too long.');
	});
});
