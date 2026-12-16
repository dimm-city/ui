import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import ActionBar from './ActionBar.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('ActionBar', () => {
	it('draws its start, grow and end in that order, the end in its own place', () => {
		const { container } = render(ActionBar, {
			start: html('<a href="/back">Back</a>'),
			grow: html('<span>3 of 13</span>'),
			end: html('<button type="submit">Save</button>')
		});
		const bar = container.querySelector('[data-dc="action-bar"]');
		expect(bar?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Back 3 of 13 Save');
		expect(screen.getByText('3 of 13').closest('.dcg-actionbar__grow')).toBeTruthy();
		expect(
			screen.getByRole('button', { name: 'Save' }).closest('.dcg-actionbar__end')
		).toBeTruthy();
		expect(bar?.classList).not.toContain('dcg-actionbar--bulk');
	});

	it('draws no place for a snippet it is not given', () => {
		const { container } = render(ActionBar, { end: html('<button>Save</button>') });
		expect(container.querySelector('.dcg-actionbar__grow')).toBeNull();
	});

	it("is a selection's bar with bulk, and gives the frame the width its row needs", () => {
		const { container } = render(ActionBar, {
			bulk: true,
			needs: '30rem',
			grow: html('<span>1 chosen</span>')
		});
		const bar = container.querySelector<HTMLElement>('[data-dc="action-bar"]');
		expect(bar?.classList).toContain('dcg-actionbar--bulk');
		expect(bar?.style.getPropertyValue('--dcg-actionbar-needs')).toBe('30rem');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(ActionBar, {
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const bar = container.querySelector('[data-dc="action-bar"]');
		expect(bar?.getAttribute('data-testid')).toBe('mine');
		expect(bar?.className).not.toContain('theirs');
	});
});
