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
		expect(mark?.className).toBe('dc-roll-the-die');
		expect(screen.getByText('Roll the die!')).toBeTruthy();
	});

	it("as a call is the plugin's die call: a paragraph of the bold words (the die is CSS)", () => {
		const { container } = render(RollTheDie, {
			children: html('<span>Roll the die!</span>'),
			call: true
		});
		const call = container.querySelector('[data-dc="roll-the-die"]');
		expect(call?.tagName).toBe('P');
		expect(call?.className).toBe('dc-die-call');
		expect(call?.querySelector(':scope > strong > .dc-roll-the-die')).toBeTruthy();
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
