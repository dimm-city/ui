import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Hud from './Hud.svelte';
import HudCell from './HudCell.svelte';

const cells = createRawSnippet(() => ({
	render: () => '<div><dt>Stability</dt><dd>9 of 20</dd></div>'
}));

describe('Hud', () => {
	it('is a group named by its label, round a definition list', () => {
		const { container } = render(Hud, { children: cells, label: 'Match' });
		expect(screen.getByRole('group', { name: 'Match' })).toBeTruthy();
		expect(container.querySelector('dl')?.querySelectorAll('dt').length).toBe(1);
	});

	it('is named "Game status" by default, and is not a live region', () => {
		const { container } = render(Hud, { children: cells });
		expect(screen.getByRole('group', { name: 'Game status' })).toBeTruthy();
		expect(container.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull();
	});
});

describe('HudCell', () => {
	const cell = (props: Record<string, unknown>) =>
		render(HudCell, { label: 'Stability', value: 9, ...props });

	it('is a term and its description: the label, then the value in words', () => {
		const { container } = cell({ max: 20 });
		expect(container.querySelector('dt')?.textContent?.trim()).toBe('Stability');
		expect(container.querySelector('dd')?.textContent).toContain('9 of 20');
	});

	it('hides the LED digits from a screen reader and says the value once', () => {
		const { container } = cell({ max: 20 });
		const visible = container.querySelector('.dcg-hud-cell__value');
		expect(visible?.getAttribute('aria-hidden')).toBe('true');
		expect(visible?.textContent).toContain('88');
		const spoken = container.querySelector('.dcg-hud-cell__spoken');
		expect(spoken?.textContent).toBe('9 of 20');
	});

	it('shows a bare value without a slash or a max', () => {
		const { container } = cell({});
		expect(container.querySelector('.dcg-hud-cell__slash')).toBeNull();
		expect(container.querySelector('.dcg-hud-cell__spoken')?.textContent).toBe('9');
	});

	it('takes as many unlit digits as the max has, or the digits prop', () => {
		expect(cell({ max: 4 }).container.querySelector('.dcg-hud-cell__unlit')?.textContent).toBe('8');
		const wide = cell({ max: 4, digits: 3 });
		expect(wide.container.querySelector('.dcg-hud-cell__unlit')?.textContent).toBe('888');
	});

	it('uses valueText for what is heard', () => {
		const { container } = cell({ value: '--', valueText: 'none yet' });
		expect(container.querySelector('.dcg-hud-cell__spoken')?.textContent).toBe('none yet');
	});

	it('a neutral cell has no mark and no tone word', () => {
		const { container } = cell({ max: 20 });
		expect(container.querySelector('.dcg-hud-cell__mark')).toBeNull();
		expect(container.querySelector('.dcg-hud-cell__spoken')?.textContent).not.toContain('.');
	});

	for (const [tone, word, shape] of [
		['success', 'Good', 'M20 6 9 17'],
		['warning', 'Warning', 'm21.73 18-8-14'],
		['danger', 'Danger', 'M15.312 2']
	] as const) {
		it(`a ${tone} cell has its own mark and says "${word}"`, () => {
			const { container } = cell({ max: 20, tone });
			const mark = container.querySelector('.dcg-hud-cell__mark');
			expect(mark?.getAttribute('aria-hidden')).toBe('true');
			const drawn = [...(mark?.querySelectorAll('path') ?? [])].map((p) => p.getAttribute('d'));
			expect(drawn.join(' ')).toContain(shape);
			expect(container.querySelector('.dcg-hud-cell__spoken')?.textContent).toBe(
				`9 of 20. ${word}`
			);
		});
	}

	it('toneLabel replaces the tone word', () => {
		const { container } = cell({ tone: 'danger', toneLabel: 'Critical' });
		expect(container.querySelector('.dcg-hud-cell__spoken')?.textContent).toBe('9. Critical');
	});

	it('fraction draws a bar, clamped to 0 to 1; a foot snippet replaces it', () => {
		const over = cell({ fraction: 1.6 });
		const fill = over.container.querySelector<HTMLElement>('.dcg-hud-cell__fill');
		expect(fill?.style.transform).toBe('scaleX(1)');
		expect(over.container.querySelector('.dcg-hud-cell__bar')?.getAttribute('aria-hidden')).toBe(
			'true'
		);
		const foot = createRawSnippet(() => ({ render: () => '<i class="mine"></i>' }));
		const own = cell({ fraction: 0.5, foot });
		expect(own.container.querySelector('.mine')).toBeTruthy();
		expect(own.container.querySelector('.dcg-hud-cell__bar')).toBeNull();
		expect(own.container.querySelector('.dcg-hud-cell__foot')?.getAttribute('aria-hidden')).toBe(
			'true'
		);
	});

	it('passes data-* attributes through', () => {
		const { container } = cell({ 'data-testid': 'cell-stability' });
		expect(container.querySelector('[data-testid="cell-stability"]')).toBeTruthy();
	});

	it('is not a live region', () => {
		const { container } = cell({ tone: 'danger' });
		expect(container.querySelector('[aria-live], [role]')).toBeNull();
	});
});
