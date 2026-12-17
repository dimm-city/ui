import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import StatBlock from './StatBlock.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('StatBlock', () => {
	it('names the creature in a level 4 heading, with its line and its stats', () => {
		const { container } = render(StatBlock, {
			title: 'Patchhead',
			meta: 'Fodder, usually small to medium',
			stats: [
				{ label: 'HP', value: 2 },
				{ label: 'Damage', value: 1 }
			]
		});
		expect(container.querySelector('[data-dc="stat-block"]')).toBeTruthy();
		expect(screen.getByRole('heading', { level: 4 }).textContent).toBe('Patchhead');
		expect(screen.getByText('Fodder, usually small to medium')).toBeTruthy();
		expect(container.querySelector('[data-dc="stat-strip"]')).toBeTruthy();
		expect(screen.getAllByRole('columnheader')).toHaveLength(2);
		expect(container.querySelector('[data-dc="stat-block"]')?.className).toBe(
			'section dc-section-panel dc-npc-stat'
		);
	});

	it('takes its heading level', () => {
		render(StatBlock, { title: 'Undertow', level: 3 });
		expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Undertow');
	});

	it('draws no strip, no line and no body when it has none', () => {
		const { container } = render(StatBlock, { title: 'Undertow' });
		expect(container.querySelector('[data-dc="stat-strip"]')).toBeNull();
		expect(container.querySelector('[data-dc="stat-block"]')?.children).toHaveLength(1);
	});

	it('shows its traits after the strip', () => {
		const { container } = render(StatBlock, {
			title: 'Patchhead',
			stats: [{ label: 'HP', value: 2 }],
			children: html('<p>Bloodlust: adds 1 to Damage.</p>')
		});
		const body = screen.getByText('Bloodlust: adds 1 to Damage.');
		expect(
			container.querySelector('[data-dc="stat-strip"]')?.compareDocumentPosition(body as Node)
		).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(StatBlock, {
			title: 'Patchhead',
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const block = container.querySelector('[data-dc="stat-block"]');
		expect(block?.getAttribute('data-testid')).toBe('mine');
		expect(block?.className).not.toContain('theirs');
	});
});
