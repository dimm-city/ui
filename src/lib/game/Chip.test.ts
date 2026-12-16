import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/svelte';
import { vi } from 'vitest';
import Chip from './Chip.svelte';

describe('Chip', () => {
	it('says its state in words, neutral by default', () => {
		const { container } = render(Chip, { label: 'Yours' });
		const chip = screen.getByText('Yours');
		expect(chip.getAttribute('data-dc')).toBe('chip');
		expect(chip.className).toBe(container.querySelector('.dcg-chip')?.className);
		expect([...chip.classList].some((c) => c.startsWith('dcg-chip--'))).toBe(false);
		expect(chip.querySelector('svg')).toBeNull();
	});

	it('takes its tone; info and draft draw no mark', () => {
		for (const tone of ['info', 'draft'] as const) {
			const chip = render(Chip, { label: tone, tone }).container.querySelector('.dcg-chip');
			expect(chip?.classList).toContain(`dcg-chip--${tone}`);
			expect(chip?.querySelector('svg')).toBeNull();
		}
	});

	it('draws a mark of its own for chosen, warning and danger, hidden from a screen reader', () => {
		const shapes = new Set<string>();
		for (const tone of ['chosen', 'warning', 'danger'] as const) {
			const chip = render(Chip, { label: 'State', tone }).container.querySelector('.dcg-chip');
			const mark = chip?.querySelector('svg');
			expect(mark?.getAttribute('aria-hidden')).toBe('true');
			shapes.add(mark?.querySelector('path')?.getAttribute('d') ?? '');
			expect(chip?.textContent?.trim()).toBe('State');
		}
		expect(shapes.size).toBe(3);
	});

	it('passes data-* through and takes no class', () => {
		render(Chip, {
			label: 'A',
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const chip = screen.getByText('A');
		expect(chip.getAttribute('data-testid')).toBe('mine');
		expect(chip.className).not.toContain('theirs');
	});
	it('is a span without onclick, so a state is never a control', () => {
		render(Chip, { label: 'Yours' });
		expect(screen.queryByRole('button')).toBeNull();
		expect(screen.getByText('Yours').tagName).toBe('SPAN');
	});

	it('with onclick is a button of type button, in the same look, and a press reaches the handler', async () => {
		const onclick = vi.fn();
		render(Chip, { label: 'Curious', onclick, 'data-value': 'curious' });
		const chip = screen.getByRole('button', { name: 'Curious' });
		expect(chip.getAttribute('type')).toBe('button');
		expect(chip.getAttribute('data-dc')).toBe('chip');
		expect(chip.classList).toContain('dcg-chip');
		expect(chip.hasAttribute('data-dc-focus')).toBe(true);
		expect(chip.getAttribute('data-value')).toBe('curious');
		expect(chip.hasAttribute('aria-pressed')).toBe(false);
		await fireEvent.click(chip);
		expect(onclick).toHaveBeenCalledTimes(1);
	});

	it('pressed: aria-pressed, and the chosen look with its check', () => {
		const { container } = render(Chip, { label: 'Curious', onclick: () => {}, pressed: true });
		const chip = screen.getByRole('button', { name: 'Curious', pressed: true });
		expect(chip.classList).toContain('dcg-chip--chosen');
		expect(chip.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
		const off = render(Chip, { label: 'Loyal', onclick: () => {}, pressed: false });
		const loyal = off.getByRole('button', { name: 'Loyal', pressed: false });
		expect(loyal.classList).not.toContain('dcg-chip--chosen');
		expect(loyal.querySelector('svg')).toBeNull();
		expect(container).toBeTruthy();
	});

	it('takes pressed only with onclick (a type error)', () => {
		// @ts-expect-error a state that cannot be pressed is never pressed
		render(Chip, { label: 'Yours', pressed: true });
	});
});
