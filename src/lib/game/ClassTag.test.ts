import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import ClassTag from './ClassTag.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('ClassTag', () => {
	it('is the name in words, with a dot that is not read', () => {
		const { container } = render(ClassTag, { children: html('<span>Augmerc</span>') });
		const tag = container.querySelector('[data-dc="class-tag"]');
		expect(tag?.textContent?.trim()).toBe('Augmerc');
		expect(screen.getByText('Augmerc')).toBeTruthy();
		expect(tag?.querySelector('.dcg-classtag__dot')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('takes its specialty from a data attribute', () => {
		const { container } = render(ClassTag, {
			children: html('<span>Proxy</span>'),
			'data-dc-specialty': 'proxy'
		});
		expect(
			container.querySelector('[data-dc="class-tag"]')?.getAttribute('data-dc-specialty')
		).toBe('proxy');
	});

	it('keeps its props closed', () => {
		// @ts-expect-error a tag takes no class
		render(ClassTag, { children: html('<span>A</span>'), class: 'x' });
		// @ts-expect-error a tag takes no style
		render(ClassTag, { children: html('<span>A</span>'), style: 'color: red' });
	});
});
