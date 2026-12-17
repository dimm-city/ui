import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import RollTheDie from './RollTheDie.svelte';

const html = (h: string) => createRawSnippet(() => ({ render: () => h }));

describe('RollTheDie', () => {
	it('is bold words in a sentence by default', () => {
		const { container } = render(RollTheDie, { children: html('<span>Roll the die!</span>') });
		const mark = container.querySelector('[data-dc="roll-the-die"]');
		expect(mark?.tagName).toBe('STRONG');
		expect(mark?.classList).not.toContain('dcg-roll-the-die--call');
		expect(screen.getByText('Roll the die!')).toBeTruthy();
	});

	it('as a call is a paragraph with the die drawn and hidden', () => {
		const { container } = render(RollTheDie, {
			children: html('<span>Roll the die!</span>'),
			call: true
		});
		const call = container.querySelector('[data-dc="roll-the-die"]');
		expect(call?.tagName).toBe('P');
		expect(call?.classList).toContain('dcg-roll-the-die--call');
		expect(call?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
		expect(call?.textContent).toContain('Roll the die!');
	});

	it('passes data-* through and takes no class', () => {
		const { container } = render(RollTheDie, {
			children: html('<span>A</span>'),
			'data-testid': 'mine',
			// @ts-expect-error the props are closed: the look comes from tokens
			class: 'theirs'
		});
		const mark = container.querySelector('[data-dc="roll-the-die"]');
		expect(mark?.getAttribute('data-testid')).toBe('mine');
		expect(mark?.className).not.toContain('theirs');
	});
});
