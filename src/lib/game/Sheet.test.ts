import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Sheet from './Sheet.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Sheet', () => {
	it('is a box round its words, with three decorative layers before them', () => {
		const { container } = render(Sheet, { children: html('<p>The Gutterpress sheet.</p>') });
		const sheet = container.querySelector('[data-dc="sheet"]');
		expect(sheet?.classList).toContain('dcg-sheet');
		const layers = [...(sheet?.querySelectorAll(':scope > span') ?? [])];
		expect(layers.map((l) => l.classList[0])).toEqual([
			'dcg-sheet__shadow',
			'dcg-sheet__line',
			'dcg-sheet__fill'
		]);
		for (const layer of layers) expect(layer.getAttribute('aria-hidden')).toBe('true');
		expect(screen.getByText('The Gutterpress sheet.')).toBeTruthy();
	});

	it('sets no custom property of its own by default, so the rule holds the defaults', () => {
		const { container } = render(Sheet, { children: html('<p>A</p>') });
		const sheet = container.querySelector<HTMLElement>('.dcg-sheet')!;
		expect(sheet.getAttribute('style') ?? '').toBe('');
		expect(sheet.classList).not.toContain('dcg-sheet--flat');
	});

	it('takes its shape, fill and line as custom properties on its root', () => {
		const { container } = render(Sheet, {
			children: html('<p>A</p>'),
			shape: 'var(--dcg-spec-body-shape, none)',
			fill: 'var(--dcg-surface-well)',
			line: 'var(--dcg-spec-line, var(--dcg-sheet-line))'
		});
		const style = container.querySelector<HTMLElement>('.dcg-sheet')!.style;
		expect(style.getPropertyValue('--dcg-sheet-shape')).toBe('var(--dcg-spec-body-shape, none)');
		expect(style.getPropertyValue('--dcg-sheet-fill')).toBe('var(--dcg-surface-well)');
		expect(style.getPropertyValue('--dcg-sheet-line-color')).toBe(
			'var(--dcg-spec-line, var(--dcg-sheet-line))'
		);
	});

	it('takes its line width as a custom property of its own, not the theme token', () => {
		const { container } = render(Sheet, {
			children: html('<p>A</p>'),
			lineWidth: 'var(--_line-width)'
		});
		const style = container.querySelector<HTMLElement>('.dcg-sheet')!.style;
		expect(style.getPropertyValue('--dcg-sheet-own-line-width')).toBe('var(--_line-width)');
		expect(style.getPropertyValue('--dcg-sheet-line-width')).toBe('');
	});

	it('is flat without a shadow when asked', () => {
		const { container } = render(Sheet, { children: html('<p>A</p>'), flat: true });
		expect(container.querySelector('.dcg-sheet')?.classList).toContain('dcg-sheet--flat');
	});

	it('passes data-* attributes through and keeps its props closed', () => {
		const { container } = render(Sheet, { children: html('<p>A</p>'), 'data-test': 'one' });
		expect(container.querySelector('[data-dc="sheet"]')?.getAttribute('data-test')).toBe('one');
		// @ts-expect-error a sheet takes no class
		render(Sheet, { children: html('<p>B</p>'), class: 'x' });
		// @ts-expect-error a sheet takes no style
		render(Sheet, { children: html('<p>B</p>'), style: 'color: red' });
	});
});
