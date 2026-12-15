import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import Portrait from './Portrait.svelte';

describe('Portrait', () => {
	it('draws the picture, decoration by default', () => {
		const { container } = render(Portrait, { src: '/p/card.webp' });
		const img = container.querySelector('img');
		expect(img?.getAttribute('src')).toBe('/p/card.webp');
		expect(img?.getAttribute('alt')).toBe('');
		expect(container.querySelector('[data-dc="portrait"]')?.classList).not.toContain(
			'dcg-portrait--empty'
		);
	});

	it("on a Plate says what it shows, in the plate's size", () => {
		const { container } = render(Portrait, {
			src: '/p/full.webp',
			alt: 'A Sporos in a long coat',
			size: 'plate'
		});
		expect(screen.getByRole('img', { name: 'A Sporos in a long coat' })).toBeTruthy();
		expect(container.querySelector('[data-dc="portrait"]')?.classList).toContain(
			'dcg-portrait--plate'
		);
	});

	it('without a picture draws the citizen glyph in a dashed square, hidden', () => {
		const { container } = render(Portrait, {});
		const portrait = container.querySelector('[data-dc="portrait"]');
		expect(portrait?.classList).toContain('dcg-portrait--empty');
		expect(portrait?.querySelector('img')).toBeNull();
		expect(portrait?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('whole: the picture at its own shape, not cut, saying what it shows', () => {
		const { container } = render(Portrait, {
			src: '/mox.webp',
			alt: 'A figure in a blue coat',
			size: 'whole'
		});
		const box = container.querySelector('[data-dc="portrait"]');
		expect(box?.classList).toContain('dcg-portrait--whole');
		expect(box?.querySelector('img')?.getAttribute('alt')).toBe('A figure in a blue coat');
	});

	it('whole and empty: the citizen glyph in a dashed square, as at a plate', () => {
		const { container } = render(Portrait, { size: 'whole' });
		const box = container.querySelector('[data-dc="portrait"]');
		expect(box?.classList).toContain('dcg-portrait--empty');
		expect(box?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Portrait, {
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const portrait = container.querySelector('[data-dc="portrait"]');
		expect(portrait?.getAttribute('data-testid')).toBe('mine');
		expect(portrait?.className).not.toContain('theirs');
	});
});
