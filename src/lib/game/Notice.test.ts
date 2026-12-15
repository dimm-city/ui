import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Notice from './Notice.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Notice', () => {
	it('is a line of words with its mark, info by default, and no live region', () => {
		const { container } = render(Notice, { children: html('<span>Two slots are empty.</span>') });
		const notice = container.querySelector('[data-dc="notice"]');
		expect(notice?.classList).toContain('dcg-notice--info');
		expect(notice?.hasAttribute('role')).toBe(false);
		expect(notice?.querySelector('.dcg-notice__mark')?.getAttribute('aria-hidden')).toBe('true');
		expect(screen.getByText('Two slots are empty.')).toBeTruthy();
	});

	it('takes the role it is given', () => {
		render(Notice, { children: html('<span>Changes saved.</span>'), role: 'status' });
		expect(screen.getByRole('status').textContent).toContain('Changes saved.');
	});

	it('draws a different mark for each tone', () => {
		const shapes = new Set<string>();
		for (const tone of ['info', 'success', 'warning', 'danger'] as const) {
			const { container, unmount } = render(Notice, { children: html('<span>A</span>'), tone });
			expect(container.querySelector('.dcg-notice')?.classList).toContain(`dcg-notice--${tone}`);
			shapes.add(container.querySelector('.dcg-notice__mark path')?.getAttribute('d') ?? '');
			unmount();
		}
		expect(shapes.size).toBe(4);
	});

	it('as a block, shows its title over its words, and its action', () => {
		render(Notice, {
			children: html('<span>Write the first entry.</span>'),
			block: true,
			title: 'Nothing written yet',
			action: html('<a href="/new">New entry</a>')
		});
		const title = screen.getByText('Nothing written yet');
		expect(title.closest('.dcg-notice')?.classList).toContain('dcg-notice--block');
		expect(screen.getByRole('link', { name: 'New entry' })).toBeTruthy();
	});

	it("puts the game's glyph in place of the tone's mark", () => {
		const { container } = render(Notice, {
			children: html('<span>A</span>'),
			mark: html('<svg data-glyph></svg>')
		});
		expect(container.querySelector('.dcg-notice__mark [data-glyph]')).toBeTruthy();
		expect(container.querySelectorAll('.dcg-notice__mark svg')).toHaveLength(1);
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Notice, {
			children: html('<span>A</span>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const notice = container.querySelector('[data-dc="notice"]');
		expect(notice?.getAttribute('data-testid')).toBe('mine');
		expect(notice?.className).not.toContain('theirs');
	});
});
