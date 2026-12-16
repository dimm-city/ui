import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import * as icons from './index.js';

const { Icon, ...set } = icons;

describe('the icons', () => {
	it.each(Object.entries(set))('%s is an svg drawn in the text colour, 1em, decoration', (_, I) => {
		const { container } = render(I);
		const svg = container.querySelector('svg')!;
		expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg');
		expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
		expect(svg.getAttribute('stroke')).toBe('currentColor');
		expect(svg.getAttribute('fill')).toBe('none');
		expect(svg.getAttribute('width')).toBe('1em');
		expect(svg.getAttribute('height')).toBe('1em');
		expect(svg.getAttribute('aria-hidden')).toBe('true');
		expect(svg.hasAttribute('role')).toBe(false);
		expect(svg.children.length).toBeGreaterThan(0);
		for (const shape of svg.children) expect(shape.namespaceURI).toBe(svg.namespaceURI);
	});

	it('takes its place from where it stands: a class, a style, a data attribute, a size', () => {
		const { container } = render(set.Check, {
			class: 'mark',
			style: 'color: red',
			'data-dc-mark': 'tone',
			size: 20
		});
		const svg = container.querySelector('svg')!;
		expect(svg.getAttribute('class')).toBe('mark');
		expect(svg.style.color).toBe('red');
		expect(svg.getAttribute('data-dc-mark')).toBe('tone');
		expect(svg.getAttribute('width')).toBe('20');
		expect(svg.getAttribute('height')).toBe('20');
	});

	it('with a label is an image of that name', () => {
		const { getByRole } = render(set.X, { label: 'Close' });
		const svg = getByRole('img', { name: 'Close' });
		expect(svg.hasAttribute('aria-hidden')).toBe(false);
	});

	it('Icon is the frame, not an icon of the set', () => {
		expect(Icon).toBeTypeOf('function');
		expect(Object.keys(set)).toHaveLength(11);
	});
});
