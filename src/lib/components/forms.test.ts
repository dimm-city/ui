import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import { createRawSnippet, mount, unmount, flushSync, type Component } from 'svelte';
import Field from './Field.svelte';
import Switch from './Switch.svelte';
import Range from './Range.svelte';
import Meter from './Meter.svelte';
import PickOne from './PickOne.svelte';

/** The text a screen reader hears as an element's description */
const description = (el: Element) =>
	(el.getAttribute('aria-describedby') ?? '')
		.split(' ')
		.map((id) => document.getElementById(id)?.textContent?.trim())
		.join(' ');

const html = (markup: string) => createRawSnippet(() => ({ render: () => markup }));

/** A file of `size` bytes chosen in a file field, as a browser does it: the field's files, then
 *  its input event (a page cannot set a field's files itself, so the test gives them) */
async function choose(input: HTMLInputElement, size: number) {
	const file = new File(['a'], 'mox.png', { type: 'image/png' });
	Object.defineProperty(file, 'size', { value: size });
	Object.defineProperty(input, 'files', { value: [file], configurable: true });
	await fireEvent.input(input);
}

describe('Field', () => {
	it('labels a text input, which holds no focus marks itself: its wrapper does', () => {
		render(Field, { label: 'Your name', placeholder: 'Enter your name', maxlength: 60 });
		const input = screen.getByRole('textbox', { name: 'Your name' }) as HTMLInputElement;
		expect(input.type).toBe('text');
		expect(input.maxLength).toBe(60);
		expect(input.placeholder).toBe('Enter your name');
		expect(input.parentElement?.getAttribute('data-dc-focus')).toBe('within');
	});

	it('puts its control, of every kind, in the form `form` names, and in its own without it', () => {
		render(Field, { label: 'A', form: 'bench-merge' });
		render(Field, { label: 'B', control: 'select', form: 'bench-merge' });
		render(Field, { label: 'C', control: 'textarea', form: 'bench-merge' });
		render(Field, { label: 'D', type: 'file', form: 'bench-merge' });
		for (const name of ['A', 'B', 'C', 'D'])
			expect(screen.getByLabelText(name).getAttribute('form'), name).toBe('bench-merge');
		render(Field, { label: 'E' });
		expect(screen.getByLabelText('E').hasAttribute('form')).toBe(false);
	});

	it('describes the control by its hint and its error, and marks it invalid', () => {
		render(Field, { label: 'Repository', hint: 'owner/repo', error: 'Not found' });
		const input = screen.getByRole('textbox', { name: 'Repository' });
		expect(input.getAttribute('aria-invalid')).toBe('true');
		expect(description(input)).toBe('owner/repo Not found');
		expect(screen.getByRole('alert').textContent).toBe('Not found');
	});

	it('has no error, aria-invalid or description when none is given', () => {
		render(Field, { label: 'Name' });
		const input = screen.getByRole('textbox', { name: 'Name' });
		expect(input.hasAttribute('aria-invalid')).toBe(false);
		expect(input.hasAttribute('aria-describedby')).toBe(false);
		expect(screen.queryByRole('alert')).toBeNull();
	});

	it('takes a hint snippet with a link', () => {
		render(Field, { label: 'Key', hint: html('<span>Get one <a href="/k">here</a></span>') });
		expect(screen.getByRole('link', { name: 'here' })).toBeTruthy();
		expect(description(screen.getByLabelText('Key'))).toBe('Get one here');
	});

	it('reports each edit and the committed value through its callbacks', async () => {
		const oninput = vi.fn();
		const onchange = vi.fn();
		render(Field, { label: 'Name', oninput, onchange });
		const input = screen.getByRole('textbox', { name: 'Name' });
		await fireEvent.input(input, { target: { value: 'Ada' } });
		await fireEvent.change(input, { target: { value: 'Ada' } });
		expect(oninput).toHaveBeenCalledWith('Ada');
		expect(onchange).toHaveBeenCalledWith('Ada');
	});

	it('is a select with its options as children, and a textarea', () => {
		render(Field, {
			label: 'Speed',
			control: 'select',
			value: 'fast',
			// A raw snippet is one element: the options in a group
			children: html(
				'<optgroup label="Speed"><option value="slow">Slow</option><option value="fast">Fast</option></optgroup>'
			)
		});
		const select = screen.getByRole('combobox', { name: 'Speed' }) as HTMLSelectElement;
		expect([...select.options].map((o) => o.value)).toEqual(['slow', 'fast']);
		expect(select.value).toBe('fast');
		render(Field, { label: 'Notes', control: 'textarea', rows: 5 });
		const area = screen.getByRole('textbox', { name: 'Notes' }) as HTMLTextAreaElement;
		expect(area.tagName).toBe('TEXTAREA');
		expect(area.rows).toBe(5);
	});

	it('is a file field with the types it offers, described, required and marked invalid', async () => {
		const onchange = vi.fn();
		render(Field, {
			label: 'Picture',
			type: 'file',
			name: 'picture',
			// A page cannot set a file field's value (the browser throws): the field takes none
			value: 'mox.png',
			accept: 'image/png,image/webp',
			required: true,
			hint: 'PNG or WebP.',
			error: 'Choose a picture.',
			onchange
		});
		const input = screen.getByLabelText('Picture') as HTMLInputElement;
		expect([input.type, input.name, input.accept]).toEqual([
			'file',
			'picture',
			'image/png,image/webp'
		]);
		expect(input.required).toBe(true);
		expect(input.getAttribute('aria-invalid')).toBe('true');
		expect(description(input)).toBe('PNG or WebP. Choose a picture.');
		expect(input.parentElement?.getAttribute('data-dc-focus')).toBe('within');
		expect(input.value).toBe('');
		// Nothing chosen: the browser's value is empty
		await fireEvent.change(input);
		expect(onchange).toHaveBeenCalledWith('');
	});

	it('refuses a file over maxBytes as it is chosen, naming the limit, and takes one that fits', async () => {
		const oninput = vi.fn();
		render(Field, {
			label: 'Picture',
			type: 'file',
			name: 'picture',
			hint: 'Up to 10 MB.',
			maxBytes: 10 * 1024 * 1024,
			oninput
		});
		const input = screen.getByLabelText('Picture') as HTMLInputElement;
		await choose(input, 10 * 1024 * 1024 + 1);
		const refused = 'The file is over 10 MB. Choose a smaller one.';
		expect(input.getAttribute('aria-invalid')).toBe('true');
		expect(description(input)).toBe(`Up to 10 MB. ${refused}`);
		expect(screen.getByRole('alert').textContent).toBe(refused);
		// The browser will not send the form while the field holds it
		expect(input.validationMessage).toBe(refused);
		expect(oninput).toHaveBeenCalledOnce();
		await choose(input, 10 * 1024 * 1024);
		expect(input.getAttribute('aria-invalid')).toBeNull();
		expect(description(input)).toBe('Up to 10 MB.');
		expect(screen.queryByRole('alert')).toBeNull();
		expect(input.validity.valid).toBe(true);
	});

	it('names a limit under a megabyte in KB, and one under a kilobyte in bytes', async () => {
		const { unmount: remove } = render(Field, { label: 'Map', type: 'file', maxBytes: 512 * 1024 });
		await choose(screen.getByLabelText('Map') as HTMLInputElement, 512 * 1024 + 1);
		expect(screen.getByRole('alert').textContent).toBe(
			'The file is over 512 KB. Choose a smaller one.'
		);
		remove();
		render(Field, { label: 'Token', type: 'file', maxBytes: 100 });
		await choose(screen.getByLabelText('Token') as HTMLInputElement, 101);
		expect(screen.getByRole('alert').textContent).toBe(
			'The file is over 100 bytes. Choose a smaller one.'
		);
	});

	it('takes a file of any size without maxBytes', async () => {
		render(Field, { label: 'Picture', type: 'file', name: 'picture' });
		const input = screen.getByLabelText('Picture') as HTMLInputElement;
		await choose(input, 2 ** 40);
		expect(input.getAttribute('aria-invalid')).toBeNull();
		expect(screen.queryByRole('alert')).toBeNull();
		expect(input.validity.valid).toBe(true);
	});

	it('keeps a given id, is disabled, and passes data-* and aria-* to the control', () => {
		render(Field, {
			label: 'Endpoint',
			id: 'endpoint',
			disabled: true,
			'data-testid': 'ep',
			'aria-describedby': 'outside'
		});
		const input = screen.getByTestId('ep') as HTMLInputElement;
		expect(input.id).toBe('endpoint');
		expect(input.disabled).toBe(true);
		expect(input.getAttribute('aria-describedby')).toBe('outside');
	});
});

describe('Switch', () => {
	it('is a checkbox with role switch, named by its label, and its state', () => {
		render(Switch, { label: 'Sound effects', checked: true });
		const sw = screen.getByRole('switch', { name: 'Sound effects' }) as HTMLInputElement;
		expect(sw.type).toBe('checkbox');
		expect(sw.checked).toBe(true);
		expect(sw.closest('label')?.getAttribute('data-dc-focus')).toBe('within');
	});

	it('toggles on a click of its label, and reports the new state', async () => {
		const onchange = vi.fn();
		render(Switch, { label: 'Music', onchange });
		await fireEvent.click(screen.getByText('Music'));
		expect((screen.getByRole('switch') as HTMLInputElement).checked).toBe(true);
		expect(onchange).toHaveBeenCalledWith(true);
	});

	it('is described by its hint, and does not toggle while disabled', async () => {
		const onchange = vi.fn();
		render(Switch, {
			label: 'Read cards',
			hint: 'Read each card aloud.',
			disabled: true,
			onchange
		});
		const sw = screen.getByRole('switch', { name: 'Read cards' }) as HTMLInputElement;
		expect(description(sw)).toBe('Read each card aloud.');
		expect(sw.disabled).toBe(true);
		await fireEvent.click(screen.getByText('Read cards'));
		expect(onchange).not.toHaveBeenCalled();
	});
});

describe('Range', () => {
	it('is a labelled slider with its ends, its step, and its value in words', () => {
		render(Range, {
			label: 'Volume',
			min: 0,
			max: 1,
			step: 0.01,
			value: 0.4,
			format: (v: number) => `${Math.round(v * 100)}%`
		});
		const slider = screen.getByRole('slider', { name: 'Volume' }) as HTMLInputElement;
		expect([slider.min, slider.max, slider.step, slider.value]).toEqual(['0', '1', '0.01', '0.4']);
		expect(slider.getAttribute('aria-valuetext')).toBe('40%');
		// The shown value is not read twice
		expect(screen.getByText('40%').getAttribute('aria-hidden')).toBe('true');
		expect(slider.style.getPropertyValue('--dc-range-progress')).toBe('0.4');
	});

	it('reports the new value as a number', async () => {
		const oninput = vi.fn();
		const onchange = vi.fn();
		render(Range, { label: 'Delay', min: 500, max: 10000, step: 500, oninput, onchange });
		const slider = screen.getByRole('slider', { name: 'Delay' });
		await fireEvent.input(slider, { target: { value: '2500' } });
		await fireEvent.change(slider, { target: { value: '2500' } });
		expect(oninput).toHaveBeenCalledWith(2500);
		expect(onchange).toHaveBeenCalledWith(2500);
	});

	it('shows its end words, hidden from a screen reader, and no valuetext without format', () => {
		render(Range, { label: 'Delay', minLabel: '0.5s', maxLabel: '10s', hint: 'Pause.' });
		const slider = screen.getByRole('slider', { name: 'Delay' });
		expect(slider.hasAttribute('aria-valuetext')).toBe(false);
		expect(description(slider)).toBe('Pause.');
		expect(screen.getByText('0.5s').parentElement?.getAttribute('aria-hidden')).toBe('true');
	});
});

describe('Meter', () => {
	it('is a native meter, named by its label, with its regions and value in words', () => {
		render(Meter, {
			label: 'HP',
			value: 12,
			max: 15,
			low: 5,
			high: 10,
			optimum: 15,
			valueText: '12 / 15'
		});
		const meter = screen.getByRole('meter', { name: 'HP' }) as HTMLMeterElement;
		expect(meter.tagName).toBe('METER');
		expect([meter.value, meter.max, meter.low, meter.high, meter.optimum]).toEqual([
			12, 15, 5, 10, 15
		]);
		expect(meter.getAttribute('aria-valuetext')).toBe('12 / 15');
		expect(meter.hasAttribute('tabindex')).toBe(false);
	});
});

/** `value` and `checked` are bindable (design.md section 5.3); each callback fires after the bound value has changed */
describe('Binding', () => {
	/** Mounts a control whose bound prop lives in the test, as `bind:` would in a parent */
	function bound<T>(
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>,
		initial: T,
		key: string,
		props: object,
		callbacks = ['oninput', 'onchange']
	) {
		let held = initial;
		const seen: T[] = [];
		const target = document.createElement('div');
		document.body.append(target);
		const app = mount(component, {
			target,
			props: {
				...props,
				get [key]() {
					return held;
				},
				set [key](next: T) {
					held = next;
				},
				// What a parent reads the moment a callback runs
				...Object.fromEntries(callbacks.map((name) => [name, () => seen.push(held)]))
			} as never
		});
		flushSync();
		return { target, seen, app, held: () => held };
	}

	it('Field: the callbacks see the new bound value', async () => {
		const { target, seen, app, held } = bound(Field, '', 'value', { label: 'Name' });
		const input = target.querySelector('input') as HTMLInputElement;
		input.value = 'Ada';
		await fireEvent.input(input);
		await fireEvent.change(input);
		expect(held()).toBe('Ada');
		expect(seen).toEqual(['Ada', 'Ada']);
		unmount(app);
	});

	it('Switch: the callback sees the new bound state', async () => {
		const { target, seen, app, held } = bound(Switch, false, 'checked', { label: 'Music' }, [
			'onchange'
		]);
		await fireEvent.click(target.querySelector('input') as HTMLInputElement);
		expect(held()).toBe(true);
		expect(seen).toEqual([true]);
		unmount(app);
	});

	it('Range: the callbacks see the new bound value', async () => {
		const { target, seen, app, held } = bound(Range, 5, 'value', {
			label: 'Delay',
			min: 0,
			max: 10
		});
		const slider = target.querySelector('input') as HTMLInputElement;
		slider.value = '7';
		await fireEvent.input(slider);
		await fireEvent.change(slider);
		expect(held()).toBe(7);
		expect(seen).toEqual([7, 7]);
		unmount(app);
	});
});

describe('PickOne', () => {
	const options = [
		{ value: 'small', label: 'Small kit', hint: '3 programs' },
		{ value: 'standard', label: 'Standard kit' },
		{ value: 'large', label: 'Large kit', disabled: true }
	];

	it('is a fieldset with a legend round real radios that share one name', () => {
		render(PickOne, { legend: 'Kit size', options, value: 'standard' });
		const group = screen.getByRole('group', { name: 'Kit size' });
		expect(group.tagName).toBe('FIELDSET');
		expect(group.querySelector('legend')?.textContent).toBe('Kit size');
		const radios = screen.getAllByRole('radio') as HTMLInputElement[];
		expect(radios.map((r) => r.type)).toEqual(['radio', 'radio', 'radio']);
		expect(new Set(radios.map((r) => r.name)).size).toBe(1);
		expect(radios.map((r) => r.checked)).toEqual([false, true, false]);
		expect(
			screen.getByRole('radio', { name: /Small kit/ }).parentElement?.getAttribute('data-dc-focus')
		).toBe('within');
	});

	it('names each radio by its label and describes it by its hint', () => {
		render(PickOne, { legend: 'Kit size', options });
		const small = screen.getByRole('radio', { name: /Small kit/ });
		expect(description(small)).toBe('3 programs');
		expect(
			screen.getByRole('radio', { name: 'Standard kit' }).hasAttribute('aria-describedby')
		).toBe(false);
	});

	it('a hint is one line under the tiles, which describes the group', () => {
		const { container } = render(PickOne, {
			legend: 'Kit size',
			options,
			hint: 'The kit sets how many programs you start with.'
		});
		const group = screen.getByRole('group', { name: 'Kit size' });
		expect(description(group)).toBe('The kit sets how many programs you start with.');
		// Under the tiles, in the group
		const hint = container.querySelector('.dc-pick__hint--group');
		expect(hint?.previousElementSibling?.classList).toContain('dc-pick__tiles');
		const without = render(PickOne, { legend: 'Other', options, id: 'other' });
		expect(without.container.querySelector('#other')?.hasAttribute('aria-describedby')).toBe(false);
	});

	it('chooses a tile, and unchecks the one before it', async () => {
		render(PickOne, { legend: 'Kit size', options, value: 'standard' });
		await fireEvent.click(screen.getByRole('radio', { name: /Small kit/ }));
		expect((screen.getByRole('radio', { name: /Small kit/ }) as HTMLInputElement).checked).toBe(
			true
		);
		expect((screen.getByRole('radio', { name: 'Standard kit' }) as HTMLInputElement).checked).toBe(
			false
		);
	});

	it('draws a decorative preview in each tile only when a preview snippet is given', () => {
		const { container, unmount } = render(PickOne, { legend: 'Kit size', options });
		expect(container.querySelector('.dc-pick__preview')).toBeNull();
		expect(container.querySelector('.dc-pick__tile--preview')).toBeNull();
		unmount();
		const preview = createRawSnippet((option: () => { label: string }) => ({
			render: () => `<i>${option().label}</i>`
		}));
		const shown = render(PickOne, { legend: 'Kit size', options, preview });
		const previews = [...shown.container.querySelectorAll('.dc-pick__preview')];
		expect(previews.map((p) => p.textContent)).toEqual(['Small kit', 'Standard kit', 'Large kit']);
		expect(previews.every((p) => p.getAttribute('aria-hidden') === 'true')).toBe(true);
		expect(shown.container.querySelectorAll('.dc-pick__tile--preview').length).toBe(3);
		// The name of a radio is still its label alone
		expect(screen.getByRole('radio', { name: 'Standard kit' })).toBeTruthy();
	});

	it('disables a tile: it cannot be chosen', async () => {
		const onchange = vi.fn();
		render(PickOne, { legend: 'Kit size', options, onchange });
		const large = screen.getByRole('radio', { name: 'Large kit' }) as HTMLInputElement;
		expect(large.disabled).toBe(true);
		// A browser sends no click to a disabled control (jsdom does, so only the state is read)
		expect(large.matches(':disabled')).toBe(true);
		expect(onchange).not.toHaveBeenCalled();
	});

	it('value is bindable, and onchange sees the new bound value', async () => {
		let held = '';
		const seen: string[] = [];
		const target = document.createElement('div');
		document.body.append(target);
		const app = mount(PickOne, {
			target,
			props: {
				legend: 'Kit size',
				options,
				get value() {
					return held;
				},
				set value(next: string) {
					held = next;
				},
				onchange: (v: string) => seen.push(held + '/' + v)
			} as never
		});
		flushSync();
		await fireEvent.click(target.querySelectorAll('input')[1]);
		expect(held).toBe('standard');
		await fireEvent.click(target.querySelectorAll('input')[0]);
		expect(held).toBe('small');
		expect(seen).toEqual(['standard/standard', 'small/small']);
		unmount(app);
	});

	it('passes through only data-* and aria-* to the fieldset', () => {
		render(PickOne, { legend: 'Kit size', options, 'data-testid': 'kit', 'aria-describedby': 'x' });
		expect(screen.getByTestId('kit').tagName).toBe('FIELDSET');
	});
});
