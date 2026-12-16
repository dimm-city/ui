import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Spread from './Spread.svelte';

const html = (markup: string) => createRawSnippet(() => ({ render: () => markup }));
const body = html('<div>Body</div>');
const narrow = html('<div>Beside</div>');

describe('Spread', () => {
	it('fills by default: its children in one grid, no class of another layout', () => {
		const { container } = render(Spread, { children: body });
		const spread = container.querySelector('[data-dc="spread"]');
		expect(spread?.classList.contains('dcg-spread')).toBe(true);
		expect(spread?.classList.contains('dcg-spread--columns')).toBe(false);
		expect(spread?.classList.contains('dcg-spread--read')).toBe(false);
		expect(spread?.textContent).toBe('Body');
	});

	it('names columns and read as classes', () => {
		const columns = render(Spread, { layout: 'columns', children: body });
		expect(columns.container.querySelector('.dcg-spread--columns')).toBeTruthy();
		const read = render(Spread, { layout: 'read', children: body });
		expect(read.container.querySelector('.dcg-spread--read')).toBeTruthy();
	});

	it('a split puts the narrow column after the body, or before it with side="start"', () => {
		const end = render(Spread, { layout: 'split', beside: narrow, children: body });
		const endSpread = end.container.querySelector('[data-dc="spread"]')!;
		expect(endSpread.getAttribute('data-side')).toBe('end');
		expect(endSpread.textContent?.replace(/\s+/g, '')).toBe('BodyBeside');
		const start = render(Spread, {
			layout: 'split',
			side: 'start',
			beside: narrow,
			children: body
		});
		const startSpread = start.container.querySelector('[data-dc="spread"]')!;
		expect(startSpread.getAttribute('data-side')).toBe('start');
		expect(startSpread.textContent?.replace(/\s+/g, '')).toBe('BesideBody');
	});

	it('a split with no body is its narrow column alone, with no side', () => {
		const { container } = render(Spread, { layout: 'split', side: 'start', beside: narrow });
		const spread = container.querySelector('[data-dc="spread"]')!;
		expect(spread.hasAttribute('data-side')).toBe(false);
		expect(spread.textContent?.replace(/\s+/g, '')).toBe('Beside');
	});

	it('sticky marks the body only', () => {
		const { container } = render(Spread, {
			layout: 'split',
			side: 'start',
			sticky: true,
			beside: narrow,
			children: body
		});
		const sticky = container.querySelectorAll('.dcg-spread__sticky');
		expect(sticky.length).toBe(1);
		expect(sticky[0].textContent).toBe('Body');
	});
});
