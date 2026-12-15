import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Slots from './Slots.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('Slots', () => {
	it('read slots are a list, named where asked, in a container of its own', () => {
		const { container } = render(Slots, {
			layout: 'body',
			label: 'Augs',
			children: html('<li>Left eye</li>')
		});
		const list = screen.getByRole('list', { name: 'Augs' });
		expect(list.classList).toContain('dcg-slots--body');
		expect(container.querySelector('[data-dc="slots"]')?.contains(list)).toBe(true);
	});

	it('controls are a group of labels', () => {
		render(Slots, {
			layout: 'controls',
			label: 'Body',
			children: html('<label>Left eye <select></select></label>')
		});
		const group = screen.getByRole('group', { name: 'Body' });
		expect(group.tagName).toBe('DIV');
		expect(group.classList).toContain('dcg-slots--controls');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(Slots, {
			children: html('<li>A</li>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const slots = container.querySelector('[data-dc="slots"]');
		expect(slots?.getAttribute('data-testid')).toBe('mine');
		expect(slots?.className).not.toContain('theirs');
	});
});
