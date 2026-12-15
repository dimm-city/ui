import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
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
});
