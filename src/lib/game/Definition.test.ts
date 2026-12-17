import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Definition from './Definition.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Definition', () => {
	it('is a term and its meaning in a dl, plain by default', () => {
		const { container } = render(Definition, {
			term: 'Tick / Tic',
			children: html('<span>A heartbeat.</span>')
		});
		const root = container.querySelector('[data-dc="definition"]');
		expect(root?.className).toBe('dc-prose-panel dc-definition-block');
		expect(root?.querySelector('dl > dt')?.textContent).toBe('Tick / Tic');
		expect(root?.querySelector('dl > dd')?.textContent).toBe('A heartbeat.');
	});

	it("draws lucid and surreal each with the plugin's class", () => {
		for (const kind of ['lucid', 'surreal'] as const) {
			const { container, unmount } = render(Definition, {
				term: kind,
				kind,
				children: html('<span>Roll 2d20.</span>')
			});
			expect(container.querySelector('[data-dc="definition"]')?.className).toBe(
				`dc-prose-panel dc-definition-block dc-definition-${kind}`
			);
			expect(container.querySelectorAll('dt')).toHaveLength(1);
			expect(screen.getByText('Roll 2d20.')).toBeTruthy();
			unmount();
		}
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Definition, {
			term: 'A',
			children: html('<span>B</span>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const root = container.querySelector('[data-dc="definition"]');
		expect(root?.getAttribute('data-testid')).toBe('mine');
		expect(root?.className).not.toContain('theirs');
	});
});
