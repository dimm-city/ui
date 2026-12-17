import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Steps from './Steps.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Steps', () => {
	it("is the plugin's procedure: an ordered list of the steps it is given", () => {
		const { container } = render(Steps, {
			children: html('<li><strong>Describe.</strong> Say where you are.</li>')
		});
		const root = container.querySelector('[data-dc="steps"]');
		expect(root?.className).toBe('dc-steps');
		expect(screen.getByRole('list').tagName).toBe('OL');
		expect(screen.getAllByRole('listitem')).toHaveLength(1);
		expect(screen.getByText('Describe.').tagName).toBe('STRONG');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Steps, {
			children: html('<li>A</li>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const root = container.querySelector('[data-dc="steps"]');
		expect(root?.getAttribute('data-testid')).toBe('mine');
		expect(root?.className).not.toContain('theirs');
	});
});
